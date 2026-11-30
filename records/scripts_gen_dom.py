import os
import sys, re, torch
model_id, out = sys.argv[1], sys.argv[2]
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
tok = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto", dtype=torch.float16,
    quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.float16, bnb_4bit_quant_type="nf4"))
_AD = os.environ.get("ADAPTER")
if _AD:
    from peft import PeftModel
    model = PeftModel.from_pretrained(model, _AD)
prompt = ("Build a simple dominoes game as a single self-contained HTML file with inline CSS and JavaScript. "
 "Double-six set (28 tiles), the player and the computer get 7 tiles each, the rest is the boneyard. "
 "Tiles are played on a line by matching an end number. The player clicks a tile in their hand to play it (or picks which end if both fit), "
 "can draw from the boneyard when they have no move, and the computer plays automatically. "
 "The first to empty their hand wins; show a status message and a New Game button. Reply with one html code block only.")
ids = tok.apply_chat_template([{"role":"user","content":prompt}], add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
with torch.no_grad():
    o = model.generate(**ids, max_new_tokens=3500, do_sample=False)
t = tok.decode(o[0][ids["input_ids"].shape[1]:], skip_special_tokens=True)
open(out+".raw.txt","w").write(t)
m = re.findall(r"```(?:html)?\n(.*?)```", t, re.S) or re.findall(r"```(?:html)?\n(.*)", t, re.S)
open(out,"w").write(m[0] if m else t)
print("DOM_DONE", out, len(t), flush=True)
