// ============ جلسة الأدمن — كوكي موقّع HMAC-SHA256 ============
// فلسفة التصميم: مستخدم واحد (الرئيس التنفيذي) بكلمة سر واحدة.
// مفيش جدول users ولا next-auth: الجلسة قيمة موقعة `v1.<انتهاء>.<nonce>.<بصمة>`
// والتوقيع بيتتحقق في src/proxy.ts (البوابة) وفي أي route handler لو احتجت.
// Web Crypto بس — عشان نفس الكود يشتغل في Node.js runtime ومحرك الـ edge.

export const SESSION_COOKIE = "kod_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // أسبوع واحد
export const MIN_PASSWORD_LEN = 8;
export const MIN_SECRET_LEN = 16;

// ==== فشل مغلق (fail closed) ====
// مفيش أي سر أو كلمة سر أو بصمة مدمجة في الكود. لو AUTH_SECRET أو ADMIN_PASSWORD
// مش متظبطين صح في البيئة (الطول الأدنى تحت) الدخول بيترفض والجلسات بتتجاهل.

function envAuthSecret(): string {
  const s = process.env.AUTH_SECRET?.trim() ?? "";
  return s.length >= MIN_SECRET_LEN ? s : "";
}

function envAdminPassword(): string {
  const p = process.env.ADMIN_PASSWORD?.trim() ?? "";
  return p.length >= MIN_PASSWORD_LEN ? p : "";
}

/** سر توقيع الجلسة من البيئة فقط — نص فاضي لو مش متظبط (الاستدعاء بيرفض) */
export function sessionSecret(): string {
  return envAuthSecret();
}

/** مقارنة نصين hex بثبات الزمن (من غير timing oracle) */
function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

/** هل كلمة السر المكتوبة صحيحة؟ — ADMIN_PASSWORD من البيئة فقط. من غيرها: false دايماً */
export async function matchesAdminPassword(input: string): Promise<boolean> {
  const envPassword = envAdminPassword();
  if (!envPassword || !envAuthSecret()) return false;
  const inputHash = await sha256Hex(input);
  return constantTimeHexEqual(inputHash, await sha256Hex(envPassword));
}

/** هل الطلب جاي من جهاز محلي (وضع التطوير)؟ — الـ host لوحده كافي ومضمون */
export function isLocalHost(host: string | null | undefined): boolean {
  return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?$/i.test(host ?? "");
}

/**
 * خصائص كوكي الجلسة حسب السياق:
 * - المعاينة بتشتغل جوه iframe في منصة تواصل على HTTPS = سياق طرف ثالث،
 *   والمتصفح (Chrome وFirefox) بيرفض كوكي Lax/Strict هناك — لازم SameSite=None مع Secure.
 * - البروكسي ساعات مش بيبعت x-forwarded-proto، فبنعتمد على الـ host: أي نطاق عام = None+Secure.
 * - المحلي بس (localhost/127.0.0.1) بيفضل Lax من غير Secure.
 */
export function sessionCookieFlags(req: {
  headers: { get(k: string): string | null };
  url: string;
}): { sameSite: "none" | "lax"; secure: boolean; partitioned: boolean } {
  const host =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (isLocalHost(host)) return { sameSite: "lax", secure: false, partitioned: false };
  // None+Secure+Partitioned (CHIPS): بيخلي كوكي الجلسة يشتغل جوه الـ iframe
  // حتى مع حظر الكوكي الطرف الثالث — والمتصفحات اللي ماتدعمش Partitioned بتتجاهل الخاصية
  return { sameSite: "none", secure: true, partitioned: true };
}

/** هل إعدادات الدخول جاهزة؟ — لازم AUTH_SECRET وADMIN_PASSWORD بالطول الأدنى */
export function authConfigured(): boolean {
  return envAuthSecret() !== "" && envAdminPassword() !== "";
}

const encoder = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacHex(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toHex(sig);
}

/** يبني قيمة الكوكي الموقعة — الصلاحية داخل القيمة نفسها فمفيش حالة على السيرفر */
export async function createSessionToken(secret: string): Promise<string> {
  if (secret.length < MIN_SECRET_LEN) throw new Error("AUTH_SECRET غير متظبط");
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomUUID();
  const payload = `v1.${exp}.${nonce}`;
  const sig = await hmacHex(payload, secret);
  return `${payload}.${sig}`;
}

/** يتحقق من البصمة والصلاحية — مقارنة ثابتة الزمن ضد timing oracle */
export async function verifySessionToken(
  token: string | undefined,
  secret: string
): Promise<boolean> {
  if (!token || secret.length < MIN_SECRET_LEN) return false;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const [, expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() || !nonce || !sig) return false;
  const expected = await hmacHex(`v1.${exp}.${nonce}`, secret);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  }
  return diff === 0;
}
