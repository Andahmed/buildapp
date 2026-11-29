import { db } from "@/lib/db";
import { callLLM } from "@/lib/providers";

/**
 * مراجعة الشغل: ليلى (مديرة الموارد البشرية) تتابع الالتزام والجدية، ونور (مدربة الفريق) تراجع الجودة وتدرّب.
 * بتشتغل دايماً بفحوص حتمية (ملفات، أخطاء، خطوات فاشلة)، ولو محرك مجاني متاح بتضيف تعليق قصير.
 * أي فشل هنا ما بيوقفش المهمة.
 */
async function note(runId: string, who: string, text: string) {
  await db.agentLog.create({ data: { runId, level: "review", text: `${who}: ${text}`.slice(0, 700) } });
}

export async function reviewRun(runId: string): Promise<void> {
  try {
    const run = await db.agentRun.findUnique({
      where: { id: runId },
      include: { employee: true, steps: true, logs: true },
    });
    if (!run) return;
    const files = await db.workspaceFile.findMany({ where: { runId } });
    const failed = run.steps.filter((s) => s.status === "failed").length;
    const errors = run.logs.filter((l) => l.level === "error").length;
    const facts = `الموظف: ${run.employee.name} (${run.employee.role}) — المهمة: ${run.mission.slice(0, 160)} — الخطوات: ${run.steps.length} (فشل ${failed}) — أخطاء: ${errors} — ملفات: ${files.map((f) => f.name).join("، ") || "مفيش"}`;

    const people = await db.employee.findMany({ select: { name: true, role: true } });
    const layla = people.find((e) => e.name.includes("ليلى") || /layla/i.test(e.name));
    const nour = people.find((e) => e.name.includes("نور") || /nour/i.test(e.name));

    const hrBase =
      files.length > 0 && failed === 0
        ? `استلمت شغل ${run.employee.name}: التسليم فيه ${files.length} ملف حقيقي وكل الخطوات اتنفذت. التزام ممتاز.`
        : files.length > 0
          ? `استلمت شغل ${run.employee.name}: فيه ملف تسليم بس ${failed} خطوة فشلت في الطريق. هتابع معاه.`
          : `تنبيه: ${run.employee.name} سلّم من غير ملف حقيقي. المهمة محتاجة إعادة.`;
    const trainerBase =
      errors === 0
        ? `الأداء نضيف. نصيحة تدريب: قسّم الطلب لخطوات صغيرة وسمّي الملف صراحة.`
        : `لقيت ${errors} خطأ في السجل. تدريب: ابدأ بأداة write_file بملف صغير يشتغل، وبعدين حسّن عليه.`;

    let hrText = hrBase;
    let trainerText = trainerBase;
    try {
      const res = await callLLM(
        [
          {
            role: "system",
            content:
              'رد JSON بس: {"hr":"جملة واحدة من ليلى مديرة الموارد البشرية عن الالتزام والجدية","trainer":"جملة واحدة من نور مدربة الفريق بنصيحة تحسين"} بالعربي المصري، بدون أي مبالغة، وبناء على الحقائق بس.',
          },
          { role: "user", content: facts },
        ],
        { maxTokens: 300, temperature: 0.3, preferFree: true }
      );
      const m = res.text.match(/\{[\s\S]*\}/);
      if (m) {
        const j = JSON.parse(m[0]) as { hr?: string; trainer?: string };
        if (j.hr?.trim()) hrText = `${hrBase} ${j.hr.trim()}`;
        if (j.trainer?.trim()) trainerText = `${trainerBase} ${j.trainer.trim()}`;
      }
    } catch {
      // الفحوص الحتمية كفاية
    }

    await note(runId, `${layla?.name ?? "ليلى"} (موارد بشرية)`, hrText);
    await note(runId, `${nour?.name ?? "نور"} (مدربة الفريق)`, trainerText);
    // درس نور بيتحفظ في ذاكرة الموظف (آخر 4 دروس) — الشغل الجاي بيشوفه في السياق
    try {
      const lesson = trainerText.replace(/\s+/g, " ").trim().slice(0, 400);
      await db.employeeMemory.create({
        data: { employeeId: run.employeeId, kind: "درس من نور", content: `من مراجعة «${run.mission.slice(0, 60)}»: ${lesson}` },
      });
      const old = await db.employeeMemory.findMany({
        where: { employeeId: run.employeeId, kind: "درس من نور" },
        orderBy: { createdAt: "desc" },
        skip: 4,
      });
      if (old.length) await db.employeeMemory.deleteMany({ where: { id: { in: old.map((m) => m.id) } } });
    } catch {
      // اختياري
    }
    await db.activity.create({
      data: { icon: "shield", text: `${layla?.name ?? "ليلى"} ونور راجعوا مهمة «${run.mission.slice(0, 40)}» — الملاحظات في سجل المهمة` },
    });
  } catch (e) {
    console.error("[review] فشلت المراجعة", e);
  }
}
