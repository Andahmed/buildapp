# NOTICE.md — الإسناد والرخص

المشروع ده مبني من الصفر لشركة **كود ذكي للتطوير البرمجي**. الكود الأساسي (src/ وscripts/ وdocs/) مكتوب خصيصاً للمشروع.

## أفكار اتطورت من مشاريع مفتوحة المصدر (بدون نسخ كود)

المشاريع دي اتراجعت في docs/GITHUB-RESEARCH.md ببيانات حقيقية من GitHub، واتطبقت **أفكارها** من الصفر في TypeScript داخل المشروع — مفيش سطر واحد منسوخ منها:

| المشروع | الرخصة | الفكرة اللي اتطورت عندنا |
|---|---|---|
| LiteLLM (BerriAI/litellm) | MIT | بوابة موحدة للمزودين: دوران مفاتيح، تبريد للفاشل، احترام Retry-After، وبوابة حد معدل محلية قبل الضرب |
| LlamaIndex / sqlite-vec | MIT / Apache-2.0 | تقسيم ملفات لأجزاء وترجيح استرجاع BM25-lite مع تطبيع عربي |
| OpenManus (FoundationAgents/OpenManus) | MIT | دورة الوكيل: خطة → تنفيذ بأدوات → مراجعة ذاتية → تصحيح |
| OpenAI Evals / Reflexion | MIT | سيناريوهات تقييم ثابتة + حكم LLM (scripts/evals.ts) |
| CrewAI | MIT | بنية الأدوار: لكل موظف role/goal/personality في الـ system prompt |
| addyosmani/agent-skills | MIT | مهارات هندسية ملخّصة في برومبتات المطورين (src/lib/employees.ts — ثوابت DEV_SKILLS وOWASP_SKILLS): التصحيح المنهجي (إعادة إنتاج ← عزل ← فرضية ← إصلاح ← اختبار مانع للتكرار) من skills/debugging-and-error-recovery، وTDD (اختبار فاشل ← أقل كود ناجح ← تنظيف) من skills/test-driven-development، وقائمة فحص الأمان (حقن/صلاحيات/أسرار/رفع ملفات) من skills/security-and-hardening — ملخّصة بأفكارنا بالعربي ومفيش سطر منسوخ حرفياً |
| Agent Skills (anthropics/skills) | Apache-2.0 | نمط ملفات المهارات: مجلد لكل مهارة فيه SKILL.md برأس (الاسم والوصف) وتعليمات، ويتحمّل نص المهارة بس لو طابقت المهمة. اتطبقت فكرة النمط بس من الصفر في src/lib/skill-loader.ts وemployee-skills/ — مفيش كود ولا نص مهارة منسوخ منهم |

## ممنوع النسخ منه (رخص مقيدة)

- Firecrawl (AGPL-3.0)، SearXNG (AGPL-3.0)، Firejail (GPL-2.0)، Dify (رخصة مخصصة مقيدة) — اتقريت للتعلم بس.

## خدمات خارجية متوافقة

- **z-ai-web-dev-sdk** — SDK رسمي للبحث وقراءة الصفحات والمحرك المدمج.
- **Pollinations** (text.pollinations.ai) — محرك نصي مجاني عام؛ بنحترم حد المعدل بتاعه (بوابة محلية 45ث/IP).
- **DuckDuckGo Instant Answer API** — API رسمي مجاني؛ اتجرب واتقرر عدم الإضافة (بيرد فاضي للاستعلامات العربية) — الموثق في GITHUB-RESEARCH.md.
- كل المزودين في PROVIDER_PRESETS (OpenRouter/Groq/Cerebras/SambaNova/Cloudflare/Mistral/Gemini/...) — استخددم **مفاتيحك الرسمية أنت بس**، ومفيش أي مفتاح حقيقي في الكود أو الـ commits.

## أدوات الجاهزية (القوالب الجاهزة للمشروع)

هيكل المشروع الأساسي من قالب Next.js + Tailwind + shadcn/ui القياسي (MIT) — البوابة الرئيسية والواجهات كلها مكتوبة للمشروع.

## مكتبات مدمجة كاعتماديات (رخص متوافقة)

| المكتبة | الرخصة | استخدامها عندنا |
|---|---|---|
| Capacitor (@capacitor/core, @capacitor/cli, @capacitor/android) | MIT | غلاف APK أصلي (WebView) حوالين نسخة الـ PWA المنشورة على HTTPS — الإعداد في capacitor.config.ts والبناء السحابي في .github/workflows/apk.yml |


## Reviewed references added in the integration branch (no source copied)

- Scrapling (D4Vinci/Scrapling): optional isolated worker; BSD-3-Clause.
- Public APIs (public-apis/public-apis): catalog source; MIT; each API provider has separate terms.
- Awesome LLM Apps (Shubhamsaboo/awesome-llm-apps): reviewed as reference material only; no source code or bundled example was copied.
- MCP Streamable HTTP client: a small first-party protocol adapter; no MCP SDK source was copied.
