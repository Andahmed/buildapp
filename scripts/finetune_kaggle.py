"""Draft QLoRA fine-tune for the BuildApp model. UNTESTED: run it first on the small model.

Run on a free Kaggle or Colab T4 GPU (internet on). Base model: Qwen/Qwen2.5-Coder-1.5B-Instruct (Apache-2.0).
Do not use the 3B model (Qwen Research License). Check the license again before changing the base model.
"""
import glob, json, os, subprocess, sys

REPO = "https://github.com/Andahmed/buildapp.git"
BRANCH = "Andahmed-patch-1"
BASE = os.environ.get("BASE_MODEL", "Qwen/Qwen2.5-Coder-1.5B-Instruct")

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "unsloth", "trl", "datasets"], check=True)
if not os.path.isdir("buildapp"):
    subprocess.run(["git", "clone", "-q", "--depth", "1", "-b", BRANCH, REPO, "buildapp"], check=True)

rows = []
for path in sorted(glob.glob("buildapp/data/training/courses-*.jsonl")) + sorted(glob.glob("buildapp/data/training/hf-*.jsonl")) + ["buildapp/data/training/pass.jsonl"]:
    if not os.path.exists(path):
        continue
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line:
            rows.append(json.loads(line))
print("rows:", len(rows))

# fixed heldout rows (data/training/heldout.jsonl) are never trained on; the real evaluation is the scored tasks
heldout = [json.loads(l) for l in open("buildapp/data/training/heldout.jsonl", encoding="utf-8") if l.strip()]
held_keys = {r["instruction"] for r in heldout}
train = [r for r in rows if r["instruction"] not in held_keys]
print("train rows:", len(train), "heldout rows:", len(heldout))

from datasets import Dataset
from unsloth import FastLanguageModel
from trl import SFTTrainer, SFTConfig

model, tok = FastLanguageModel.from_pretrained(BASE, max_seq_length=2048, load_in_4bit=True)
model = FastLanguageModel.get_peft_model(
    model, r=16, lora_alpha=16, lora_dropout=0,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)

def fmt(r):
    msgs = [{"role": "user", "content": (r["instruction"] + ("\n\n" + r["input"] if r.get("input") else ""))},
            {"role": "assistant", "content": r["output"]}]
    return {"text": tok.apply_chat_template(msgs, tokenize=False)}

ds = Dataset.from_list([fmt(r) for r in train])
trainer = SFTTrainer(
    model=model, tokenizer=tok, train_dataset=ds,
    args=SFTConfig(dataset_text_field="text", max_seq_length=2048, per_device_train_batch_size=2,
                   gradient_accumulation_steps=4, learning_rate=2e-4, num_train_epochs=1,
                   logging_steps=10, output_dir="out", report_to="none"),
)
trainer.train()
model.save_pretrained("buildapp-lora")  # adapter only, a few MB
tok.save_pretrained("buildapp-lora")
json.dump(heldout, open("heldout.json", "w"), ensure_ascii=False)
print("done: adapter in buildapp-lora/. Evaluate against the scored tasks before claiming any improvement.")
