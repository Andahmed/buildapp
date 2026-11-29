import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getLearningSources } from "@/lib/role-playbooks";

export const dynamic = "force-dynamic";

// اللي اتعلمه كل موظف ومن فين: مراجع مفتوحة المصدر + تدريبات نور + دروس المراجعة
export async function GET() {
  await ensureSeeded();
  const employees = await db.employee.findMany({ orderBy: { createdAt: "asc" } });
  const out: Record<string, unknown>[] = [];
  for (const e of employees) {
    const sources = getLearningSources(e.name, e.role);
    const trainings = await db.training.findMany({ where: { employeeId: e.id }, orderBy: { createdAt: "desc" }, take: 3, select: { skill: true } });
    const lessons = await db.employeeMemory.count({ where: { employeeId: e.id, kind: "درس من نور" } }).catch(() => 0);
    out.push({ name: e.name, role: e.role, sources, trainings: trainings.map((t) => t.skill), lessons });
  }
  return NextResponse.json({ employees: out });
}
