import test from "node:test";
import assert from "node:assert/strict";
import { validateSpec, SpecError, KIT_VERSION } from "../src/index.js";

const base = { kit: KIT_VERSION, genre: "football", mode: "solo", difficulty: "normal", theme: "night_stadium", title: "كورة" };

test("valid spec passes and gets defaults", () => {
  const s = validateSpec(base);
  assert.equal(s.accent, "#C8102E");
  assert.deepEqual(s.extras, []);
  assert.deepEqual(s.params, {});
});

test("rejects wrong kit version", () => {
  assert.throws(() => validateSpec({ ...base, kit: "9.9.9" }), SpecError);
});

test("rejects unknown genre / mode / theme / difficulty", () => {
  assert.throws(() => validateSpec({ ...base, genre: "chess" }), SpecError);
  assert.throws(() => validateSpec({ ...base, mode: "online" }), SpecError);
  assert.throws(() => validateSpec({ ...base, theme: "city_day" }), SpecError); // racing theme
  assert.throws(() => validateSpec({ ...base, difficulty: "extreme" }), SpecError);
});

test("rejects bad accent", () => {
  assert.throws(() => validateSpec({ ...base, accent: "red" }), SpecError);
  assert.throws(() => validateSpec({ ...base, accent: "#12345" }), SpecError);
  assert.equal(validateSpec({ ...base, accent: "#1E90FF" }).accent, "#1E90FF");
});

test("title defaults and is capped at 40 chars", () => {
  assert.equal(validateSpec({ ...base, title: "" }).title, "لعبتي");
  assert.equal(validateSpec({ ...base, title: "x".repeat(60) }).title.length, 40);
});

test("rejects malformed extras", () => {
  assert.throws(() => validateSpec({ ...base, extras: [{ slot: "on_goal" }] }), SpecError);
  const ok = validateSpec({ ...base, extras: [{ slot: "on_goal", request: "سرعة زيادة" }] });
  assert.equal(ok.extras.length, 1);
});

test("errors carry Arabic messages", () => {
  try { validateSpec({ ...base, genre: "chess" }); assert.fail("should throw"); }
  catch (e) { assert.match(e.message, /[؀-ۿ]/); }
});
