import os, sys, json, re, subprocess, tempfile, time, torch
model_id, tag = sys.argv[1], sys.argv[2]
from datasets import load_dataset
he = load_dataset("openai/openai_humaneval", split="test")
mb = load_dataset("google-research-datasets/mbpp", "sanitized", split="test")
probs = []
for i in range(0, len(he), 8):   # 21 HumanEval problems, every 8th
    r = he[i]
    probs.append(dict(id=r["task_id"], prompt="Complete the following Python function. Reply with the full function in one python code block only.\n\n"+r["prompt"],
        run=lambda code, r=r: code + "\n\n" + r["test"] + "\ncheck(%s)\nprint('PASS')\n" % r["entry_point"]))
for i in range(0, len(mb), 13):  # ~20 MBPP problems, every 13th
    r = mb[i]
    tests = "\n".join(r["test_list"])
    probs.append(dict(id="MBPP/%s" % r["task_id"], prompt="%s Your code should pass these tests:\n\n%s\n\nReply with one python code block only." % (r["prompt"], tests),
        run=lambda code, r=r, tests=tests: "\n".join(r.get("test_imports") or []) + "\n" + code + "\n\n" + tests + "\nprint('PASS')\n"))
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
res = {}
for p in probs:
    ids = tok.apply_chat_template([{"role":"user","content":p["prompt"]}], add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
    with torch.no_grad():
        out = model.generate(**ids, max_new_tokens=512, do_sample=False)
    text = tok.decode(out[0][ids["input_ids"].shape[1]:], skip_special_tokens=True)
    d = tempfile.mkdtemp(); open(d+"/s.py","w").write(p["run"](code_of(text)))
    try:
        r = subprocess.run(["python", d+"/s.py"], capture_output=True, timeout=15)
        ok = r.returncode == 0 and b"PASS" in r.stdout
    except subprocess.TimeoutExpired: ok = False
    res[p["id"]] = ok
    print(tag, p["id"], ok, flush=True)
n = len(res); k = sum(res.values())
he_k = sum(v for a,v in res.items() if a.startswith("HumanEval")); he_n = sum(1 for a in res if a.startswith("HumanEval"))
summ = dict(tag=tag, model=model_id, pass_total="%d/%d" % (k,n), pct=round(100*k/n,1), humaneval="%d/%d" % (he_k,he_n), mbpp="%d/%d" % (k-he_k,n-he_n), failed=[a for a,v in res.items() if not v])
print("HE_RESULT", json.dumps(summ), flush=True)
open("/content/he_results.jsonl","a").write(json.dumps(summ)+"\n")
