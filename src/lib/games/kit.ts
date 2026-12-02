/**
 * Game kit (Tier 0) integration point — FEATURE FLAGGED (GAME_KIT=1).
 *
 * The kit lives in packages/game-kit (plain ESM, zero dependencies, runtime
 * file reads of module sources). It is loaded by ABSOLUTE file URL with
 * webpackIgnore so Next never bundles it — its composer reads module files
 * from disk via import.meta.url, which only works from the real package dir.
 * In dev cwd is the repo root; in the Docker runner the package is copied to
 * /app/packages (see Dockerfile) and cwd is /app, so both resolve.
 *
 * The existing free-prompt pipeline in src/lib/games/pipeline.ts is untouched.
 */
import { pathToFileURL } from "node:url";
import { join } from "node:path";

export class GameKitDisabledError extends Error {
  constructor() {
    super("Game kit is disabled. Set GAME_KIT=1 to enable Tier 0 composition.");
    this.name = "GameKitDisabledError";
  }
}

export function isGameKitEnabled(): boolean {
  return process.env.GAME_KIT === "1";
}

export type KitComposeResult = {
  html: string;
  report: {
    tier: number;
    kit: string;
    spec: unknown;
    modules: { id: string; version: string }[];
    params: Record<string, Record<string, unknown>>;
    droppedExtras: { slot: string; request: string }[];
    warnings: string[];
    sizeBytes: number;
    sizeKb: number;
    sha256: string;
    seed: number;
  };
};

type KitModule = {
  KIT_VERSION: string;
  KIT_MANIFEST: {
    genres: Record<string, { modes: string[]; themes: string[] }>;
    accents: string[];
  };
  THEMES: Record<string, Record<string, { label: string }>>;
  TEMPLATES: Record<string, { default: string; list: Record<string, {
    title: string; style: string; description: string;
    modes: string[]; allowAuto: boolean;
  }> }>;
  STORIES: Record<string, { default: string; list: Record<string, {
    title: string; summary: string; intro: string;
  }> }>;
  TEAMS: { id: string; name: string; country: string; colors: string[] }[];
  validateSpec: (spec: unknown) => unknown;
  compose: (spec: unknown) => KitComposeResult;
};

async function loadKit(): Promise<KitModule> {
  if (!isGameKitEnabled()) throw new GameKitDisabledError();
  const entry = pathToFileURL(join(process.cwd(), "packages", "game-kit", "src", "index.js")).href;
  return (await import(/* webpackIgnore: true */ entry)) as KitModule;
}

/** Compose a game from a GameSpec (Tier 0: deterministic, offline, no model). */
export async function composeGameFromSpec(spec: unknown): Promise<KitComposeResult> {
  const kit = await loadKit();
  return kit.compose(spec);
}

export async function gameKitVersion(): Promise<string> {
  const kit = await loadKit();
  return kit.KIT_VERSION;
}

/** Validate (and normalize) a GameSpec; throws the kit's Arabic SpecError. */
export async function validateKitSpec(spec: unknown): Promise<unknown> {
  const kit = await loadKit();
  return kit.validateSpec(spec);
}

/** The whole choice tree as data, for the builder UI. */
export async function getKitOptions() {
  const kit = await loadKit();
  const themes: Record<string, { id: string; label: string }[]> = {};
  for (const [genre, g] of Object.entries(kit.KIT_MANIFEST.genres)) {
    themes[genre] = g.themes.map((id) => ({ id, label: kit.THEMES[genre]?.[id]?.label ?? id }));
  }
  const templates: Record<string, unknown[]> = {};
  for (const [genre, g] of Object.entries(kit.TEMPLATES)) {
    templates[genre] = Object.entries(g.list).map(([id, t]) => ({
      id, title: t.title, style: t.style, description: t.description,
      modes: t.modes, allowAuto: t.allowAuto, isDefault: id === g.default,
    }));
  }
  const stories: Record<string, unknown[]> = {};
  for (const [genre, g] of Object.entries(kit.STORIES)) {
    stories[genre] = Object.entries(g.list).map(([id, s]) => ({
      id, title: s.title, summary: s.summary, isDefault: id === g.default,
    }));
  }
  return {
    kit: kit.KIT_VERSION,
    accents: kit.KIT_MANIFEST.accents,
    themes,
    templates,
    stories,
    teams: kit.TEAMS,
  };
}
