# دليل بوابة الذكاء الاصطناعي المجانية — BuildApp

> المبنية على طريقة فيديو «أخيراً Claude Code بقى مجاني 100%» — لكن بدل برنامج
> سطح المكتب FreeLLMAP (ويندوز فقط)، بوابة المشروع نفسها على Railway تشتغل
> 24/7 من أي جهاز، بنفس الفكرة: **مفاتيح مجانية من عدة مزوّدين + مفتاح موحد
> + Base URL واحد + توجيه ذكي بالدوران والفشل التسلسلي**.

## الفكرة في سطرين

أي عمود خارجي (Claude Desktop، أي أداة OpenAI-compatible، Claude Code) يتوصل
بمفاتيحك المجانية عبر BuildApp بدل ما يتوصل لكل مزوّد لوحده:

```
Claude Desktop ──┐
أي أداة OpenAI ──┼──▶ بوابة BuildApp (/api/llm/v1) ──▶ مفاتيحك المجانية بالدوران
Claude Code ─────┘         مفتاح موحد                    (Gemini / Grok / OpenRouter / ...)
```

## بيانات الربط (من صفحة `/gateway` بعد تسجيل الدخول)

| العنصر | القيمة |
| --- | --- |
| OpenAI-compatible Base URL | `https://buildapp-production.up.railway.app/api/llm/v1` |
| Anthropic Base URL (لـ Claude Code) | `https://buildapp-production.up.railway.app/api/llm` |
| مفتاح البوابة | يظهر في صفحة `/gateway` (يبدأ بـ `bapp-gw-`) |
| المصادقة | `Authorization: Bearer <مفتاح البوابة>` |

المفتاح عشوائي بيتولد أول مرة على السيرفر، ولو اتسرب دوس «تدوير المفتاح» في
صفحة `/gateway` — القديم بيبطل فوراً.

## المسارات المدعومة

| المسار | البروتوكول | الاستخدام |
| --- | --- | --- |
| `GET /api/llm/v1/models` | OpenAI | قائمة الموديلات المفعلة |
| `POST /api/llm/v1/chat/completions` | OpenAI | محادثة (stream + non-stream) |
| `POST /api/llm/v1/messages` | Anthropic | محادثة Claude (stream + non-stream) |

المسارات بتتحمل صيغة `/api/llm/v1/...` و `/api/llm/...` بالشكلين.

ملاحظة صادقة: التدفق نصي (نص + streaming). استدعاءات الأدوات الوكيلة
(`tool_use`) غير مدعومة بعد — محادثات Claude العادية شغالة، أما الأوامر
الوكيلة اللي بتشغّل أدوات فقد تستهلك توكن أكبر أو تفشل.

## الخطوة 1: مفاتيح مجانية (نفس مزوّدين الفيديو)

1. **Google AI Studio (Gemini)** — aistudio.google.com → «Get API key» →
   «Create API key». الطبقة المجانية بتحتوي حصة يومية، ولو خلصت المحرك بينتقل
   تلقائياً للمفتاح التالي.
2. **Grok xAI** — console.x.ai → API keys → New key. المزوّد مضاف في المشروع
   باسم `xai` والموديل الافتراضي `grok-4-fast-non-reasoning`.
3. **OpenRouter** — openrouter.ai/settings/keys → Create key (حد ائتمان 0 =
   مجاني فقط). موديلات مجانية من الفيديو: ERNIE 4.5 Flash، NVIDIA Nemotron 3
   Nano/Super، وغيرها.

بعد أخذ أي مفتاح: المنصة الرئيسية → تبويب المفاتيح → اختر المزوّد → الصق
المفتاح → حفظ (بيعمل اختبار تلقائي للمفتاح قبل التخزين، ويتخزن مشفر
AES-256-GCM).

## الخطوة 2: ربط Claude Desktop (نفس خطوات الفيديو حرفياً)

1. Settings → Developer → **Developer Mode** ON.
2. Settings → Capabilities → Connectors → **Configure third-party inference**.
3. **Gateway base URL**: `https://buildapp-production.up.railway.app/api/llm/v1`
4. **Gateway API key**: مفتاح البوابة من `/gateway`، و**Auth scheme**: Bearer.
5. **Apply Changes** → **Test connection** → Model discovery هتلاقي موديلاتك.

## الخطوة 3: ربط Claude Code أو أي عمود Anthropic

```bash
export ANTHROPIC_BASE_URL=https://buildapp-production.up.railway.app/api/llm
export ANTHROPIC_AUTH_TOKEN=bapp-gw-xxxx   # مفتاح البوابة من /gateway
claude "اكتب طلبك هنا"
```

## الخطوة 4: أي أداة OpenAI-compatible

```bash
curl https://buildapp-production.up.railway.app/api/llm/v1/chat/completions \
  -H "Authorization: Bearer bapp-gw-xxxx" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "auto",
    "messages": [{"role": "user", "content": "رد بكلمة واحدة: تمام"}]
  }'
```

أو في أي مكتبة:

```python
from openai import OpenAI
client = OpenAI(
    base_url="https://buildapp-production.up.railway.app/api/llm/v1",
    api_key="bapp-gw-xxxx",
)
```

## الأمان

- مفاتيح المزوّدين مشفرة في قاعدة البيانات ومبتظهرش نص صريح في أي واجهة.
- البوابة محمية بمفتاح Bearer مستقل عن جلسة الأدمن — عشان الأدوات الخارجية
  (زي Claude) مش بتقدر تحمل كوكي جلسة.
- مقارنة المفتاح بزمن-ثابت (timing-safe) ضد هجمات التوقيت.
- CSRF على كل طلب تغيير في المنصة، وسجل تدقيق لكل محاولة دخول.
- **مفيش أي كلمة سر حساب مخزنة في المشروع** — حسابات Claude/Google بتتدار
  بنفسك من المتصفح.

## حساب المالك

الإيميل المسجل على البوابة للعرض فقط: `ahmedrafeet93@gmail.com`
(بيتخزن في جدول AppMeta بمفتاح `owner_email` — ليس بيانات دخول).
