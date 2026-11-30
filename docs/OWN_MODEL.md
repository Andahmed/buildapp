# ربط موديل BuildApp الخاص بالمحرك

المحرك بيدعم دلوقتي endpoint متوافق مع OpenAI كأول مزود في السلسلة. لو الـ endpoint وقع أو رجّع خطأ، المحرك بيكمّل تلقائياً على باقي السلسلة (المفاتيح المتصلة ثم المحركات المجانية).

الكود: `ownModelChoice()` في `src/lib/providers.ts`. لو المتغيرات مش متحددة، السلوك زي ما كان بالظبط.

## المتغيرات (بيئة السيرفر)

| المتغير | معناه |
| --- | --- |
| `BUILDAPP_MODEL_URL` | عنوان السيرفر وبينتهي بـ `/v1`، مثال `https://xxxx.trycloudflare.com/v1` |
| `BUILDAPP_MODEL_NAME` | اسم الموديل زي ما السيرفر بيعرفه |
| `BUILDAPP_MODEL_KEY` | اختياري. لو السيرفر محمي بمفتاح |

لازم URL والاسم الاتنين يتحددوا، غير كده بيتتجاهل. المفتاح بيتحط في بيئة السيرفر بس، مش في الريبو ولا في الشات.

## تشغيل الموديل (أمثلة، من غير دفع)

**vLLM على GPU مجاني (Kaggle أو Colab):**

```
pip install vllm
vllm serve <مسار-الموديل-أو-repo> --served-model-name buildapp-coder --port 8000 --api-key <مفتاح-من-عندك>
```

**llama.cpp (ملف GGUF، يشتغل حتى على جهازك):**

```
llama-server -m model.gguf --port 8000 --alias buildapp-coder
```

## النفق (لو السيرفر مش عنده IP عام)

على Kaggle أو Colab: `cloudflared tunnel --url http://localhost:8000` بيطلع رابط `https://...trycloudflare.com`. الرابط بيتغير كل مرة، فلازم تحدّث `BUILDAPP_MODEL_URL` بعد كل تشغيل. الجلسات المجانية بتقفل بعد وقت، والمحرك وقتها بيرجع للمزودين الاحتياطيين.

## اختبار سريع قبل الربط

```
curl $BUILDAPP_MODEL_URL/models
curl $BUILDAPP_MODEL_URL/chat/completions -H 'Content-Type: application/json' -d '{"model":"buildapp-coder","messages":[{"role":"user","content":"اكتب دالة جمع بالبايثون"}]}'
```

## ملاحظات

- دي مجرد توصيلة. جودة الموديل لازم تتقاس بالاختبارات الأعمى (blind) لكل موظف ومستوى، مش بالتخمين.
- مفيش deploy ولا Railway اتغير في الشغل ده. المتغيرات بتتضاف على السيرفر لما أحمد يقرر.
