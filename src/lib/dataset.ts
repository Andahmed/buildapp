import { db } from "@/lib/db";
import { readSavedFile } from "@/lib/files";

/**
 * خط بيانات التدريب (الخطوة 1 لنموذجنا الخاص): كل مهمة موظف اتصحّحت بمصحّح آلي بتتسجل،
 * وبتتصدّر JSONL بصيغة تعليمات. الناجح لوحده، وأزواج (فشل ثم إصلاح) لوحدها.
 * استثناءات: اختبارات الامتحان الأعمى (مهمة تبدأ بـ [blind]) وأي نص فيه مفتاح أو سر.
 * التخزين في جدول AppMeta (مفتاح score:<runId>)، من غير تغيير في المخطط.
 */
export type ScoreRecord = { runId: string; score: number; lang: string; checks?: Record<string, boolean>; fixOf?: string; at: string };

const SECRET_RE = /(sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{12,}|ghp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|password|secret|token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{12,})/i;
const BLIND_RE = /^\s*\[blind\]/i;
const PASS_MIN = 100;

export async function recordScore(r: Omit<ScoreRecord, "at">) {
  const rec: ScoreRecord = { ...r, score: Math.max(0, Math.min(100, Math.round(r.score))), at: new Date().toISOString() };
  await db.appMeta.upsert({ where: { key: `score:${r.runId}` }, update: { value: JSON.stringify(rec) }, create: { key: `score:${r.runId}`, value: JSON.stringify(rec) } });
  return rec;
}

type Row = { split: "pass" | "failfix"; lang: string; instruction: string; output: string; score: number; fail_output?: string; fail_score?: number; employee: string; runId: string };

async function runCode(runId: string): Promise<{ name: string; text: string }[]> {
  const files = await db.workspaceFile.findMany({ where: { runId, kind: "output" }, orderBy: { createdAt: "asc" } });
  const out = new Map<string, { name: string; text: string }>();
  for (const f of files) {
    if (!/\.(py|sh|ts|tsx|js|go|java|cs|rs|swift|gd|html|css|md)$/i.test(f.name)) continue;
    const buf = await readSavedFile(f.diskName).catch(() => null);
    if (buf && buf.length < 60_000) out.set(f.name, { name: f.name, text: buf.toString("utf-8") });
  }
  return [...out.values()];
}

export async function buildRows() {
  const metas = await db.appMeta.findMany({ where: { key: { startsWith: "score:" } } });
  const recs = metas.map((m) => { try { return JSON.parse(m.value) as ScoreRecord; } catch { return null; } }).filter((x): x is ScoreRecord => !!x);
  const rows: Row[] = [];
  const skipped = { blind: 0, secret: 0, nocode: 0, missing: 0 };
  const byId = new Map(recs.map((r) => [r.runId, r]));
  for (const rec of recs) {
    const run = await db.agentRun.findUnique({ where: { id: rec.runId }, include: { employee: { select: { name: true } } } });
    if (!run) { skipped.missing++; continue; }
    if (BLIND_RE.test(run.mission)) { skipped.blind++; continue; }
    const code = await runCode(run.id);
    if (!code.length) { skipped.nocode++; continue; }
    const output = code.map((c) => `// ${c.name}\n${c.text}`).join("\n\n");
    if (SECRET_RE.test(output) || SECRET_RE.test(run.mission)) { skipped.secret++; continue; }
    const instruction = run.mission.replace(/^\[بدون-منهج\]\s*/, "");
    if (rec.score >= PASS_MIN) {
      rows.push({ split: "pass", lang: rec.lang, instruction, output, score: rec.score, employee: run.employee.name, runId: run.id });
    } else if (rec.fixOf && byId.get(rec.fixOf)) {
      // سجل ناجح هو إصلاح لسجل فاشل: زوج فشل ثم إصلاح
      continue;
    }
    if (rec.score >= PASS_MIN && rec.fixOf) {
      const bad = byId.get(rec.fixOf);
      if (bad && bad.score < PASS_MIN) {
        const badCode = await runCode(bad.runId);
        const failOut = badCode.map((c) => `// ${c.name}\n${c.text}`).join("\n\n");
        if (failOut && !SECRET_RE.test(failOut)) rows.push({ split: "failfix", lang: rec.lang, instruction, output, score: rec.score, fail_output: failOut, fail_score: bad.score, employee: run.employee.name, runId: run.id });
      }
    }
  }
  return { rows, skipped, total: recs.length };
}

/** تنسيق JSONL: {"instruction","input","output"} (متوافق مع Alpaca/Unsloth). */
export function toJsonl(rows: Row[], split: "pass" | "failfix") {
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const r of rows.filter((x) => x.split === split)) {
    const key = r.lang + "|" + r.instruction.trim() + "|" + r.output.replace(/\s+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    const input = split === "failfix" ? `الكود التالي فشل في الفحص (${r.fail_score}%). صلّحه:\n${r.fail_output}` : "";
    lines.push(JSON.stringify({ instruction: r.instruction, input, output: r.output, lang: r.lang, score: r.score }));
  }
  return lines.join("\n") + (lines.length ? "\n" : "");
}

export function qualityReport(res: Awaited<ReturnType<typeof buildRows>>) {
  const perLang: Record<string, { pass: number; failfix: number }> = {};
  const seen = new Set<string>(); let dupes = 0;
  for (const r of res.rows) {
    perLang[r.lang] ??= { pass: 0, failfix: 0 };
    const k = r.split + r.lang + r.instruction.trim() + r.output.replace(/\s+/g, " ").trim();
    if (seen.has(k)) { dupes++; continue; }
    seen.add(k); perLang[r.lang][r.split]++;
  }
  return { scored_runs: res.total, kept_rows: res.rows.length - dupes, duplicates_removed: dupes, skipped: res.skipped, per_language: perLang, note: "صفوف الامتحان الأعمى والأسرار مستبعدة. العينة الصغيرة (أقل من مئات الأمثلة) مش كفاية لتدريب مفيد لوحدها." };
}
