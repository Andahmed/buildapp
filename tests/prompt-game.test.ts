// @ts-expect-error Bun exposes this built-in module at test runtime; it is not part of the app type environment.
import { describe, expect, test } from "bun:test";
import { buildPromptGameHtml } from "../src/lib/games/prompt-game";

describe("buildPromptGameHtml", () => {
  test("creates a complete playable, offline-safe HTML game", () => {
    const html = buildPromptGameHtml("مغامرة في البحر واجمع اللآلئ", "مغامرة البحر");
    expect(html).toContain("<!doctype html>");
    expect(html).toContain('lang="ar"');
    expect(html).toContain("pointerdown");
    expect(html).toContain("requestAnimationFrame");
    expect(html).toContain("اجمع 12 نجمة");
    expect(html).toContain("#67e8f9");
    expect(html).not.toContain("https://");
  });

  test("escapes prompt text before embedding it in an inline script", () => {
    const html = buildPromptGameHtml('</script><img src=x onerror=alert(1)>', "لعبة آمنة");
    expect(html).not.toContain("</script><img");
    expect(html).toContain("\\u003c/script\\u003e");
  });
});
