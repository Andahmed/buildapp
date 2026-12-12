// ============ حماية الردود: "200 ومفيش حاجة" مش نجاح ============
// اتقاس فعلياً على NVIDIA build (ديسمبر 2026): موديلات التفكير بتحرق ميزانية الرد كلها في
// reasoning مخفي وبترجع 200 بجسم فاضي مع finish_reason = "length". من غير الفحص ده المحرك
// بيحسب الرد نجاح ويسلّم ملف فاضي أو ملف متقطع. الفحص هنا بيحوّل الحالتين لفشل بيتعاد تلقائياً.
//
// الملف ده مفيهوش أي imports عشان يفضل قابل للاختبار لوحده: bun run scripts/test-model-guard.ts

/** أقل ميزانية رد لطلبات الكود — أقل من كده موديلات التفكير بتخلص التوكنات قبل ما تكتب حرف */
export const CODE_TASK_MIN_TOKENS = 1500;

export const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";

/** الأساسي ثم البديل — الاتنين على نفس المفتاح ونفس الـ endpoint */
export const NVIDIA_MODEL_CHAIN: readonly string[] = [
  "nvidia/nemotron-3.5-bolt-e4b",
  "nvidia/nemotron-3-ultra-550b-a55b",
];

/** خطأ محرك يستاهل إعادة محاولة (نفس معاملة 429/500) بدل ما يتحسب نجاح */
export class RetryableProviderError extends Error {
  retryable = true;
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "RetryableProviderError";
    this.status = status;
  }
}

/** ميزانية الرد الفعلية: طلبات الكود ليها أرضية 1500 توكن */
export function effectiveMaxTokens(requested?: number, codeTask?: boolean): number {
  if (codeTask) return Math.max(requested ?? 0, CODE_TASK_MIN_TOKENS);
  return requested ?? 4096;
}

/** ترتيب الموديلات لمحرك واحد: NVIDIA ليها أساسي + بديل، والباقي موديل واحد */
export function modelsForProvider(provider: string, model: string): string[] {
  if (provider !== "nvidia") return [model];
  const chain = NVIDIA_MODEL_CHAIN.filter((m) => m !== model);
  return [model, ...chain];
}

interface CompletionLike {
  choices?: {
    message?: { content?: string | null };
    finish_reason?: string | null;
  }[];
}

/**
 * بيرجع نص الرد لو صالح، ويرمي RetryableProviderError لو:
 * - الرد فاضي (200 بجسم فاضي)
 * - الرد اتقطع عند حد التوكنات (finish_reason = "length")
 */
export function assertUsableCompletion(json: unknown, provider: string): string {
  const first = (json as CompletionLike | null)?.choices?.[0];
  const text = first?.message?.content ?? "";
  const finish = first?.finish_reason ?? null;
  if (!text.trim()) {
    throw new RetryableProviderError(
      `${provider} رد 200 بجسم فاضي (finish_reason=${finish ?? "?"}) — فشل، بنعيد على موديل أو محرك تاني`
    );
  }
  if (finish === "length") {
    throw new RetryableProviderError(
      `${provider} الرد اتقطع عند حد التوكنات (finish_reason=length) — فشل، بنعيد بميزانية أكبر أو على موديل تاني`
    );
  }
  return text;
}

/** نفس الفحص للـ streaming: بنجمع finish_reason من الـ chunks ونقرر في الآخر */
export function assertUsableStream(emitted: boolean, finishReason: string | null, provider: string): void {
  if (!emitted) {
    throw new RetryableProviderError(
      `${provider} الرد الفوري كان فاضي (finish_reason=${finishReason ?? "?"}) — فشل، بنعيد على محرك تاني`
    );
  }
  if (finishReason === "length") {
    throw new RetryableProviderError(
      `${provider} الرد الفوري اتقطع عند حد التوكنات (finish_reason=length) — فشل`
    );
  }
}

/**
 * مفتاح NVIDIA من بيئة الخادم (Railway Variables) كأول محرك في السلسلة.
 * لو المفتاح متسجل من واجهة المفاتيح في قاعدة البيانات، اللي في القاعدة هو اللي بيلعب.
 */
export function envNvidiaChoice(env: Record<string, string | undefined>): {
  provider: string;
  model: string;
  apiKey: string;
  baseUrl: string;
  id: null;
  label: string;
} | null {
  const apiKey = env.NVIDIA_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    provider: "nvidia",
    model: env.NVIDIA_MODEL?.trim() || NVIDIA_MODEL_CHAIN[0],
    apiKey,
    baseUrl: NVIDIA_BASE_URL,
    id: null,
    label: "NVIDIA build (من بيئة الخادم)",
  };
}
