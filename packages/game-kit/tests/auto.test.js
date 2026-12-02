/**
 * Simulation mode (control: "auto") and the story overlay flow.
 * Auto games must play themselves to game-over with zero input.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { compose, validateSpec, KIT_VERSION } from "../src/index.js";
import { createHarness } from "./helpers/headless.js";

const CANVAS = { football: { w: 800, h: 450 }, racing: { w: 450, h: 800 } };

function boot(spec, { skipStory = true } = {}) {
  const { html, report } = compose(spec);
  const h = createHarness();
  h.setupDom({ canvasW: CANVAS[spec.genre].w, canvasH: CANVAS[spec.genre].h });
  h.loadHtml(html);
  h.pump(3);
  return { h, report };
}

function makeSpec(over) {
  return validateSpec({
    kit: KIT_VERSION, genre: "football", mode: "vs_cpu", difficulty: "normal",
    theme: "night_stadium", title: "محاكاة", ...over,
  });
}

test("story overlay shows before the start prompt, once", () => {
  const { h } = boot(makeSpec({ story: "street_cup" }));
  const msg = () => h.elements["message"].textContent;
  assert.match(msg(), /كأس الحارة/, "story title shows first");
  assert.ok(msg().includes("فريقك وصل النهائي"), "story intro text shows");
  h.pressStart();
  assert.match(msg(), /اضغط ابدأ/, "start prompt comes after the story");
  assert.equal(h.kit().state.phase, "ready");
  h.pressStart();
  assert.equal(h.kit().state.phase, "playing");
});

test("no story: start prompt immediately", () => {
  const { h } = boot(makeSpec({ story: "none" }));
  assert.match(h.elements["message"].textContent, /اضغط ابدأ/);
  h.pressStart();
  assert.equal(h.kit().state.phase, "playing");
});

test("football auto (vs_cpu) plays itself to game-over", () => {
  const { h } = boot(makeSpec({ control: "auto", story: "none" }));
  h.pressStart();
  assert.equal(h.kit().state.phase, "playing");
  let frames = 0;
  while (h.kit().state.phase !== "over" && frames < 12000) { h.pump(1); frames++; }
  const st = h.kit().state;
  assert.equal(st.phase, "over", "simulation must finish");
  assert.ok(["win", "lose", "draw"].includes(st.outcome));
  assert.deepEqual(h.errors, []);
  assert.match(h.elements["message"].textContent, /[؀-ۿ]/);
});

test("football auto (solo marathon template) plays itself to game-over", () => {
  const { h } = boot(makeSpec({ control: "auto", story: "none", mode: "solo", template: "keeper_marathon" }));
  h.pressStart();
  let frames = 0;
  while (h.kit().state.phase !== "over" && frames < 12000) { h.pump(1); frames++; }
  assert.equal(h.kit().state.phase, "over");
  assert.deepEqual(h.errors, []);
});

test("racing auto (solo) drives itself to game-over", () => {
  const { h } = boot(makeSpec({
    genre: "racing", mode: "solo", theme: "city_day", control: "auto", story: "none",
    params: { "racing.lane-runner": { raceDistance: 400 } },
  }));
  h.pressStart();
  let frames = 0;
  while (h.kit().state.phase !== "over" && frames < 20000) { h.pump(1); frames++; }
  const st = h.kit().state;
  assert.equal(st.phase, "over", "auto driver must reach an ending (win or crash out)");
  assert.ok(["win", "lose", "draw"].includes(st.outcome));
  assert.deepEqual(h.errors, []);
});

test("racing auto (vs_cpu) drives itself to game-over", () => {
  const { h } = boot(makeSpec({
    genre: "racing", mode: "vs_cpu", theme: "desert", control: "auto", story: "none",
    params: { "racing.lane-runner": { raceDistance: 500 } },
  }));
  h.pressStart();
  let frames = 0;
  while (h.kit().state.phase !== "over" && frames < 20000) { h.pump(1); frames++; }
  assert.equal(h.kit().state.phase, "over");
  assert.deepEqual(h.errors, []);
});
