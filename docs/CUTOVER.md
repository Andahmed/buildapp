# خطة التحويل — من SQLite على قرص مؤقت لـ Postgres على Supabase

## القاعدة الواحدة اللي بتحكم كل حاجة

أي تغيير على Railway — متغير وتضغط Deploy، أو volume جديد، أو دفع كود — بيعمل حاوية جديدة
بقرص فاضي. الداتا الحالية (المهمة، الصورة، سجل النشاط) موجودة على قرص الحاوية الحالية بس.
عشان كده **التصدير قبل أي تغيير**، مش بعده.

## الحالة وقت كتابة الخطة (14 ديسمبر 2026، 4:50 ص)

- الموقع شغال ويرجّع صفحة الدخول (اتأكدت منه وقت الكتابة).
- القاعدة: SQLite في `/data/custom.db` جوه الحاوية، مفيش volume.
- مفيش أي متغير جديد اتطبّق. في لوحة Railway المتغيرات بتتسجل كـ«تغييرات معلّقة» ومبتوصلش
  للحاوية غير لما تضغط Deploy؛ والحاوية بتقرا المتغيرات وقت الإقلاع بس. يعني لو حد كتب
  المتغيرات وقفل الصفحة، مفيش حاجة حصلت.
- الفرع اللي Railway بينشر منه: `fix/railway-prisma-runtime`.
- الفرع الجاهز: `feat/supabase-postgres` — فيه تحويل Postgres + مسار NVIDIA + دعم `DATA_DIR`.

## الخطوات

### 0) جهّز (من غير أي تغيير على Railway)

```bash
bash <(curl -fsSL cli.new)   # Railway CLI
railway login
railway link                 # اختار المشروع BuildApp والخدمة BuildApp
```

هات من الـ vault: كلمة سر قاعدة Supabase، وتسجيل دخول لوحة Supabase.

### 1) صدّر قاعدة SQLite من الحاوية القديمة

```bash
# 1.1 اكتب الملف جوه الحاوية (الصورة القديمة مفيهاش scripts/، فبنستخدم أمر مباشر)
railway ssh -- bun -e 'import {Database} from "bun:sqlite";import {writeFileSync} from "fs";const db=new Database("/data/custom.db",{readonly:true});const tables=db.query("select name from sqlite_master where type=\"table\" and name not like \"sqlite_%\" and name not like \"_prisma%\"").all().map(r=>r.name);const out={};for(const t of tables)out[t]=db.query(`select * from "${t}"`).all();writeFileSync("/tmp/export.json",JSON.stringify(out));console.log(tables.map(t=>t+"="+out[t].length).join(" | "));'

# 1.2 اسحبه على جهازك
railway ssh -- cat /tmp/export.json > sqlite-export.json

# 1.3 اتأكد إنه فيه صفوف
jq -r 'to_entries[] | "\(.key)=\(.value|length)"' sqlite-export.json
```

لو `railway ssh` مش متاح على الخطة، البديل الوحيد هو قبول الخسارة: الـ19 موظف بيتزرعوا
أوتوماتيك أول ما التطبيق يفتح، واللي بيضيع هو المهمة الواحدة وسجل النشاط والصورة.

### 2) صدّر الصورة من نفس الحاوية

```bash
jq -r '.WorkspaceFile[]?.diskName' sqlite-export.json        # اسم الملف على القرص
railway ssh -- base64 /app/db/uploads/<الاسم> | base64 -d > uploads-<الاسم>
```

### 3) ادمج الفرعين محلياً — لسه من غير push

```bash
git fetch origin
git checkout fix/railway-prisma-runtime
git merge --no-ff feat/supabase-postgres
```

كده النشر هيبقى **مرة واحدة** للاتنين (Postgres + NVIDIA) بدل نشرتين، وكل نشرة زيادة
معناها دورة حياة كاملة لقرص الحاوية.

### 4) حط المتغيرات من غير نشر

في اللوحة: Variables → New Variable:

| المتغير | القيمة |
|---|---|
| `DATABASE_URL` | `postgresql://postgres.yjpzpvxwqvmousyvtopu:<كلمة السر>@aws-1-eu-north-1.pooler.supabase.com:5432/postgres` |
| `DIRECT_URL` | نفس السلسلة |

بعد ما تحطهم: **Alt + click على Deploy** — بيثبّت التغييرات من غير ما ينشر، والقيم بتتطبق
على النشرة الجاية. (من الـ CLI: `railway variable set DATABASE_URL='...' --service BuildApp --skip-deploys`.)

اختياري في نفس الخطوة: `NVIDIA_API_KEY` (من الـ vault) لو عايز مسار Nemotron شغال من أول نشرة.
من غيره السلوك زي ما هو.

متلمسش `ADMIN_PASSWORD` و`AUTH_SECRET` و`APP_SECRET`.

### 5) النشرة الواحدة

```bash
git push origin fix/railway-prisma-runtime
railway logs      # أول حاجة: prisma db push بيبني 21 جدول، وبعدها السيرفر يقوم
```

لو الحاوية فشلت في الإقلاع، الرسالة واضحة (`prisma db push failed 3 times`) والنشرة القديمة
بتفضل شغالة.

### 6) استورد الداتا القديمة

```bash
# من جهازك (أبسط طريقة)
DATABASE_URL='...' DIRECT_URL='...' bun run scripts/import-postgres.ts sqlite-export.json
```

أو من جوه الحاوية الجديدة (الصورة الجديدة فيها `scripts/`):

```bash
railway ssh -- sh -c 'cat > /tmp/export.json' < sqlite-export.json
railway ssh -- bun run scripts/import-postgres.ts /tmp/export.json
```

السكربت بيحافظ على الـ ids والتواريخ، وبيتشغّل أكتر من مرة من غير تكرار.

### 7) الـ volume للمرفوعات (نشرة تانية، بعد ما الداتا رجعت)

الملفات مش في القاعدة: `DATA_DIR/uploads`. على قرص الحاوية المؤقت معناها ضياع مع كل نشر.

1. Railway → المشروع → كليك يمين → **Volume** → اربطه بالخدمة BuildApp → Mount path: `/data`.
2. ضيف متغير `DATA_DIR=/data`.
3. ده بيعمل نشرة تانية — القاعدة في Postgres فمفيش داتا بتضيع، بس أي ملف اترفع بين
   النشرتين يضيع (مفيش حد بيرفع دلوقتي).
4. ارفع الصورة على الـ volume:

```bash
railway volume files upload ./uploads-<الاسم> /uploads/<الاسم>
```

ملاحظات: الخطة المجانية/التجريبية بتدي 0.5 جيجا و3 volumes كحد أقصى، والخدمة اللي عليها
volume مبتشغّلش نسختين في نفس الوقت، يعني كل نشر بياخد ثواني توقف. التكلفة سنتات من رصيد
التجربة شهرياً.

### 8) التحقق

1. افتح الموقع وسجّل دخول: 19 موظف، المهمة، الصورة، سجل النشاط.
2. اعمل **Redeploy** من اللوحة من غير أي تعديل.
3. بعد ما يقوم، اتأكد إن كل حاجة زي ما هي. ده الاختبار الحقيقي — لو الداتا فضلت، التحويل خلص.

### 9) الرجوع (rollback)

`railway rollback` بيرجع الكود القديم اللي بيقرا SQLite، وقرصه اتمسح — يعني شركة فاضية.
مفيش رجوع نضيف بعد ما بيانات تتكتب في Postgres، فخلي `sqlite-export.json` محفوظ عندك:
الرجوع الحقيقي هو استيراده في قاعدة جديدة.

## المخاطر باختصار

- أي نشرة بتستبدل الحاوية: أي حاجة مش متصدّرة تروح (المهمة، الصورة، سجل النشاط).
- لو مشروع Supabase المجاني وقف (pause بعد أسبوع خمول) التطبيق مش هيقوم لحد ما ترجّعه من اللوحة.
- `APP_SECRET` لازم يفضل زي ما هو، وإلا مفاتيح المزودين المخزّنة مش هتتفك.
- `DATA_DIR` من غير volume = نفس المشكلة القديمة بس في مكان تاني.
