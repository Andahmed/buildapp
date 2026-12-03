// سياسة بوابة "اسألني" — بتقرر إيه الأفعال اللي لازم تستنى موافقة الرئيس قبل التنفيذ.
// الفكرة مستوحاة من طابور "Ask me" في Munder Difflin (HarnessMD, MIT)؛ الكود مكتوب من الصفر.
// وحدة نقية للاختبار.

export interface GateDecision {
  needsApproval: boolean;
  category?: "deletion" | "overwrite" | "network_or_process" | "scope";
  reason?: string;
}

const DELETE_RE = /\b(os\.(remove|unlink|rmdir|removedirs)|shutil\.rmtree|rmtree|Path\([^)]*\)\.(unlink|rmdir)|\.unlink\(|rm\s+-[a-z]*r|DROP\s+TABLE|DELETE\s+FROM|TRUNCATE\s+TABLE)\b/i;
const PROCESS_RE = /\b(subprocess|os\.system|os\.popen|socket\.|requests\.(post|put|delete)|urllib\.request\.urlopen)\b/i;

export function decideGate(
  tool: string,
  args: Record<string, unknown>,
  ctx: { existingFileNames?: string[] } = {}
): GateDecision {
  if (tool === "python") {
    const code = String(args.code ?? "");
    if (DELETE_RE.test(code)) return { needsApproval: true, category: "deletion", reason: "الكود فيه حذف ملفات أو بيانات" };
    if (PROCESS_RE.test(code)) return { needsApproval: true, category: "network_or_process", reason: "الكود بيشغّل عمليات أو بيكتب على الشبكة" };
  }
  if (tool === "write_file") {
    const name = String(args.name ?? "").trim().toLowerCase();
    if (name && (ctx.existingFileNames ?? []).some((n) => n.toLowerCase() === name)) {
      return { needsApproval: true, category: "overwrite", reason: `هيكتب فوق ملف موجود «${args.name}»` };
    }
  }
  if (tool === "mcp_call_tool") {
    return { needsApproval: true, category: "scope", reason: "استدعاء أداة خارجية (MCP) خارج أدوات المهمة العادية" };
  }
  return { needsApproval: false };
}
