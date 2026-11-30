import glob, json, os, random
from unsloth import FastLanguageModel
from datasets import Dataset
from trl import SFTTrainer, SFTConfig
from transformers import TrainerCallback
from huggingface_hub import HfApi, snapshot_download
import threading
BASE="unsloth/Qwen2.5-Coder-7B-Instruct-bnb-4bit"; OUT="/content/lora-7b-r2"; REPO="ahmed7ahmed/buildapp-coder-lora"; TOK=os.environ["HF_TOKEN"]
D="/content/buildapp/data/training/"
rows=[]
for p in sorted(glob.glob(D+"courses-*.jsonl"))+[D+"pass.jsonl"]:
    for l in open(p,encoding="utf-8"):
        if l.strip(): rows.append(json.loads(l))
held=[json.loads(l) for l in open("/content/heldout82.jsonl",encoding="utf-8") if l.strip()]
hi=set(h["instruction"] for h in held); n0=len(rows); rows=[r for r in rows if r["instruction"] not in hi]
print("rows",len(rows),"dropped overlap",n0-len(rows),flush=True)
model,tok=FastLanguageModel.from_pretrained(BASE,max_seq_length=2048,load_in_4bit=True)
model=FastLanguageModel.get_peft_model(model,r=16,lora_alpha=16,lora_dropout=0,target_modules=["q_proj","k_proj","v_proj","o_proj","gate_proj","up_proj","down_proj"])
def fmt(r):
    m=[{"role":"user","content":r["instruction"]+("\n\n"+r["input"] if r.get("input") else "")},{"role":"assistant","content":r["output"]}]
    return {"text":tok.apply_chat_template(m,tokenize=False)}
random.Random(0).shuffle(rows)
tr=Dataset.from_list([fmt(r) for r in rows])
api=HfApi(token=TOK)
class Push(TrainerCallback):
    def on_save(self,args,state,control,**k):
        d=args.output_dir+"/checkpoint-%d"%state.global_step
        def up():
            try: api.upload_folder(folder_path=d,path_in_repo="ckpt_round2_u",repo_id=REPO,commit_message="round2 unsloth ckpt %d"%state.global_step)
            except Exception as e: print("push fail",str(e)[:150],flush=True)
        threading.Thread(target=up).start()
resume=None
try:
    snapshot_download(REPO,allow_patterns=["ckpt_round2_u/*"],local_dir="/content/out_r2/checkpoint-remote",token=TOK)
    if os.path.exists("/content/out_r2/checkpoint-remote/ckpt_round2_u/trainer_state.json"): resume="/content/out_r2/checkpoint-remote/ckpt_round2_u"
except Exception as e: print("no remote ckpt",str(e)[:100])
t=SFTTrainer(model=model,tokenizer=tok,train_dataset=tr,callbacks=[Push()],args=SFTConfig(
    dataset_text_field="text",max_seq_length=2048,per_device_train_batch_size=1,gradient_accumulation_steps=8,
    learning_rate=1e-4,num_train_epochs=1,logging_steps=10,output_dir="/content/out_r2",save_strategy="steps",save_steps=200,save_total_limit=1,report_to="none"))
t.train(resume_from_checkpoint=resume)
model.save_pretrained(OUT); tok.save_pretrained(OUT)
api.upload_folder(folder_path=OUT,path_in_repo="qwen7b-r16-round2",repo_id=REPO,commit_message="round2 final adapter")
open("/content/train.done","w").write("done"); print("TRAIN_DONE",flush=True)
