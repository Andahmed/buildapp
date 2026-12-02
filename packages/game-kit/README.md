# @buildapp/game-kit — مكتبة تركيب الألعاب (Tier 0)

الفكرة: الموديل **ما بيكتبش اللعبة**. اللعبة بتتجمّع حتميًا من موديولات
مجرّبة، ونفس الاختيارات بتطلّع نفس اللعبة بايت-ببايت. ده Tier 0: مفيش أي
موديل في المسار، بيشتغل offline، وبيطلّع ملف HTML واحد self-contained
(عربي RTL، خط Cairo مدمج، مفيش أي شبكة — CSP مقفول).

## GameSpec — العقد بين الـ UI والـ builder

```json
{
  "kit": "0.1.0",
  "genre": "football",
  "mode": "vs_cpu",
  "difficulty": "normal",
  "theme": "night_stadium",
  "accent": "#C8102E",
  "title": "كورة الحارة",
  "params": { "football.penalty": { "rounds": 7 } },
  "extras": [{ "slot": "on_goal", "request": "السرعة تزيد بعد كل هدف" }]
}
```

- `genre`: `football` | `racing`
- `mode`: `solo` | `vs_cpu` | `local_2p` (مع صاحبك على نفس الموبايل)
- `difficulty`: `easy` | `normal` | `hard`
- `theme`: 4 ثيمات لكل نوع (شوف `kit.manifest.json`)
- `params`: تعديل معاملات الموديولات — تتفحص ضد الـ manifest (نوع + حدود)،
  وقيمة غلط بترجع خطأ عربي واضح، مفيش تعديل صامت.
- `extras`: طلبات "إضافة خاصة". في Tier 0 بتتسجّل في الـ build report كـ
  `droppedExtras` مع رسالة صريحة "بنيناها من غير X" — مفيش وعود كاذبة.

## الموديولات

كل موديول في `modules/<ns>/<id>/` معاه:

- `manifest.json`: id, version, requires/conflicts, params (نوع/حدود/
  افتراضي), slots (توقيع ثابت + default + max_lines), ar_strings, tests, size_kb
- `module.js`: بيسجّل نفسه عبر `registerKitModule(id, factory)`. الـ factory
  بتاخد `ctx` (params, state, bus, rng مزروعة من الـ spec, theme, services,
  slots) وترجّع hooks: `update(dt)`, `draw(g)`, و`service` اختياري.

الموجود دلوقتي:
- core: `core.loop` (دورة اللعب + نهايتها), `core.sound` (أصوات WebAudio
  مولّدة، مفيش أصول), `core.storage` (أحسن نتيجة offline)
- input: `input.touch` (كيبورد + أزرار لمس + تاب على الكانفس + cluster تاني
  للاعب 2)
- features: `features.score`, `features.lives`, `features.timer`, `features.levels`
- mechanics: `football.penalty` (ضربات جزاء), `racing.lane-runner` (تفادي عربيات)

## الـ composer

`compose(spec)` في `src/composer.js`:
1. validateSpec → أخطاء عربية مفهومة
2. اختيار الموديولات من mapping table (بيانات مش كود) في `src/registry.js`
3. حل الـ dependencies + كشف التعارضات (`src/resolve.js`)
4. المعاملات: defaults ← preset الصعوبة ← spec.params (`src/params.js`)
5. إخراج HTML واحد حتمي + build report (الموديولات والنسخ، المعاملات،
   الإضافات المتساقطة، الحجم، sha256)

## التشغيل

```bash
cd packages/game-kit
node --test tests/*.test.js        # 49 اختبار: manifests + spec + composer + playtests
node examples/build.mjs --spec examples/sample-spec.json --out dist/game.html
```

افتح `dist/game.html` في أي متصفح (أو WebView) — بتشتغل من غير نت.

## الاختبارات

- `tests/manifests.test.js`: سلامة كل manifest + النصوص العربية موجودة +
  حجم الموديول صادق + التعارضات متناظرة
- `tests/spec.test.js` / `tests/composer.test.js`: الفاليديشن، الحتمية
  (نفس الـ spec → نفس البايتس)، حل المعاملات، escaping ضد XSS، فحص offline
  (مفيش أي URL خارجي)، ميزانية الحجم (400KB)
- `tests/playtest.test.js`: playtest headless لكل تركيبة ممكنة
  (2 أنواع × 3 طرق × 4 ثيمات = 24) + فوز وخسارة مكتوبين سكريبت + إعادة اللعب
  + حفظ أحسن نتيجة. تركيبة بتفشل = مفيش release.

## إضافة موديول جديد (Tier 3 المستقبلة)

1. اعمل `modules/mechanics/<id>/manifest.json` + `module.js`
2. زوّد النصوص العربية في `src/strings/ar.js`
3. زوّده في `MODULE_MAPPING` لو عايزه في شجرة الاختيارات
4. الاختبارات هتفحص الـ manifest تلقائيًا، وضيف playtest لو mechanics جديدة

## فين الموديل؟ (الخطة)

- Tier 0 (ده): تركيب حتمي بس. المنتج يشتغل من غير أي موديل.
- Tier 1: محتوى data (أسماء/نصوص) — JSON بيتفحص.
- Tier 2: ملء الـ slots بس (دالة ≤ max_lines بتوقيع ثابت) — المكان الوحيد
  للكود المولّد، والتوثيق بيتسحب من الـ manifest.
- الموديل عمره ما بيعدّل داخل موديول وقت التشغيل.
