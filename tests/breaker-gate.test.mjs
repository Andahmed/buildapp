// تشغيل: npx tsx --test tests/breaker-gate.test.mjs   (من غير DB ولا شبكة)
import test from "node:test";
import assert from "node:assert/strict";
import { CircuitBreaker, limitsFromEnv, DEFAULT_BREAKER_LIMITS } from "../src/lib/circuit-breaker.ts";
import { decideGate } from "../src/lib/ask-gate-policy.ts";

test("breaker: يوقف لوب نفس الأداة بنفس المدخلات (ترتيب المفاتيح مش فارق)", () => {
  const b = new CircuitBreaker({ ...DEFAULT_BREAKER_LIMITS, maxRepeatSameCall: 3 });
  assert.equal(b.recordToolCall("web_search", { q: "a", n: 1 }), null);
  assert.equal(b.recordToolCall("web_search", { n: 1, q: "a" }), null);
  assert.equal(b.recordToolCall("web_search", { q: "a", n: 1 }), null);
  assert.equal(b.recordToolCall("web_search", { q: "a", n: 1 })?.reason, "loop");
  assert.equal(b.trip?.reason, "loop");
});

test("breaker: مدخلات مختلفة مش لوب", () => {
  const b = new CircuitBreaker();
  for (let i = 0; i < 10; i++) assert.equal(b.recordToolCall("web_search", { q: "x" + i }), null);
});

test("breaker: فشل ورا بعض يفعّل، والنجاح يصفّر العداد", () => {
  const b = new CircuitBreaker({ ...DEFAULT_BREAKER_LIMITS, maxConsecutiveFailures: 3 });
  b.recordFailure(); b.recordFailure(); b.recordSuccess();
  assert.equal(b.recordFailure(), null);
  assert.equal(b.recordFailure(), null);
  assert.equal(b.recordFailure()?.reason, "failures");
});

test("breaker: حد استدعاءات النموذج والأدوات", () => {
  const b = new CircuitBreaker({ ...DEFAULT_BREAKER_LIMITS, maxLlmCalls: 2, maxToolCalls: 2 });
  assert.equal(b.recordLlmCall(), null); assert.equal(b.recordLlmCall(), null);
  assert.equal(b.recordLlmCall()?.reason, "llm_budget");
  const c = new CircuitBreaker({ ...DEFAULT_BREAKER_LIMITS, maxToolCalls: 2 });
  c.recordToolCall("a", 1); c.recordToolCall("b", 1);
  assert.equal(c.recordToolCall("c", 1)?.reason, "tool_budget");
});

test("breaker: أول سبب بيفضل ثابت", () => {
  const b = new CircuitBreaker({ ...DEFAULT_BREAKER_LIMITS, maxLlmCalls: 1, maxConsecutiveFailures: 1 });
  b.recordLlmCall(); b.recordLlmCall(); b.recordFailure();
  assert.equal(b.trip?.reason, "llm_budget");
});

test("limitsFromEnv: قيم صالحة وإلا الافتراضي", () => {
  const l = limitsFromEnv({ BREAKER_MAX_LLM_CALLS: "7", BREAKER_MAX_REPEAT: "abc", BREAKER_MAX_FAILURES: "-2" });
  assert.equal(l.maxLlmCalls, 7);
  assert.equal(l.maxRepeatSameCall, DEFAULT_BREAKER_LIMITS.maxRepeatSameCall);
  assert.equal(l.maxConsecutiveFailures, DEFAULT_BREAKER_LIMITS.maxConsecutiveFailures);
});

test("gate: حذف في python محتاج إذن", () => {
  assert.equal(decideGate("python", { code: "import shutil\nshutil.rmtree('/x')" }).category, "deletion");
  assert.equal(decideGate("python", { code: "import os; os.remove('a')" }).needsApproval, true);
});

test("gate: كود حسابي عادي من غير إذن", () => {
  assert.equal(decideGate("python", { code: "print(sum(range(10)))" }).needsApproval, false);
  assert.equal(decideGate("web_search", { query: "delete" }).needsApproval, false);
});

test("gate: الكتابة فوق ملف موجود محتاجة إذن، ملف جديد لأ", () => {
  assert.equal(decideGate("write_file", { name: "Report.md" }, { existingFileNames: ["report.md"] }).category, "overwrite");
  assert.equal(decideGate("write_file", { name: "new.md" }, { existingFileNames: ["report.md"] }).needsApproval, false);
});

test("gate: MCP محتاج إذن", () => {
  assert.equal(decideGate("mcp_call_tool", {}).category, "scope");
});
