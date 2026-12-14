# ============ كود ذكي — صورة إنتاج (Bun + Next standalone + Prisma/Postgres) ============
# نفس الصورة شغالة على Railway و Fly.io و Render وأي Docker عادي.
# القاعدة على Postgres مُدار (Supabase) — مش على قرص الحاوية. انظر docs/SUPABASE.md

FROM oven/bun:1 AS base
WORKDIR /app

# ---- طبقة الاعتماديات ----
# بدون --frozen-lockfile عمداً: package.json اتحدّث (ترقية Next 16.4.6 + إزالة
# next-auth غير المستخدمة — خطوة 21/22 من فحص الأمان) و bun.lock في المستودع
# لسه على النسخة القديمة. bun install هنا بيمزج الاثنين ويحدّث الـ lock داخل
# الصورة. النسخ ثابتة بالـ exact pin في package.json للإطار الأساسي (next).
FROM base AS deps
COPY package.json bun.lock ./
RUN bun install

# ---- طبقة البناء ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bunx prisma generate
RUN bun run build

# ---- طبقة التشغيل ----
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# مفيش DATABASE_URL افتراضي عن قصد: لو المنصة مكتبتهاش، الحاوية بتفشل بصوت عالي
# بدل ما تشتغل على قاعدة مؤقتة تتمسح مع كل نشر (ده اللي كان بيضيع الشركة قبل كده).
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
# CLI + محركات Prisma عشان db push على قاعدة Postgres عند الإقلاع
COPY --from=builder /app/prisma ./prisma
# مكتبة تركيب الألعاب (Tier 0) — بيقراها السيرفر من الديسك عند GAME_KIT=1
COPY --from=builder /app/packages ./packages
# سكربتات التشغيل (تصدير/استيراد القاعدة) عشان تشتغل جوه الحاوية عبر railway ssh
COPY --from=builder /app/scripts ./scripts
EXPOSE 3000
# عند كل إقلاع: نتأكد إن جداول القاعدة موجودة (idempotent)، ثم نشغّل السيرفر.
# 3 محاولات لأن قاعدة مُدارة على الشبكة ممكن تتأخر لحظة في أول اتصال.
# DIRECT_URL بيرجع لـ DATABASE_URL لو المنصة مكتبتهوش.
CMD ["sh", "-c", "export DIRECT_URL=\"${DIRECT_URL:-$DATABASE_URL}\"; i=1; until bunx prisma db push --skip-generate; do if [ \"$i\" -ge 3 ]; then echo '[db] prisma db push failed 3 times - check DATABASE_URL/DIRECT_URL'; exit 1; fi; i=$((i+1)); echo '[db] retrying in 5s'; sleep 5; done; exec bun server.js"]
