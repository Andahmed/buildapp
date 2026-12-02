/**
 * Headless playtests: every (genre x mode x theme) combo a user can pick is
 * composed, booted, played to game-over with scripted inputs, and checked.
 * A failing combo = no release (per the kit design).
 */
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { compose, validateSpec, KIT_VERSION, KIT_MANIFEST } from "../src/index.js";
import { createHarness } from "./helpers/headless.js";
import { footballDriver, footballWinDriver, racingDriver, racingIdleDriver } from "./helpers/drivers.js";

const CANVAS = { football: { w: 800, h: 450 }, racing: { w: 450, h: 800 } };

function makeSpec(genre, mode, theme, over = {}) {
  // story: "none" - the story overlay gets its own test in auto.test.js; the
  // matrix sweep should reach gameplay with a single start press.
  return validateSpec({ kit: KIT_VERSION, genre, mode, difficulty: "normal", theme, title: "لعبة اختبار", story: "none", ...over });
}

function bootGame(spec, { testRng } = {}) {
  const { html, report } = compose(spec);
  const h = createHarness();
  h.setupDom({ canvasW: CANVAS[spec.genre].w, canvasH: CANVAS[spec.genre].h });
  if (testRng) vm.runInContext(`window.__KIT_TEST_RNG = ${testRng};`, h.context);
  h.loadHtml(html);
  h.pump(3);
  h.pressStart();
  assert.equal(h.kit().state.phase, "playing", "game should be playing after start");
  return { h, report };
}

function playUntilOver(h, driver, maxFrames) {
  let frames = 0;
  while (h.kit().state.phase !== "over" && frames < maxFrames) {
    driver(h);
    frames++;
  }
  return frames;
}

function assertCleanGameOver(h, combo) {
  const st = h.kit().state;
  assert.equal(st.phase, "over", `${combo}: game must reach game-over`);
  assert.ok(["win", "lose", "draw"].includes(st.outcome), `${combo}: outcome set`);
  assert.deepEqual(h.errors, [], `${combo}: no runtime errors`);
  const overlay = h.elements["message"].textContent;
  assert.ok(overlay.length > 0, `${combo}: overlay message present`);
  assert.match(overlay, /[؀-ۿ]/, `${combo}: overlay message is Arabic`);
  assert.equal(h.elements["overlay"].style.display, "flex", `${combo}: overlay visible`);
}

// ---- full combo matrix: genre x mode x theme (Tier 0 tree) ----
for (const [genre, g] of Object.entries(KIT_MANIFEST.genres)) {
  for (const mode of g.modes) {
    for (const theme of g.themes) {
      test(`matrix: ${genre}/${mode}/${theme} plays to game-over`, () => {
        // Short race for the matrix sweep; full-length racing is covered by
        // the dedicated scripted win/loss tests below.
        const over = genre === "racing" ? { params: { "racing.lane-runner": { raceDistance: 400 } } } : {};
        const { h } = bootGame(makeSpec(genre, mode, theme, over));
        const driver = genre === "football" ? footballDriver : racingDriver;
        const budget = genre === "football" ? 9000 : 20000;
        const frames = playUntilOver(h, driver, budget);
        assert.ok(frames < budget, `${genre}/${mode}/${theme}: finished within ${budget} frames`);
        assertCleanGameOver(h, `${genre}/${mode}/${theme}`);
      });
    }
  }
}

// ---- scripted wins and losses ----
test("football solo: scripted win (rng pinned, keeper always dives wrong)", () => {
  const { h } = bootGame(makeSpec("football", "solo", "street", { params: { "football.penalty": { rounds: 5 } } }), { testRng: "function(){return 0.99;}" });
  playUntilOver(h, footballWinDriver, 9000);
  assertCleanGameOver(h, "football win");
  assert.equal(h.kit().state.outcome, "win");
  assert.equal(h.kit().state.data.football.goals[0], 5);
});

test("football solo: scripted loss (rng pinned, keeper always saves)", () => {
  const { h } = bootGame(makeSpec("football", "solo", "street", { params: { "football.penalty": { rounds: 5 } } }), { testRng: "function(){return 0;}" });
  playUntilOver(h, footballDriver, 9000);
  assertCleanGameOver(h, "football loss");
  assert.equal(h.kit().state.outcome, "lose");
  assert.equal(h.kit().state.data.football.goals[0], 0);
});

test("football vs_cpu: player shoots and defends, both halves run", () => {
  const { h } = bootGame(makeSpec("football", "vs_cpu", "desert"), { testRng: "function(){return 0.99;}" });
  let sawDefense = false;
  const driver = (h) => {
    if (h.kit().state.data.football.half === 2) sawDefense = true;
    footballWinDriver(h);
  };
  playUntilOver(h, driver, 12000);
  assertCleanGameOver(h, "vs_cpu");
  assert.ok(sawDefense, "defense half happened");
  assert.equal(h.kit().state.outcome, "win");
});

test("racing solo: scripted win across 3 levels", () => {
  const { h } = bootGame(makeSpec("racing", "solo", "coastal", { difficulty: "easy" }));
  playUntilOver(h, racingDriver, 45000);
  assertCleanGameOver(h, "racing win");
  assert.equal(h.kit().state.outcome, "win");
  assert.equal(h.kit().state.level, 3);
});

test("racing solo: idle driver loses all lives", () => {
  const { h } = bootGame(makeSpec("racing", "solo", "coastal", { difficulty: "easy" }));
  playUntilOver(h, racingIdleDriver, 45000);
  assertCleanGameOver(h, "racing idle");
  assert.equal(h.kit().state.outcome, "lose");
  assert.equal(h.kit().state.lives, 0);
});

test("restart returns to a fresh playable game", () => {
  const { h } = bootGame(makeSpec("football", "solo", "night_stadium"));
  playUntilOver(h, footballDriver, 9000);
  assertCleanGameOver(h, "first run");
  h.elements["start"].click();
  h.pump(5);
  const st = h.kit().state;
  assert.equal(st.phase, "playing");
  assert.equal(st.score, 0);
  assert.equal(st.data.football.attempt, 1);
  assert.deepEqual(h.errors, []);
});

test("best score persists across restarts (offline storage)", () => {
  const { h } = bootGame(makeSpec("football", "solo", "night_stadium"), { testRng: "function(){return 0.99;}" });
  playUntilOver(h, footballWinDriver, 9000);
  assert.equal(h.kit().state.outcome, "win");
  h.elements["start"].click();
  h.pump(5);
  playUntilOver(h, footballWinDriver, 9000);
  const msg = h.kit().state.message;
  assert.ok(msg.includes("أحسن نتيجة") || msg.includes("رقم جديد"), "best score line shown");
});
