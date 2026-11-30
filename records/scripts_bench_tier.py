import os, sys, json, re, subprocess, tempfile, base64, zlib, pickle, io, importlib.util, torch
model_id, tag = sys.argv[1], sys.argv[2]
NL = int(os.environ.get("NL", "12")); NB = int(os.environ.get("NB", "25"))
import pandas as pd
from huggingface_hub import hf_hub_download
class Safe(pickle.Unpickler):
    def find_class(self, m, n): raise pickle.UnpicklingError("globals blocked")
def decode_private(s):
    try:
        return json.loads(Safe(io.BytesIO(zlib.decompress(base64.b64decode(s.encode())))).load())
    except Exception:
        return []
probs = []
# LiveCodeBench: newest release file, stride-sample per difficulty
rows = []
with open(hf_hub_download("livecodebench/code_generation_lite", "test6.jsonl", repo_type="dataset")) as f:
    for l in f:
        if l.strip(): rows.append(json.loads(l))
for diff in ("easy", "medium", "hard"):
    sub = [r for r in rows if r["difficulty"] == diff]
    step = max(1, len(sub)//NL)
    for r in sub[::step][:NL]:
        pub = json.loads(r["public_test_cases"]); priv = decode_private(r["private_test_cases"])[:12]
        tests = pub + priv
        meta = json.loads(r["metadata"]) if r.get("metadata") else {}
        starter = r.get("starter_code") or ""
        if starter.strip():
            q = r["question_content"] + "\n\nUse this starter code:\n```python\n" + starter + "\n```\nReply with the full solution in one python code block only."
        else:
            q = r["question_content"] + "\n\nRead input from stdin and write the answer to stdout. Reply with the full program in one python code block only."
        probs.append(dict(id="LCB-%s/%s" % (diff, r["question_id"]), tier="lcb_"+diff, prompt=q, kind="lcb", tests=tests, func=meta.get("func_name"), starter=bool(starter.strip())))
# BigCodeBench Hard: only tasks whose libs are importable here
bh = pd.read_parquet(hf_hub_download("bigcode/bigcodebench-hard", "data/v0.1.4-00000-of-00001.parquet", repo_type="dataset"))
n = 0
for _, r in bh.iterrows():
    libs = r["libs"]; libs = json.loads(libs) if isinstance(libs, str) else list(libs)
    map_ = {"sklearn": "sklearn", "PIL": "PIL", "bs4": "bs4", "cv2": "cv2", "dateutil": "dateutil", "yaml": "yaml"}
    if any(importlib.util.find_spec(map_.get(x, x)) is None for x in libs): continue
    probs.append(dict(id=r["task_id"], tier="bcb_hard", prompt=r["instruct_prompt"] + "\n\nStart from this code:\n```python\n" + r["code_prompt"] + "\n```\nReply with the full solution in one python code block only.", kind="bcb", test=r["test"]))
    n += 1
    if n >= NB: break
print("problems", len(probs), {t: sum(1 for p in probs if p["tier"] == t) for t in set(p["tier"] for p in probs)}, flush=True)
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
tok = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto", dtype=torch.float16,
    quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.float16, bnb_4bit_quant_type="nf4"))
_AD = os.environ.get("ADAPTER")
if _AD:
    from peft import PeftModel
    model = PeftModel.from_pretrained(model, _AD)
model.eval()
def code_of(t):
    m = re.findall(r"```[a-zA-Z]*\n(.*?)```", t, re.S)
    if m: return m[0]
    m = re.findall(r"```[a-zA-Z]*\n(.*)", t, re.S)
    return m[0] if m else t
RUNNER_FUNC = r'''
import json, sys
{code}
_tests = json.loads(open("tests.json").read())
_s = Solution()
for t in _tests:
    args = [json.loads(x) for x in t["input"].split("\\n") if x.strip()]
    out = getattr(_s, "{fn}")(*args)
    exp = json.loads(t["output"])
    if isinstance(out, tuple): out = list(out)
    assert out == exp, (out, exp)
print("PASS")
'''
def run_lcb(p, code):
    d = tempfile.mkdtemp()
    try:
        if p["starter"]:
            open(d+"/tests.json", "w").write(json.dumps(p["tests"]))
            open(d+"/s.py", "w").write("from typing import *\n" + RUNNER_FUNC.replace("{code}", code).replace("{fn}", p["func"] or "solve"))
            r = subprocess.run(["python", "s.py"], capture_output=True, timeout=30, cwd=d)
            return r.returncode == 0 and b"PASS" in r.stdout
        open(d+"/s.py", "w").write(code)
        for t in p["tests"]:
            r = subprocess.run(["python", "s.py"], input=t["input"].encode(), capture_output=True, timeout=10, cwd=d)
            if r.returncode != 0 or r.stdout.decode().split() != t["output"].split(): return False
        return True
    except Exception: return False
def run_bcb(p, code):
    d = tempfile.mkdtemp()
    try:
        open(d+"/s.py", "w").write(code + "\n\n" + p["test"] + "\n\nif __name__ == '__main__':\n    import unittest\n    unittest.main(argv=['x'], exit=True)\n")
        r = subprocess.run(["python", "s.py"], capture_output=True, timeout=120, cwd=d, env=dict(os.environ, MPLBACKEND="Agg"))
        return r.returncode == 0
    except Exception: return False
res = {}
for p in probs:
    ids = tok.apply_chat_template([{"role": "user", "content": p["prompt"]}], add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
    with torch.no_grad():
        out = model.generate(**ids, max_new_tokens=1024, do_sample=False)
    text = tok.decode(out[0][ids["input_ids"].shape[1]:], skip_special_tokens=True)
    code = code_of(text)
    ok = run_lcb(p, code) if p["kind"] == "lcb" else run_bcb(p, code)
    res[p["id"]] = (p["tier"], ok)
    print(tag, p["id"], ok, flush=True)
tiers = {}
for _id, (t, ok) in res.items():
    a = tiers.setdefault(t, [0, 0]); a[0] += int(ok); a[1] += 1
summ = dict(tag=tag, model=model_id, tiers={t: "%d/%d=%.0f%%" % (a, b, 100*a/b) for t, (a, b) in tiers.items()})
print("TIER_RESULT", json.dumps(summ), flush=True)
open("/content/tier_results.jsonl", "a").write(json.dumps(summ) + "\n")
