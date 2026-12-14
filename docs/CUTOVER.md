# خطة التحويل — من SQLite على قرص مؤقت لـ Postgres على Supabase

## القاعدة الواحدة اللي بتحكم كل حاجة

أي تغيير على Railway — متغير وتضغط Deploy، أو volume جديد، أو دفع كود — بيعمل حاوية جديدة
بقرص فاضي. الداتا الحالية (المهمة، الصورة، سجل النشاط) موجودة على قرص الحاوية الحالية بس.
عشان كده **التصدير قبل أي تغيير**، مش بعده.

## نتيجة البروفة (14 ديسمبر 2026، قبل أي نشر)

اتعملت بروفة كاملة على Postgres 16 محلي مؤقت (مش مشروع Supabase بتاعنا) ببيانات بنفس شكل
الإنتاج: 3 موظفين، مهمة واحدة، 3 ذكريات، 5 أحداث نشاط، ملف PNG حقيقي، ومخطط كامل.

| الخطوة | النتيجة |
|---|---|
| التصدير | 21 جدول + ملف واحد → ملف JSON واحد 7.7KB |
| الاستيراد في قاعدة فاضية | كل الجداول طابقت الأعداد |
| مقارنة قيمة بقيمة (كل الأعمدة) | 256 قيمة عبر 21 جدول — **صفر اختلاف** |
| التواريخ | مطابقة بالمللي ثانية (Prisma بيخزنها أرقام في SQLite) |
| النصوص العربية والـ JSON | سليمة |
| Bool و Float | `true/false` و`20.5` زي ما هما |
| بايتات الملف | نفس البصمة `223366b4…aebd` قبل وبعد |
| إعادة نفس الاستيراد | 0 صفوف جديدة (مش بيكرر) |
| قاعدة فيها موظفين مزروعين | الاستيراد بيرفض (exit 2) ويطلب `--replace-employees`، ومعاه بيشيل المزروع بس ويسيب بتوع الملف |

## الحالة وقت الكتابة

- الموقع شغال ويرجّع صفحة الدخول.
- القاعدة: SQLite في `/data/custom.db` جوه الحاوية، مفيش volume.
- مفيش أي متغير جديد اتطبّق: في اللوحة المتغيرات بتتسجل «تغييرات معلّقة» لحد ما تضغط Deploy.
- الفرع اللي Railway بينشر منه: `fix/railway-prisma-runtime`.
- الفرع الجاهز: `feat/supabase-postgres` (Postgres + NVIDIA + `DATA_DIR` + السكربتات).

## الخطوات

### 0) جهّز

```bash
bash <(curl -fsSL cli.new)     # Railway CLI
railway login
railway ssh keys add           # أول مرة: بيسجّل مفتاح SSH على حسابك (أو: railway ssh keys github)
railway link                   # المشروع BuildApp → الخدمة BuildApp
```

هات من الـ vault: كلمة سر قاعدة Supabase.

### 1) صدّر القاعدة + الملفات من الحاوية القديمة (الخطوة الوحيدة اللي ملهاش تانية)

الصورة القديمة مفيهاش `scripts/`، فالأمر ده بيعمل نفس شغل `export-sqlite.ts` بالظبط
(جداول + مرفوعات في ملف واحد):

```bash
railway ssh -- bun -e 'import {Database} from "bun:sqlite";import {readFileSync,readdirSync,writeFileSync,existsSync} from "fs";import {join} from "path";const dbp="/data/custom.db",up="/app/db/uploads";const db=new Database(dbp,{readonly:true});const tables=db.query("select name from sqlite_master where type=\"table\" and name not like \"sqlite_%\" and name not like \"_prisma%\"").all().map(r=>r.name);const tablesOut={};for(const t of tables){tablesOut[t]=db.query(`select * from "${t}"`).all().map(row=>{const o={};for(const [k,v] of Object.entries(row))o[k]=/At$/.test(k)&&v!==null?(typeof v==="number"?new Date(v).toISOString():String(v)):v;return o;});}const files={};if(existsSync(up))for(const n of readdirSync(up))files[n]=readFileSync(join(up,n)).toString("base64");writeFileSync("/tmp/export.json",JSON.stringify({__meta:{exportedAt:new Date().toISOString(),sourceDb:dbp,uploadsDir:up,tables:Object.fromEntries(tables.map(t=>[t,tablesOut[t].length])),files:Object.keys(files).length},tables:tablesOut,__uploads:files}));console.log("tables="+tables.length+" files="+Object.keys(files).length);'

railway ssh -- cat /tmp/export.json > sqlite-export.json
jq -r '.__meta.tables, .__meta.files' sqlite-export.json   # اتأكد إن فيه صفوف وملفات
```

لو `railway ssh` مش متاح: مفيش تصدير، والقرار يبقى قبول الخسارة (الـ19 موظف بيتزرعوا
أوتوماتيك؛ اللي بيضيع: مهمة، صورة، سجل نشاط).

### 2) اربط الـ volume (نشرة تحضيرية)

Railway → المشروع → كليك يمين → **Volume** → الخدمة BuildApp → Mount path: `/data`.

الخطوة دي بتخلّي الحاوية القديمة تشتغل على قرص جديد فاضي — والموقع هيبان فاضي دقايق.
ده مقصود وآمن **لأن التصدير خلص**. لو Railway نشرت تلقائي هنا، دي مش النشرة الحقيقية؛
ولو مربطتش بنشر، الـ volume هيتفعّل مع النشرة الجاية.

### 3) حط المتغيرات من غير نشر

| المتغير | القيمة |
|---|---|
| `DATABASE_URL` | `postgresql://postgres.yjpzpvxwqvmousyvtopu:<كلمة السر>@aws-1-eu-north-1.pooler.supabase.com:5432/postgres` |
| `DIRECT_URL` | نفس السلسلة |
| `DATA_DIR` | `/data` |

اختياري: `NVIDIA_API_KEY` (من الـ vault) لو عايز مسار Nemotron شغال من أول نشرة.
متلمسش `ADMIN_PASSWORD` و`AUTH_SECRET` و`APP_SECRET`.

في اللوحة: **Alt + click على Deploy** يثبّت من غير نشر. أو من الـ CLI:

```bash
railway variable set DATABASE_URL='...' DIRECT_URL='...' DATA_DIR=/data --service BuildApp --skip-deploys
```

### 4) النشرة الحقيقية (مرة واحدة)

```bash
git checkout fix/railway-prisma-runtime
git merge --no-ff feat/supabase-postgres
git push origin fix/railway-prisma-runtime
railway logs
```

أول حاجة بتحصل جوه الحاوية: `prisma db push` بيبني 21 جدول في Postgres، وبعدها السيرفر يقوم.
لو فشل، الرسالة واضحة (`prisma db push failed 3 times`) والنشرة القديمة تفضل شغالة.

### 5) استورد (قبل ما حد يفتح الموقع)

```bash
# من جهازك
DATABASE_URL='...' DIRECT_URL='...' DATA_DIR=/data bun run scripts/import-postgres.ts sqlite-export.json
```

أو من جوه الحاوية الجديدة (الصورة الجديدة فيها `scripts/`):

```bash
railway ssh -- sh -c 'cat > /tmp/export.json' < sqlite-export.json
railway ssh -- bun run scripts/import-postgres.ts /tmp/export.json
```

لو الموقع اتفتح قبل الاستيراد، التطبيق هيكون زرع 19 موظف جديد. الاستيراد هيرفض ويقولك،
وشغّله بـ `--replace-employees` عشان يشيل المزروع ويسيب بتوع الملف.

### 6) التحقق

1. افتح الموقع وسجّل دخول: الموظفين، المهمة، الصورة، سجل النشاط.
2. اعمل **Redeploy** من اللوحة من غير أي تعديل.
3. بعد ما يقوم اتأكد إن كل حاجة زي ما هي. ده الاختبار الحقيقي: الداتا عاشت نشر كامل.

### 7) الرجوع

`railway rollback` بيرجع الكود القديم اللي بيقرا SQLite من قرص اتمسح — يعني شركة فاضية.
الرجوع الحقيقي = استيراد `sqlite-export.json` في قاعدة جديدة. فخليه محفوظ.

## أقل إذن مطلوب من أحمد

| الحاجة | ليه | بديل |
|---|---|---|
| `railway login` بحسابه | `railway ssh` بيرفض من غير تسجيل دخول حساب (اتأكدت: "Unauthorized") | هو اللي يشغّل الخطوات 1–4 بنفسه |
| مفتاح SSH مسجّل | `railway ssh` بيحتاج مفتاح على الحساب (`railway ssh keys add` أو `keys github`) | — |
| موافقة على كلمة سر قاعدة Supabase في الـ sandbox | عشان أشغّل الاستيراد (خطوة 5) | هو يشغّل أمر الاستيراد من جهازه |

مش محتاج منه: أي فلوس، ولا تغيير في Supabase، ولا مفتاح NVIDIA (اختياري)، ولا كلمة سر
بتتكتب في الشات — تسجيل الدخول بيتم بجهاز/كود من عنده.

## المخاطر

- أي نشرة بتستبدل الحاوية: أي حاجة مش متصدّرة تروح.
- `railway ssh` مش متأكد إنه متاح على خطته — مفيش طريقة أختبره من غير حسابه.
- لو مشروع Supabase المجاني وقف (pause بعد أسبوع خمول) التطبيق مش هيقوم.
- `APP_SECRET` لازم يفضل زي ما هو.
- بعد التحويل مفيش رجوع نضيف للداتا القديمة.
