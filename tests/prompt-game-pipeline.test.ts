// @ts-expect-error Bun exposes this built-in module at test runtime; it is not part of the app type environment.
import { describe, expect, test } from "bun:test";
import { inspectGeneratedGame } from "../src/lib/games/pipeline";

const validGame = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><button id="start">ابدأ</button><div>Level 1 — Victory — Game Over</div>
<script>
let level = 1;
let running = false;
function loop(){ if(running) requestAnimationFrame(loop); }
addEventListener("keydown", () => {});
addEventListener("pointerdown", () => {});
function nextLevel(){ level += 1; }
document.getElementById("start").addEventListener("click", () => { running = true; requestAnimationFrame(loop); });
</script></body></html>`;

describe("Prompt-to-Game automatic inspection", () => {
  test("accepts a complete offline HTML game with stages and both input modes", () => {
    const result = inspectGeneratedGame(validGame);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.html).toContain("<!doctype html>");
  });

  test("rejects invalid JavaScript and missing gameplay controls", () => {
    const broken = validGame.replace("let level = 1;", "let level = ;").replace('addEventListener("pointerdown", () => {});', "");
    const result = inspectGeneratedGame(broken);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("SyntaxError"))).toBe(true);
    expect(result.errors.some((error) => error.includes("اللمس"))).toBe(true);
  });

  test("rejects network-dependent generated games", () => {
    const networkGame = validGame.replace("let level = 1;", 'let level = 1; fetch("https://example.com");');
    const result = inspectGeneratedGame(networkGame);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("fetch"))).toBe(true);
  });
});
