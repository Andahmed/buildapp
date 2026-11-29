import { db } from "@/lib/db";
import { callLLM } from "@/lib/providers";
import { extractJSON } from "@/lib/ai";
import { startAgentRun } from "@/lib/agent";

/**
 * فريق كامل: اجتماع بداية يوزّع الأدوار، وبعدين خط إنتاج: تخطيط، تنفيذ، اختبار، مراجعة.
 * كل مرحلة مهمة وكيل عادية؛ ملفات المرحلة اللي قبلها بتتنسخ كمدخلات للمرحلة اللي بعدها.
 */
export type TeamRole = { employeeId: string; name: string; role: "planner" | "dev" | "qa" | "reviewer"; deliverable: string };
export type TeamState = {
  id: string; mission: string; status: "meeting" | "running" | "done" | "failed";
  meetingId?: string; roles: TeamRole[]; stages: { role: string; name: string; runId?: string; status: string; result?: string }[]; note?: string;
};
export const TEAMS = new Map<string, TeamState>();

const ROLE_AR: Record<TeamRole["role"], string> = { planner: "المخطط (يكتب المواصفات ومعايير القبول)", dev: "المطوّر (يبني الناتج ويشغّله بـscreenshot)", qa: "المختبر (يفحص الناتج بمعايير القبول ويكتب حزمة دليل)", reviewer: "المراجع (قرار قبول أو رفض بدليل)" };
const ORDER: TeamRole["role"][] = ["planner", "dev", "qa", "reviewer"];

async function waitRun(runId: string, maxMs = 12 * 60_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const r = await db.agentRun.findUnique({ where: { id: runId } });
    if (r && (r.status === "done" || r.status === "failed" || r.status === "error")) return r;
    await new Promise((res) => setTimeout(res, 4000));
  }
  return db.agentRun.findUnique({ where: { id: runId } });
}

export async function startTeam(mission: string, memberIds: string[]): Promise<string> {
  const emps = await db.employee.findMany({ where: { id: { in: memberIds } } });
  const id = `team-${Date.now().toString(36)}`;
  const st: TeamState = { id, mission, status: "meeting", roles: [], stages: [] };
  TEAMS.set(id, st);
  void (async () => {
    try {
      const roster = emps.map((e) => `${e.name} (${e.role})`).join("، ");
      const res = await callLLM([
        { role: "system", content: "أنت منسّق اجتماع بداية لفريق. ردك JSON بس." },
        { role: "user", content: `المهمة: ${mission}\nالفريق: ${roster}\nوزّع 4 أدوار على 4 موظفين مختلفين من الفريق (لو الفريق أقل، موظف ممكن ياخد دورين): planner, dev, qa, reviewer. لكل دور: ناتج محدد. JSON: {"roles":[{"name":"اسم الموظف بالظبط","role":"planner|dev|qa|reviewer","deliverable":"..."}],"summary":"قرارات الاجتماع في سطرين"}` },
      ], { maxTokens: 900, temperature: 0.2, preferFree: true });
      const parsed = extractJSON<{ roles?: { name?: string; role?: string; deliverable?: string }[]; summary?: string }>(res.text);
      const byName = new Map(emps.map((e) => [e.name, e]));
      const roles: TeamRole[] = [];
      for (const r of ORDER) {
        const p = parsed?.roles?.find((x) => x.role === r && x.name && byName.has(x.name));
        const e = p ? byName.get(p.name!)! : emps[ORDER.indexOf(r) % emps.length];
        roles.push({ employeeId: e.id, name: e.name, role: r, deliverable: p?.deliverable || ROLE_AR[r] });
      }
      st.roles = roles;
      const meeting = await db.meeting.create({
        data: { topic: `بداية مهمة: ${mission.slice(0, 80)}`, participantIds: JSON.stringify(emps.map((e) => e.id).slice(0, 5)), status: "ended", summary: `${parsed?.summary ?? "تقسيم أدوار افتراضي (الاجتماع ما رجعش JSON)"}\n` + roles.map((r) => `- ${r.name}: ${ROLE_AR[r.role]} ← ${r.deliverable}`).join("\n") },
      });
      st.meetingId = meeting.id;
      st.status = "running";
      let prevRunId: string | undefined; let prevText = "";
      for (const r of roles) {
        const stage = { role: r.role, name: r.name, status: "running" } as TeamState["stages"][number];
        st.stages.push(stage);
        const split = roles.map((x) => `${x.name}=${x.role}`).join("، ");
        const m = `[فريق | دورك: ${ROLE_AR[r.role]} | تقسيم الاجتماع: ${split}] المهمة الأصلية: ${mission}\nالمطلوب منك: ${r.deliverable}\n${prevText ? `ناتج المرحلة السابقة: ${prevText.slice(0, 700)}\n` : ""}ممنوع التفويض: خلّي delegations فاضية، وشتغل بنفسك على دورك بس. لازم تسلّم دليل (اسم ملف أو نتيجة screenshot) وما تقولش خلصت من غير دليل.`;
        const runId = await startAgentRun(r.employeeId, m);
        stage.runId = runId;
        if (prevRunId) {
          const files = await db.workspaceFile.findMany({ where: { runId: prevRunId, kind: "output" } });
          const seen = new Set<string>();
          for (const f of [...files].reverse()) {
            if (seen.has(f.name) || /screenshot\.png$/i.test(f.name)) continue;
            seen.add(f.name);
            await db.workspaceFile.create({ data: { runId, name: f.name, mime: f.mime, size: f.size, diskName: f.diskName, kind: "input" } });
          }
        }
        const done = await waitRun(runId);
        stage.status = done?.status ?? "unknown";
        stage.result = (done?.result ?? "").slice(0, 1500);
        prevRunId = runId; prevText = `${r.name} (${r.role}): ${stage.result}`;
        // لو المطوّر ناتجه فيه ملفات output، المرحلة اللي بعده بتشوفها كمدخلات
        if (r.role === "dev") { /* ملفات dev بتتنسخ في الدورة اللي بعدها */ }
      }
      st.status = "done";
    } catch (e) {
      st.status = "failed"; st.note = e instanceof Error ? e.message : String(e);
    }
  })();
  return id;
}
