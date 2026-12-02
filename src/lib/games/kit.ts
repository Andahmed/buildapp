/**
 * Game kit (Tier 0) integration point — FEATURE FLAGGED.
 *
 * The kit lives in packages/game-kit (plain ESM, zero dependencies) and is
 * only loaded when GAME_KIT=1. The existing free-prompt pipeline in
 * src/lib/games/pipeline.ts is untouched and stays the default path.
 *
 * When the flag is off, isGameKitEnabled() is false and every function here
 * throws GameKitDisabledError — callers must check the flag first.
 */
export class GameKitDisabledError extends Error {
  constructor() {
    super("Game kit is disabled. Set GAME_KIT=1 to enable Tier 0 composition.");
    this.name = "GameKitDisabledError";
  }
}

export function isGameKitEnabled(): boolean {
  return process.env.GAME_KIT === "1";
}

type ComposeResult = { html: string; report: unknown };

/**
 * Compose a game from a GameSpec (Tier 0: deterministic, offline, no model).
 * Same spec in = same HTML out.
 */
export async function composeGameFromSpec(spec: unknown): Promise<ComposeResult> {
  if (!isGameKitEnabled()) throw new GameKitDisabledError();
  const kit = await import("../../../packages/game-kit/src/index.js");
  return kit.compose(spec) as ComposeResult;
}

export async function gameKitVersion(): Promise<string> {
  if (!isGameKitEnabled()) throw new GameKitDisabledError();
  const kit = await import("../../../packages/game-kit/src/index.js");
  return kit.KIT_VERSION;
}
