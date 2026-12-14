/**
 * اختبار حماية الردود + مسار NVIDIA — من غير أي شبكة.
 * التشغيل: bun run scripts/test-model-guard.ts
 *
 * المشكلة اللي بيحمي منها: محرك بيرد HTTP 200 بجسم فاضي أو رد متقطع عند حد التوكنات،
 * والمحرك بيحسبه نجاح ويسلّم ملف فاضي. اتقاست فعلياً على NVIDIA build ديسمبر 2026.
 */
import {
  CODE_TASK_MIN_TOKENS,
  NVIDIA_MODEL_CHAIN,
  RetryableProviderError,
  assertUsableCompletion,
  assertUsableStream,
  effectiveMaxTokens,
  envNvidiaChoice,
  modelsForProvider,
} from "../src/lib/model-guard";

let pass = 0;
let fail = 0;
function check(name: string, cond: boolean) {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.error(`  ✗ ${name}`);
  }
}

function throwsRetryable(fn: () => void): boolean {
  try {
    fn();
    return false;
  } catch (err) {
    return err instanceof RetryableProviderError && err.retryable === true;
  }
}

console.log("=== حماية الردود (empty / length) ===");

// 1) رد سليم → بيرجع النص
const okJson = { choices: [{ message: { content: "const a = 1;" }, finish_reason: "stop" }] };
check("رد سليم بيرجع النص", assertUsableCompletion(okJson, "nvidia") === "const a = 1;");

// 2) 200 بجسم فاضي (موديل تفكير خلّص الميزانية في reasoning) → فشل بيتعاد
const emptyJson = { choices: [{ message: { content: "" }, finish_reason: "length" }] };
check(
  "200 بجسم فاضي → RetryableProviderError",
  throwsRetryable(() => assertUsableCompletion(emptyJson, "nvidia"))
);

// 3) رد متقطع: فيه نص بس finish_reason = length → فشل بيتعاد (مش بيتحسب نجاح)
const cutJson = { choices: [{ message: { content: "function step() {" }, finish_reason: "length" }] };
check(
  "finish_reason=length → RetryableProviderError حتى لو فيه نص",
  throwsRetryable(() => assertUsableCompletion(cutJson, "nvidia"))
);

// 4) رد مش فيه choices أصلاً → فشل بيتعاد
check("رد بدون choices → RetryableProviderError", throwsRetryable(() => assertUsableCompletion({}, "nvidia")));

// 5) whitespace بس = فاضي
check(
  "رد مسافات بس → RetryableProviderError",
  throwsRetryable(() => assertUsableCompletion({ choices: [{ message: { content: "   \n" }, finish_reason: "stop" }] }, "nvidia"))
);

// 6) streaming: مفيش أي chunk → فشل بيتعاد
check("stream فاضي → RetryableProviderError", throwsRetryable(() => assertUsableStream(false, null, "stream")));
// 7) streaming اتقطع عند الحد → فشل
check("stream اتقطع (length) → RetryableProviderError", throwsRetryable(() => assertUsableStream(true, "length", "stream")));
// 8) streaming سليم → مفيش throw
let streamOk = true;
try {
  assertUsableStream(true, "stop", "stream");
} catch {
  streamOk = false;
}
check("stream سليم → مفيش خطأ", streamOk);

console.log("\n=== ميزانية التوكنات ===");
check(`طلب كود من غير maxTokens → ${CODE_TASK_MIN_TOKENS}`, effectiveMaxTokens(undefined, true) === CODE_TASK_MIN_TOKENS);
check("طلب كود بـ 500 → بيترفع لـ 1500", effectiveMaxTokens(500, true) === 1500);
check("طلب كود بـ 3000 → بيفضل 3000", effectiveMaxTokens(3000, true) === 3000);
check("شات عادي بـ 500 → بيفضل 500 (مش طلب كود)", effectiveMaxTokens(500, false) === 500);
check("شات عادي من غير تحديد → 4096", effectiveMaxTokens(undefined, false) === 4096);

console.log("\n=== موديلات NVIDIA: أساسي ثم بديل ===");
const chain = modelsForProvider("nvidia", NVIDIA_MODEL_CHAIN[0]);
check(`nvidia (${NVIDIA_MODEL_CHAIN[0]}) → موديلين بالترتيب`, chain.length === 2 && chain[0] === NVIDIA_MODEL_CHAIN[0] && chain[1] === NVIDIA_MODEL_CHAIN[1]);
const chain2 = modelsForProvider("nvidia", NVIDIA_MODEL_CHAIN[1]);
check("لو البيئة حددت البديل، الأساسي هو اللي بعده", chain2[0] === NVIDIA_MODEL_CHAIN[1] && chain2[1] === NVIDIA_MODEL_CHAIN[0]);
check("موديل مش في السلسلة → نفسه + الأساسي كبديل", modelsForProvider("nvidia", "nvidia/other-model")[1] === NVIDIA_MODEL_CHAIN[0]);
check("محرك تاني → موديل واحد بس", modelsForProvider("openrouter", "x").length === 1);

console.log("\n=== مفتاح NVIDIA من بيئة الخادم ===");
check("مفيش NVIDIA_API_KEY → null", envNvidiaChoice({}) === null);
const env = envNvidiaChoice({ NVIDIA_API_KEY: "  nvapi-test  " });
check("NVIDIA_API_KEY → محرك nvidia", env?.provider === "nvidia" && env?.apiKey === "nvapi-test");
check("الموديل الافتراضي = الأساسي", env?.model === NVIDIA_MODEL_CHAIN[0]);
check("NVIDIA_MODEL بيغيّر الموديل", envNvidiaChoice({ NVIDIA_API_KEY: "k", NVIDIA_MODEL: "nvidia/nemotron-3-ultra-550b-a55b" })?.model === "nvidia/nemotron-3-ultra-550b-a55b");
check("الـ baseUrl هو NVIDIA build", env?.baseUrl === "https://integrate.api.nvidia.com/v1");

console.log(`\nالنتيجة: ${pass} نجح، ${fail} فشل`);
if (fail > 0) process.exit(1);
