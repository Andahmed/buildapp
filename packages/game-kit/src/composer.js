/**
 * The deterministic composer. GameSpec -> single self-contained HTML bundle.
 * Same spec in = same bytes out. Tier 0: no model anywhere in the path;
 * spec.extras are reported as dropped with an explicit Arabic message.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { validateSpec, KIT_VERSION } from "./spec.js";
import { registry } from "./registry.js";
import { planModules } from "./resolve.js";
import { resolveParams } from "./params.js";
import { themeFor } from "./themes/index.js";
import { AR_STRINGS } from "./strings/ar.js";
import { canonicalJson, seedForSpec } from "./util/canon.js";
import { escapeHtml, jsonForHtml } from "./util/escape.js";
import { teamById } from "./data/teams.js";
import { storyFor } from "./data/stories.js";
import { templateFor } from "./data/templates.js";
import { shell } from "./html/shell.js";

const here = dirname(fileURLToPath(import.meta.url));
const RUNTIME_SRC = readFileSync(join(here, "runtime", "kit-runtime.js"), "utf8");

const CANVAS_BY_KIND = { pitch: { w: 800, h: 450 }, road: { w: 450, h: 800 } };

/**
 * @param {object} rawSpec the GameSpec
 * @returns {{ html: string, report: object }}
 */
export function compose(rawSpec) {
  const spec = validateSpec(rawSpec);
  const reg = registry();
  const order = planModules(spec);
  const params = resolveParams(spec, order);
  const theme = themeFor(spec.genre, spec.theme);
  if (!theme) throw new Error(`theme not found: ${spec.genre}/${spec.theme}`);

  // Strings actually needed: the ar_strings keys of every module in the build.
  const strings = {};
  for (const id of order) {
    const keys = reg.get(id).manifest.ar_strings || [];
    const table = AR_STRINGS[id] || {};
    const picked = {};
    for (const k of keys) {
      if (table[k] === undefined) throw new Error(`missing Arabic string ${id}.${k}`);
      picked[k] = table[k];
    }
    if (keys.length) strings[id] = picked;
  }
  // runtime itself needs core.loop strings even if the module lists them
  if (!strings["core.loop"]) strings["core.loop"] = AR_STRINGS["core.loop"];
  // kit.ui: story overlay + simulation badge + team labels
  strings["kit.ui"] = AR_STRINGS["kit.ui"];

  // Slots: Tier 0 wires every declared slot to its default (noop) and
  // reports any requested extras as dropped, explicitly.
  const slots = {};
  const declaredSlots = new Set();
  for (const id of order) {
    const slotDefs = reg.get(id).manifest.slots || {};
    if (Object.keys(slotDefs).length) {
      slots[id] = {};
      for (const name of Object.keys(slotDefs)) {
        slots[id][name] = slotDefs[name].default;
        declaredSlots.add(name);
      }
    }
  }
  const droppedExtras = [];
  const warnings = [];
  for (const extra of spec.extras) {
    if (declaredSlots.has(extra.slot)) {
      droppedExtras.push(extra);
      warnings.push(`بنيناها من غير: ${extra.request} (الإضافات الخاصة لسه جاية في المرحلة الجاية)`);
    } else {
      warnings.push(`الإضافة "${extra.request}" مش متاحة في المكتبة دلوقتي، فاتجاهلناها بصراحة.`);
    }
  }

  // Teams + story: data the runtime shows (team bar, story overlay) and the
  // modules use (kit colors, side names in simulation mode).
  const homeTeam = teamById(spec.homeTeamId);
  const awayTeam = teamById(spec.awayTeamId);
  const teams = {
    home: { ...homeTeam, name: spec.homeName || homeTeam.name },
    away: { ...awayTeam },
  };
  const story = spec.story ? storyFor(spec.genre, spec.story) : null;
  const template = templateFor(spec.genre, spec.template);

  const config = {
    spec, params, strings, theme, order, slots,
    accent: spec.accent,
    title: spec.title,
    teams, story,
    control: spec.control,
    seed: seedForSpec(spec),
    canvas: CANVAS_BY_KIND[theme.kind] || CANVAS_BY_KIND.pitch,
  };

  const moduleSources = order.map((id) => `\n/* ---- module: ${id} v${reg.get(id).manifest.version} ---- */\n` +
    `(function(){var registerKitModule=window.registerKitModule;\n${reg.get(id).source}\n})();`);

  const bodyScripts = [
    `<script>window.__KIT_CONFIG=${jsonForHtml(config)};</script>`,
    `<script>\n${RUNTIME_SRC}\n</script>`,
    ...moduleSources.map((s) => `<script>${s}\n</script>`),
    `<script>window.__kitBoot();</script>`,
  ].join("\n");

  const chip = (t) => `<span class="chip" style="background:${escapeHtml(t.colors[0])}"></span>`;
  const teambar = [
    '<div id="teambar">',
    `<span class="team home">${chip(teams.home)}<b>${escapeHtml(teams.home.name)}</b></span>`,
    '<span class="vs">×</span>',
    `<span class="team away">${chip(teams.away)}<b>${escapeHtml(teams.away.name)}</b></span>`,
    spec.control === "auto" ? `<span class="sim">${escapeHtml(AR_STRINGS["kit.ui"].simulation)}</span>` : "",
    "</div>",
  ].join("");

  const html = shell({
    title: spec.title,
    accent: spec.accent,
    canvasW: config.canvas.w,
    canvasH: config.canvas.h,
    teambar,
    bodyScripts,
  });

  const hash = createHash("sha256").update(html, "utf8").digest("hex");
  const report = {
    tier: 0,
    kit: KIT_VERSION,
    choices: {
      genre: spec.genre,
      template: { id: template.id, title: template.title, style: template.style },
      mode: spec.mode,
      control: spec.control,
      difficulty: spec.difficulty,
      story: story ? { id: story.id, title: story.title } : null,
      teams: { home: teams.home.name, away: teams.away.name },
      theme: spec.theme,
    },
    spec,
    modules: order.map((id) => ({ id, version: reg.get(id).manifest.version })),
    params,
    droppedExtras,
    warnings,
    sizeBytes: Buffer.byteLength(html, "utf8"),
    sizeKb: Math.round(Buffer.byteLength(html, "utf8") / 1024),
    sha256: hash,
    seed: config.seed,
  };
  return { html, report };
}
