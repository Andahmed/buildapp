// قاطع الدائرة — يوقف الوكيل لو دخل في لوب أو عاصفة أخطاء أو استهلاك زايد.
// الفكرة مستوحاة من Munder Difflin (HarnessMD, MIT) واتكتبت من الصفر هنا؛ مفيش كود منسوخ.
// وحدة نقية (من غير DB أو شبكة) علشان تتختبر لوحدها.

export interface BreakerLimits {
  /** أقصى تكرار لنفس الأداة بنفس المدخلات (لوب) */
  maxRepeatSameCall: number;
  /** أقصى فشل ورا بعض (أداة أو محرك) */
  maxConsecutiveFailures: number;
  /** أقصى عدد استدعاءات للنموذج في المهمة الواحدة (حد استهلاك، بنحسب استدعاءات لأن المحركات مجانية) */
  maxLlmCalls: number;
  /** أقصى عدد استدعاءات أدوات في المهمة الواحدة */
  maxToolCalls: number;
}

export const DEFAULT_BREAKER_LIMITS: BreakerLimits = {
  maxRepeatSameCall: 3,
  maxConsecutiveFailures: 4,
  maxLlmCalls: 40,
  maxToolCalls: 30,
};

export type BreakerTrip = { reason: "loop" | "failures" | "llm_budget" | "tool_budget"; message: string };

export function limitsFromEnv(env: Record<string, string | undefined> = process.env): BreakerLimits {
  const n = (v: string | undefined, d: number) => {
    const x = Number(v);
    return Number.isFinite(x) && x > 0 ? Math.floor(x) : d;
  };
  return {
    maxRepeatSameCall: n(env.BREAKER_MAX_REPEAT, DEFAULT_BREAKER_LIMITS.maxRepeatSameCall),
    maxConsecutiveFailures: n(env.BREAKER_MAX_FAILURES, DEFAULT_BREAKER_LIMITS.maxConsecutiveFailures),
    maxLlmCalls: n(env.BREAKER_MAX_LLM_CALLS, DEFAULT_BREAKER_LIMITS.maxLlmCalls),
    maxToolCalls: n(env.BREAKER_MAX_TOOL_CALLS, DEFAULT_BREAKER_LIMITS.maxToolCalls),
  };
}

function stableStringify(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`).join(",")}}`;
}

export class CircuitBreaker {
  private calls = new Map<string, number>();
  private failures = 0;
  private llmCalls = 0;
  private toolCalls = 0;
  private tripped: BreakerTrip | null = null;

  constructor(private limits: BreakerLimits = DEFAULT_BREAKER_LIMITS) {}

  get trip(): BreakerTrip | null {
    return this.tripped;
  }

  get stats() {
    return { llmCalls: this.llmCalls, toolCalls: this.toolCalls, failures: this.failures };
  }

  private fire(t: BreakerTrip): BreakerTrip {
    if (!this.tripped) this.tripped = t;
    return this.tripped;
  }

  /** سجّل استدعاء نموذج. بيرجّع trip لو الحد اتعدى. */
  recordLlmCall(): BreakerTrip | null {
    this.llmCalls++;
    if (this.llmCalls > this.limits.maxLlmCalls) {
      return this.fire({ reason: "llm_budget", message: `وصلنا حد استدعاءات النموذج (${this.limits.maxLlmCalls}) في المهمة دي — اتوقفت علشان ما نستهلكش زيادة.` });
    }
    return this.tripped;
  }

  /** سجّل استدعاء أداة قبل تنفيذه (الاسم + المدخلات). */
  recordToolCall(tool: string, args: unknown): BreakerTrip | null {
    this.toolCalls++;
    if (this.toolCalls > this.limits.maxToolCalls) {
      return this.fire({ reason: "tool_budget", message: `وصلنا حد استدعاءات الأدوات (${this.limits.maxToolCalls}) في المهمة دي.` });
    }
    const key = `${tool}:${stableStringify(args)}`;
    const n = (this.calls.get(key) ?? 0) + 1;
    this.calls.set(key, n);
    if (n > this.limits.maxRepeatSameCall) {
      return this.fire({ reason: "loop", message: `الوكيل كرر نفس الأداة (${tool}) بنفس المدخلات ${n} مرات — لوب، اتوقف.` });
    }
    return this.tripped;
  }

  recordSuccess(): void {
    this.failures = 0;
  }

  recordFailure(): BreakerTrip | null {
    this.failures++;
    if (this.failures >= this.limits.maxConsecutiveFailures) {
      return this.fire({ reason: "failures", message: `${this.failures} فشل ورا بعض — اتوقفت بدل ما نكمل نضرب في الفاضي.` });
    }
    return this.tripped;
  }
}
