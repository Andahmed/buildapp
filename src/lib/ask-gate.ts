import { db } from "@/lib/db";

// طابور "اسألني": بيعمل عنصر موافقة في طابور الموافقات الموجود (Task بحالة awaiting_approval)
// ويستنى قرار الرئيس قبل تنفيذ الفعل الخطر. رفض أو انتهاء المهلة = ما يتنفذش.
// القرار بيتاخد من /api/approvals الموجود أصلاً.

export const GATE_TITLE_PREFIX = "[إذن قبل التنفيذ] ";

export type GateOutcome = "approved" | "rejected" | "timeout";

export async function askBeforeAction(opts: {
  employeeId: string;
  runId: string;
  summary: string;
  detail: string;
  timeoutMs?: number;
  pollMs?: number;
}): Promise<GateOutcome> {
  const timeoutMs = opts.timeoutMs ?? (Number(process.env.ASK_GATE_TIMEOUT_SEC) > 0 ? Number(process.env.ASK_GATE_TIMEOUT_SEC) * 1000 : 10 * 60 * 1000);
  const pollMs = opts.pollMs ?? 3000;
  const task = await db.task.create({
    data: {
      employeeId: opts.employeeId,
      title: `${GATE_TITLE_PREFIX}${opts.summary}`.slice(0, 200),
      status: "awaiting_approval",
      result: `المهمة ${opts.runId} واقفة لحد ما توافق أو ترفض.\n${opts.detail}`.slice(0, 2000),
    },
  });
  await db.activity.create({ data: { icon: "shield", text: `طلب إذن قبل التنفيذ: ${opts.summary}`.slice(0, 200) } }).catch(() => {});
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const t = await db.task.findUnique({ where: { id: task.id }, select: { status: true } });
    if (t?.status === "approved") return "approved";
    if (t?.status === "rejected") return "rejected";
    await new Promise((r) => setTimeout(r, pollMs));
  }
  // انتهت المهلة: اعتبرها مرفوضة بأمان
  await db.task.updateMany({ where: { id: task.id, status: "awaiting_approval" }, data: { status: "rejected", result: "انتهت المهلة بدون رد — اتلغى الفعل." } });
  return "timeout";
}
