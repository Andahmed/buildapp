/**
 * The module registry: loads every module's manifest.json + module.js from
 * modules/. A module id maps to a directory by convention:
 *   "football.penalty"      -> modules/mechanics/football.penalty/
 *   "core.loop"             -> modules/core/loop/
 *   "input.touch"           -> modules/input/touch/
 * The mapping table below is data, not code (per the kit design).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const MODULES_ROOT = join(here, "..", "modules");

/** Choice -> module list. Data-driven; the tree is only what the kit can ship. */
export const MODULE_MAPPING = {
  football: {
    solo:      ["core.loop", "input.touch", "core.sound", "core.storage", "features.score", "football.penalty"],
    vs_cpu:    ["core.loop", "input.touch", "core.sound", "core.storage", "features.score", "football.penalty"],
    local_2p:  ["core.loop", "input.touch", "core.sound", "core.storage", "features.score", "football.penalty"],
  },
  racing: {
    solo:      ["core.loop", "input.touch", "core.sound", "core.storage",
                "features.score", "features.lives", "features.timer", "features.levels", "racing.lane-runner"],
    vs_cpu:    ["core.loop", "input.touch", "core.sound", "core.storage",
                "features.score", "features.timer", "racing.lane-runner"],
    local_2p:  ["core.loop", "input.touch", "core.sound", "core.storage",
                "features.score", "features.timer", "racing.lane-runner"],
  },
};

function dirForId(id) {
  // core.* / input.* live under their namespace dir; everything else under mechanics/ or features/.
  const parts = id.split(".");
  if (parts[0] === "core" || parts[0] === "input") return join(MODULES_ROOT, parts[0], parts.slice(1).join("."));
  if (parts[0] === "features") return join(MODULES_ROOT, "features", parts.slice(1).join("."));
  return join(MODULES_ROOT, "mechanics", id);
}

function loadModule(id) {
  const dir = dirForId(id);
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const source = readFileSync(join(dir, "module.js"), "utf8");
  if (manifest.id !== id) throw new Error(`manifest id mismatch in ${dir}: ${manifest.id} != ${id}`);
  return { id, dir, manifest, source };
}

/** Load every module found under modules/, keyed by id. */
export function loadRegistry() {
  const modules = new Map();
  const namespaces = ["core", "input", "features", "mechanics"];
  for (const ns of namespaces) {
    const nsDir = join(MODULES_ROOT, ns);
    for (const entry of readdirSync(nsDir)) {
      if (!statSync(join(nsDir, entry)).isDirectory()) continue;
      const id = ns === "mechanics" ? entry : `${ns}.${entry}`;
      const mod = loadModule(id);
      modules.set(id, mod);
    }
  }
  return modules;
}

let cached = null;
export function registry() {
  if (!cached) cached = loadRegistry();
  return cached;
}
