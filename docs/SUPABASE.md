# قاعدة بيانات دايمة على Supabase (Postgres) بدل SQLite

> **المشكلة اللي بنحلها:** قاعدة SQLite كانت على قرص الحاوية المؤقت، فكل نشر على Railway
> كان بيمسح الشركة كلها (الموظفين، الشغل، الذاكرة). Postgres على Supabase مجاني 500 ميجا
> والبيانات بتفضل مكانها مهما نشرت.

## اللي اتغيّر في الكود

| الملف | التغيير |
|---|---|
| `prisma/schema.prisma` | `provider = "postgresql"` + `directUrl = env("DIRECT_URL")` |
| `Dockerfile` | شيل الـ `DATABASE_URL` الافتراضي (SQLite). الحاوية بتفشل بصوت عالي لو المتغير مش متظبط بدل ما تشتغل على قاعدة مؤقتة. `db push` بقى بـ 3 محاولات |
| `.env.example` | أمثلة اتصال Supabase |
| `.github/workflows/ci.yml` | الـ CI بقى بيشغّل Postgres مؤقت بدل ملف SQLite |
| `scripts/export-sqlite.ts` | تصدير القاعدة القديمة لـ JSON (بيشتغل جوه الحاوية القديمة) |
| `scripts/import-postgres.ts` | استيراد الـ JSON في Postgres |

مفيش أي كود في التطبيق بيتكلم SQL خام، فمفيش حاجة تانية محتاجة تتغير.

## خطوات الإنشاء (مرة واحدة)

### 1) الحساب والمشروع

1. افتح <https://supabase.com/dashboard> واعمل حساب (GitHub أو Google أو إيميل).
2. **New project**:
   - **Name:** `buildapp`
   - **Database Password:** كلمة قوية — تتسجل في الـ vault ومتتكتبش في الشات.
   - **Region:** `eu-central-1` (فرانكفورت) — أقرب منطقة مستقرة لمصر.
   - **Plan:** Free.
3. استنى دقيقة–دقيقتين لحد ما المشروع يجهز.

### 2) جيب سلاسل الاتصال

Project Settings → **Database** → **Connection string**:

- **Session pooler** (بورت **5432**) → ده `DATABASE_URL`.
- نفس السلسلة → `DIRECT_URL` (الـ `db push` بيروح عليها).

الشكل:

```
postgresql://postgres.<PROJECT_REF>:<PASSWORD>@aws-0-eu-central-1.pooler.supabase.com:5432/postgres
```

> لو استخدمت **Transaction pooler** (بورت 6543) لازم تضيف `?pgbouncer=true` في آخر `DATABASE_URL`.
> التطبيق سيرفر واحد مش serverless، فـ Session pooler أبسط وأسرع.

### 3) متغيرات Railway

في خدمة BuildApp → **Variables**:

| المتغير | القيمة |
|---|---|
| `DATABASE_URL` | سلسلة Session pooler (5432) |
| `DIRECT_URL` | نفس السلسلة |

`ADMIN_PASSWORD` و`AUTH_SECRET` و`APP_SECRET` زي ما هما — **متغيّرش `APP_SECRET`**
وإلا مفاتيح المزودين المخزّنة مش هتتفك.

### 4) انقل البيانات القديمة (قبل النشر!)

القاعدة القديمة على قرص الحاوية المؤقت — **أي نشر بيمسحها**، فالصدّر الأول:

```bash
# جوه حاوية Railway القديمة (قبل ما تنشر الفرع الجديد)
bun run scripts/export-sqlite.ts /data/custom.db sqlite-export.json
# نزّل الملف من الحاوية (أو اطبعه كـ base64 لو مفيش طريقة تانية)
```

بعد ما الفرع الجديد ينشر ويتصل بـ Supabase:

```bash
DATABASE_URL='postgresql://...' bun run scripts/import-postgres.ts sqlite-export.json
```

الاستيراد بيحافظ على الـ ids والتواريخ، وبيتشغّل أكتر من مرة من غير تكرار (`skipDuplicates`).

**الخطة المرقّمة الكاملة للتحويل (تصدير → نشر → استيراد → volume) في `docs/CUTOVER.md`.**

**لو البيانات القديمة ضاعت خلاص** (نشر حصل قبل التصدير): مفيش مشكلة كبيرة —
الـ 19 موظف بيتزرعوا أوتوماتيك أول ما التطبيق يفتح. اللي بيتضيع: المهمة الواحدة،
وسجل النشاط القديم، والذاكرة اللي اتبنت. الملف المرفوع (PNG) لسه على القرص المؤقت
و**مش** بيتنقل بقاعدة البيانات. الحل السريع: Railway volume على `/data` + `DATA_DIR=/data`
(الكود بيدعمه). الحل الأنضف بعدين: Supabase Storage أو Cloudflare R2.

### 5) التحقق بعد النشر

```bash
# على جهازك أو من Railway
psql "$DATABASE_URL" -c '\dt'          # لازم تشوف 21 جدول
```

وفي التطبيق: افتح الموقع، سجّل دخول، اعمل Refresh للنشر تاني — المفروض الشركة تفضل
زي ما هي (ده الاختبار الحقيقي).

## حدود الخطة المجانية (ديسمبر 2026)

- **500 ميجا** قاعدة بيانات، **1 جيجا** ملفات، مشروعين شغالين كحد أقصى.
- **المشروع المجاني بيتوقف (pause) بعد أسبوع من عدم الاستخدام.** التطبيق بيقرا من القاعدة
  مع كل طلب، فطول ما فيه استخدام مش هيتوقف. لو وقف: افتح اللوحة → **Restore**.
- نسخ احتياطي يومي مش موجود في المجاني — لو البيانات بقت مهمة، خد `pg_dump` يدوي من وقت للتاني.

## التصريف (rollback)

الرجوع لـ SQLite مش عملي بعد كده. لو محتاج ترجع مؤقتاً: الفرع القديم
`fix/railway-prisma-runtime` لسه شغال بـ SQLite، بس أي بيانات اتكتبت في Postgres
مش هتتنقل لوحدها.
