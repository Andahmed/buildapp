/**
 * GameSpec: the contract between the choice UI and the builder.
 *
 * {
 *   "kit": "0.1.0",
 *   "genre": "football",
 *   "mode": "vs_cpu",
 *   "difficulty": "normal",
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

const here = dirname(fileURLToPath(import.meta.url));
export const KIT_MANIFEST = JSON.parse(readFileSync(join(here, "..", "kit.manifest.json"), "utf8"));
export const KIT_VERSION = KIT_MANIFEST.kit;

export const MODES = ["solo", "vs_cpu", "local_2p"];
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
