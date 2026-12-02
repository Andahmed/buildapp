/**
 * GameSpec: the contract between the choice UI and the builder.
 *
 * {
 *   "kit": "0.1.0",
 *   "genre": "football",
 *   "template": "classic_duel",   // named play-style preset (data/templates.js)
 *   "mode": "vs_cpu",
 *   "control": "player",           // player | auto (simulation)
 *   "difficulty": "normal",
 *   "story": "street_cup",         // or "none"
 *   "homeTeamId": "alahly",        // built-in club presets (data/teams.js)
 *   "awayTeamId": "zamalek",
 *   "homeName": "فريق أحمد",        // optional free text (user content, filtered)
 *   "theme": "night_stadium",
 *   "accent": "#C8102E",
 *   "title": "كورة الحارة",
 *   "params": { "football.penalty": { "rounds": 7 } },   // optional
 *   "extras": [{ "slot": "on_goal", "request": "السرعة تزيد بعد كل هدف" }] // optional, Tier 1/2
 * }
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { TEMPLATES, templateFor } from "./data/templates.js";
import { STORIES, storyFor } from "./data/stories.js";
import { TEAMS, teamById } from "./data/teams.js";
import { findBadWord } from "./util/filter.js";

const here = dirname(fileURLToPath(import.meta.url));
export const KIT_MANIFEST = JSON.parse(readFileSync(join(here, "..", "kit.manifest.json"), "utf8"));
export const KIT_VERSION = KIT_MANIFEST.kit;

export const MODES = ["solo", "vs_cpu", "local_2p"];
export const CONTROLS = ["player", "auto"];
const ACCENT_RE = /^#[0-9a-fA-F]{6}$/;

export class SpecError extends Error {
  constructor(arabicMessage, field) {
    super(arabicMessage);
    this.name = "SpecError";
    this.field = field;
  }
}

/**
 * Validate a GameSpec against the kit manifest. Throws SpecError with an
 * Arabic, user-facing message. Returns a normalized copy (defaults filled).
 */
export function validateSpec(spec) {
  if (spec === null || typeof spec !== "object" || Array.isArray(spec)) {
    throw new SpecError("الطلب مش مفهوم. لازم يكون GameSpec.", "spec");
  }
  const out = { ...spec };

  if (out.kit !== KIT_VERSION) {
    throw new SpecError(`نسخة المكتبة مش متطابقة (المطلوب ${KIT_VERSION}).`, "kit");
  }
  const genres = KIT_MANIFEST.genres;
  if (!genres[out.genre]) {
    throw new SpecError("نوع اللعبة ده مش متاح لسه.", "genre");
  }
  if (!genres[out.genre].modes.includes(out.mode)) {
    throw new SpecError("طريقة اللعب دي مش متاحة للنوع ده.", "mode");
  }

  // Template: a named play-style preset; it can narrow the genre's modes.
  // When the caller doesn't pick one, take the genre default - or the first
  // template that supports the requested mode, so a bare {genre, mode} spec
  // from an older client still resolves.
  let templateId = out.template;
  if (templateId === undefined) {
    const g = TEMPLATES[out.genre];
    templateId = g.default;
    if (!g.list[templateId].modes.includes(out.mode)) {
      templateId = Object.keys(g.list).find((id) => g.list[id].modes.includes(out.mode)) || g.default;
    }
  }
  const template = templateFor(out.genre, templateId);
  if (!template) {
    throw new SpecError("قالب اللعبة ده مش متاح للنوع ده.", "template");
  }
  out.template = templateId;
  if (!template.modes.includes(out.mode)) {
    throw new SpecError("طريقة اللعب دي مش متاحة للقالب ده.", "mode");
  }

  // Control: play it yourself or watch a simulation (both sides AI).
  if (out.control === undefined) out.control = "player";
  if (!CONTROLS.includes(out.control)) {
    throw new SpecError("طريقة التحكم دي مش معروفة.", "control");
  }
  if (out.control === "auto" && !template.allowAuto) {
    throw new SpecError("القالب ده مفيهوش وضع المحاكاة.", "control");
  }

  // Story is REQUIRED (كل لعبة ليها قصة). The UI's "اختارلي" resolves to a
  // concrete story before the spec is sent; omitting the field falls back to
  // the genre default so older clients still compose.
  if (out.story === undefined) out.story = (STORIES[out.genre] || {}).default ?? null;
  if (out.story === null || out.story === "none" || !storyFor(out.genre, out.story)) {
    throw new SpecError("اختار قصة للعبتك.", "story");
  }

  // Teams: two different fictional built-in teams.
  if (out.homeTeamId === undefined) out.homeTeamId = TEAMS[0].id;
  if (out.awayTeamId === undefined) out.awayTeamId = TEAMS[1].id;
  if (!teamById(out.homeTeamId) || !teamById(out.awayTeamId)) {
    throw new SpecError("الفريق ده مش موجود في القايمة.", "team");
  }
  if (out.homeTeamId === out.awayTeamId) {
    throw new SpecError("لازم تختار فريقين مختلفين.", "awayTeamId");
  }

  // Free-text team name (user content): trimmed, capped, filtered.
  if (out.homeName !== undefined && out.homeName !== null) {
    if (typeof out.homeName !== "string") {
      throw new SpecError("اسم الفريق لازم يكون نص.", "homeName");
    }
    out.homeName = out.homeName.trim().slice(0, 24);
    if (!out.homeName) {
      delete out.homeName;
    } else if (findBadWord(out.homeName)) {
      throw new SpecError("الاسم ده مش مناسب. جرّب اسم تاني.", "homeName");
    }
  } else {
    delete out.homeName;
  }
  if (!KIT_MANIFEST.difficulties.includes(out.difficulty)) {
    throw new SpecError("مستوى الصعوبة ده مش معروف.", "difficulty");
  }
  if (!genres[out.genre].themes.includes(out.theme)) {
    throw new SpecError("الثيم ده مش متاح للنوع ده.", "theme");
  }
  if (out.accent !== undefined && !ACCENT_RE.test(out.accent)) {
    throw new SpecError("اللون المميز لازم يكون بصيغة #RRGGBB.", "accent");
  }
  out.accent = out.accent || KIT_MANIFEST.accents[0];

  if (typeof out.title !== "string" || out.title.trim().length === 0) {
    out.title = "لعبتي";
  }
  out.title = out.title.trim().slice(0, 40);
  if (findBadWord(out.title)) {
    throw new SpecError("الاسم ده مش مناسب. جرّب اسم تاني.", "title");
  }

  if (out.params !== undefined) {
    if (out.params === null || typeof out.params !== "object" || Array.isArray(out.params)) {
      throw new SpecError("صيغة params غلط.", "params");
    }
  } else {
    out.params = {};
  }

  if (out.extras === undefined) {
    out.extras = [];
  }
  if (!Array.isArray(out.extras)) {
    throw new SpecError("صيغة extras غلط.", "extras");
  }
  for (const extra of out.extras) {
    if (!extra || typeof extra.slot !== "string" || typeof extra.request !== "string") {
      throw new SpecError("كل إضافة خاصة لازم يكون ليها slot و request.", "extras");
    }
  }
  return out;
}
