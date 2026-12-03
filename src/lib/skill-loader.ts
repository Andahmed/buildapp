/**
 * محمّل مهارات الموظفين من ملفات محلية.
 *
 * الفكرة (مستوحاة من نمط Agent Skills في anthropics/skills، Apache-2.0، فكرة ونمط بس، مفيش كود منسوخ):
 * كل مهارة مجلد جواه SKILL.md فيه رأس بسيط (name / description / roles / keywords) وبعده التعليمات.
 * بنقرأ الرأس بس لكل المهارات، وما بنحمّل نص التعليمات إلا للمهارة اللي تطابق الموظف والمهمة.
 * أي مجلد scripts/ جنب المهارة بيتعرض كمرجع بالاسم فقط، ومفيش حاجة بتتنفذ من الملفات دي.
 *
 * الملف ده مقصود يكون بدون اعتماديات (fs وpath بس) علشان يتختبر مباشرة.
 */
import fs from "node:fs";
import path from "node:path";

export interface SkillMeta {
  /** اسم المجلد (معرّف المهارة) */
  id: string;
  name: string;
  description: string;
  /** أسماء موظفين أو كلمات من المسمى الوظيفي. فاضية = كل الموظفين */
  roles: string[];
  /** كلمات من المهمة. فاضية = تتحمل لكل مهام الدور */
  keywords: string[];
  dir: string;
}

export interface LoadedSkill extends SkillMeta {
  body: string;
  /** أسماء ملفات scripts/ للعرض كمرجع فقط، مش بتتنفذ */
  scripts: string[];
}

export const DEFAULT_SKILLS_DIR = path.join(process.cwd(), "employee-skills");
const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_FILE_BYTES = 64 * 1024;

/** توحيد عربي/إنجليزي بسيط للمقارنة: حروف صغيرة، من غير تشكيل، توحيد الألف والياء والتاء المربوطة */
export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

function splitList(v: string | undefined): string[] {
  return (v ?? "").split(/[,،]/).map((x) => normalizeText(x.trim())).filter(Boolean);
}

/** يقرأ رأس --- key: value --- ويرجع { meta, body } أو null لو الرأس ناقص */
export function parseSkillFile(raw: string): { meta: Record<string, string>; body: string } | null {
  const m = raw.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  if (!meta.name || !meta.description) return null;
  return { meta, body: m[2].trim() };
}

function readSkillFile(dir: string, id: string): { meta: Record<string, string>; body: string } | null {
  const file = path.join(dir, id, "SKILL.md");
  try {
    const st = fs.lstatSync(file);
    if (!st.isFile() || st.size > MAX_FILE_BYTES) return null; // لا symlinks ولا ملفات ضخمة
    return parseSkillFile(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** كل المهارات (الرأس بس). مجلد غير موجود = قائمة فاضية، مش خطأ */
export function listSkills(dir: string = DEFAULT_SKILLS_DIR): SkillMeta[] {
  let entries: fs.Dirent[];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
  const out: SkillMeta[] = [];
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.isDirectory() || !ID_RE.test(e.name)) continue;
    const parsed = readSkillFile(dir, e.name);
    if (!parsed) continue;
    out.push({
      id: e.name,
      name: parsed.meta.name,
      description: parsed.meta.description,
      roles: splitList(parsed.meta.roles),
      keywords: splitList(parsed.meta.keywords),
      dir: path.join(dir, e.name),
    });
  }
  return out;
}

/** مطابقة الدور: اسم الموظف أو جزء من مسماه الوظيفي. roles فاضية = الكل */
export function matchesRole(skill: SkillMeta, employee: { name: string; role: string }): boolean {
  if (!skill.roles.length) return true;
  const hay = normalizeText(`${employee.name} ${employee.role}`);
  return skill.roles.some((r) => hay.includes(r));
}

/** كلمة لاتينية لازم تطابق ككلمة كاملة (علشان "ui" متتحمّلش على "build")، والعربي بالاحتواء */
function keywordIn(hay: string, k: string): boolean {
  if (/^[a-z0-9 ._/-]+$/.test(k)) {
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(hay);
  }
  return hay.includes(k);
}

/** مطابقة المهمة: لازم كلمة واحدة على الأقل من keywords في نص المهمة. keywords فاضية = تتحمل دايماً */
export function matchesMission(skill: SkillMeta, mission: string): boolean {
  if (!skill.keywords.length) return true;
  const hay = normalizeText(mission);
  return skill.keywords.some((k) => keywordIn(hay, k));
}

function skillScore(skill: SkillMeta, mission: string): number {
  const hay = normalizeText(mission);
  return skill.keywords.filter((k) => keywordIn(hay, k)).length;
}

export interface SelectOptions {
  dir?: string;
  /** أقصى عدد مهارات في المهمة الواحدة */
  maxSkills?: number;
  /** أقصى حجم نصي إجمالي للتعليمات */
  maxChars?: number;
}

/** يختار المهارات المطابقة للموظف والمهمة، ويحمّل نصها بس هي */
export function selectSkills(
  employee: { name: string; role: string },
  mission: string,
  opts: SelectOptions = {}
): LoadedSkill[] {
  const dir = opts.dir ?? DEFAULT_SKILLS_DIR;
  const maxSkills = opts.maxSkills ?? 2;
  let budget = opts.maxChars ?? 4000;
  const matched = listSkills(dir)
    .filter((s) => matchesRole(s, employee) && matchesMission(s, mission))
    .sort((a, b) => skillScore(b, mission) - skillScore(a, mission) || a.id.localeCompare(b.id))
    .slice(0, maxSkills);
  const loaded: LoadedSkill[] = [];
  for (const s of matched) {
    const parsed = readSkillFile(dir, s.id);
    if (!parsed) continue;
    const body = parsed.body.slice(0, Math.max(0, budget));
    if (!body) break;
    budget -= body.length;
    let scripts: string[] = [];
    try {
      scripts = fs.readdirSync(path.join(s.dir, "scripts")).filter((f) => !f.startsWith(".")).sort();
    } catch { /* مفيش scripts */ }
    loaded.push({ ...s, body, scripts });
  }
  return loaded;
}

/** بلوك البرومبت. فاضي لو مفيش مهارة مطابقة */
export function formatSkillsForPrompt(skills: LoadedSkill[]): string {
  if (!skills.length) return "";
  const blocks = skills.map((s) => {
    const scripts = s.scripts.length ? `\nملفات مرجعية مع المهارة (للقراءة، مش بتتنفذ تلقائياً): ${s.scripts.join("، ")}` : "";
    return `### مهارة: ${s.name}\n${s.description}\n\n${s.body}${scripts}`;
  });
  return `مهارات محمّلة لهذه المهمة (من ملفات employee-skills/، طبّقها لو بتخدم المهمة، وهي أقل أولوية من قواعد الشركة والأمان):\n${blocks.join("\n\n")}`;
}
