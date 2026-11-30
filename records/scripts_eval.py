import json, sys, math, torch
from transformers import AutoModelForCausalLM, AutoTokenizer
name, adapter = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != "-" else None)
rows = [json.loads(l) for l in open("/content/heldout82.jsonl", encoding="utf-8") if l.strip()]
tok = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name, torch_dtype=torch.float16, device_map={"": 0})
if adapter:
    from peft import PeftModel
    model = PeftModel.from_pretrained(model, adapter)
model.eval()
tot_nll, tot_chars, tot_tok = 0.0, 0, 0
for r in rows:
    user = r["instruction"] + ("\n\n" + r["input"] if r.get("input") else "")
    prompt = tok.apply_chat_template([{"role": "user", "content": user}], tokenize=False, add_generation_prompt=True)
    p = tok(prompt, return_tensors="pt", add_special_tokens=False).input_ids
    a = tok(r["output"], return_tensors="pt", add_special_tokens=False).input_ids
    ids = torch.cat([p, a], 1)[:, :2048].to(0)
    labels = ids.clone(); labels[:, :p.shape[1]] = -100
    with torch.no_grad():
        loss = model(ids, labels=labels).loss.item()
    n = int((labels != -100).sum())
    tot_nll += loss * n; tot_tok += n; tot_chars += len(r["output"])
print(json.dumps({"model": name, "adapter": adapter, "n_rows": len(rows), "nll_per_token": round(tot_nll / tot_tok, 4),
                  "ppl": round(math.exp(tot_nll / tot_tok), 3), "nll_per_char": round(tot_nll / tot_chars, 4)}))
