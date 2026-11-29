import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { extractJSON } from "@/lib/ai";
import { callLLM } from "@/lib/providers";
import { formatRolePlaybook } from "@/lib/role-playbooks";
import { COMPANY_NAME } from "@/lib/employees";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

type Emp = Awaited<ReturnType<typeof db.employee.findMany>>[number];

const DEPT_FIELD: Record<string, string> = {
  tech: "البرمجة والهندسة",
  design: "التصميم وتجربة المستخدم",
  marketing: "التسويق والمحتوى",
  finance: "المالية والمحاسبة",
  hr: "الموارد البشرية",
  management: "الإدارة والقيادة",
};

// تدريب مخصص لكل موظف حسب مجاله: أدائه هو، مهاراته هو، وتدريبه السابق هو
async function trainOne(emp: Emp): Promise<{ skill: string; summary: string } | null> {
  let skills: string[] = [];
  try { skills = JSON.parse(emp.skills || "[]"); } catch { /* تجاهل */ }
  const past = await db.training.findMany({
    where: { employeeId: emp.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { skill: true },
  });
  let evidence = "";
  try {
    const reviews = await db.agentLog.findMany({
      where: { level: "review", run: { employeeId: emp.id } },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { text: true },
    });
    const fails = await db.agentStep.findMany({
      where: { status: "failed", run: { employeeId: emp.id } },
      orderBy: { index: "desc" },
      take: 3,
      select: { title: true },
    });
    const lines = [
      ...reviews.map((r) => `- ملاحظة مراجعة: ${r.text.slice(0, 200)}`),
      ...fails.map((f) => `- خطوة فشلت: ${f.title.slice(0, 100)}`),
    ];
    if (lines.length) evidence = `\nشغله الفعلي الأخير (ركز على نقاط ضعفه هو):\n${lines.join("\n")}`;
  } catch { /* مفيش سجل بعد */ }

  const ref = formatRolePlaybook(emp.name, emp.role, 3000);
  const field = DEPT_FIELD[emp.dept] || emp.dept;
  const system = `أنت نور، مدربة في ${COMPANY_NAME}. بتدربي موظف واحد بس: ${emp.name}، وظيفته: ${emp.role}، مجاله: ${field}.
الشركة شغلها الأساسي البرمجة وصناعة ألعاب 2D و3D: لو دور الموظف تقني أو فيه إنتاج (برمجة، واجهات، موبايل، اختبار، DevOps، ذكاء اصطناعي، تصميم) فضّلي تمرين برمجي أو لعبة صغيرة (Phaser أو Three.js) مرتبط بتخصصه.\nالتدريب لازم يكون في مجال ${emp.role} تحديداً وبأدوات وممارسات شغله اليومي، مش مهارة عامة ولا تقنية لا تخص دوره.
مهاراته الحالية: ${skills.join("، ") || "—"}.
مهارات اتدرب عليها قبل كده (متكررهاش): ${past.map((p) => p.skill).join("، ") || "—"}.${evidence}${ref ? `\nمرجع مفتوح المصدر لدوره (اختاري منه مهارة جديدة لسه ماتدرّبش عليها وحوّليها لتمرين عملي):\n${ref}` : ""}
التمرين لازم يكون له معيار نجاح واضح وقابل للفحص (نتيجة أو ملف أو اختبار يثبت إنه اتعمل)، والملخص يذكر الموقف والإجراء وإمتى ينطبق الدرس.
ردك JSON بس بدون أي كلام زيادة:
{"skill":"اسم المهارة الجديدة","summary":"تمرين عملي قصير من شغل ${emp.role} (سطرين لثلاثة)"}`;

  let raw: string;
  try {
    raw = (await callLLM([{ role: "system", content: system }, { role: "user", content: `جهزي تدريب اليوم لـ ${emp.name}.` }])).text;
  } catch {
    return null;
  }
  const parsed = extractJSON<{ skill: string; summary: string }>(raw);
  if (!parsed || !parsed.skill?.trim()) return null;
  return { skill: parsed.skill.slice(0, 80), summary: (parsed.summary || "").slice(0, 500) };
}

// جلسة تدريب يومية — نور تدرب كل موظف في مجاله
export async function POST() {
  await ensureSeeded();
  const all = await db.employee.findMany({ orderBy: { createdAt: "asc" } });
  const employees = all.filter((e) => !/مدرب/.test(e.role));
  if (employees.length === 0) {
    return NextResponse.json({ error: "مفيش موظفين للتدريب" }, { status: 400 });
  }

  // الأقدم تدريباً الأول، عشان الكل ياخد دوره
  const last = await db.training.groupBy({ by: ["employeeId"], _max: { createdAt: true } });
  const lastMap = new Map(last.map((l) => [l.employeeId, l._max.createdAt?.getTime() ?? 0]));
  const picked = [...employees].sort((a, b) => (lastMap.get(a.id) ?? 0) - (lastMap.get(b.id) ?? 0)).slice(0, 4);

  const results = await Promise.all(picked.map(async (e) => ({ emp: e, t: await trainOne(e) })));

  const created: { employeeName: string; skill: string; summary: string }[] = [];
  for (const { emp, t } of results) {
    if (!t) continue;
    await db.training.create({ data: { employeeId: emp.id, skill: t.skill, summary: t.summary } });
    created.push({ employeeName: emp.name, skill: t.skill, summary: t.summary });
  }
  if (created.length === 0) {
    return NextResponse.json({ error: "نور مش قادرة تجهز الجلسة، جرب تاني" }, { status: 502 });
  }

  await db.activity.create({
    data: {
      icon: "graduation",
      text: `نور عقدت جلسة تدريب: ${created.map((c) => `${c.employeeName} (${c.skill})`).join("، ")}`,
    },
  });
  return NextResponse.json({ trainings: created });
}
