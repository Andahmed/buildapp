import test from "node:test";
import assert from "node:assert/strict";
import { compose, validateSpec, planModules, resolveParams, KIT_VERSION, KIT_MANIFEST } from "../src/index.js";

const spec = (over = {}) => validateSpec({
  kit: KIT_VERSION, genre: "football", mode: "solo", difficulty: "normal",
  theme: "night_stadium", title: "كورة الحارة", ...over,
});

test("determinism: same spec -> identical bytes", () => {
  const a = compose(spec());
  const b = compose(spec());
  assert.equal(a.html, b.html);
  assert.equal(a.report.sha256, b.report.sha256);
});

test("module plan puts dependencies first", () => {
  const order = planModules(spec({ genre: "racing", mode: "solo", theme: "city_day" }));
  const pos = Object.fromEntries(order.map((id, i) => [id, i]));
  assert.ok(pos["core.loop"] < pos["features.lives"]);
  assert.ok(pos["input.touch"] < pos["racing.lane-runner"]);
  assert.ok(pos["features.score"] < pos["racing.lane-runner"]);
});

test("params: defaults -> difficulty -> spec.params", () => {
  const order = planModules(spec());
  const def = resolveParams(spec(), order);
  assert.equal(def["football.penalty"].keeperSkill, 0.55);
  const hard = resolveParams(spec({ difficulty: "hard" }), order);
  assert.equal(hard["football.penalty"].keeperSkill, 0.75);
  const custom = resolveParams(spec({ params: { "football.penalty": { rounds: 7 } } }), order);
  assert.equal(custom["football.penalty"].rounds, 7);
  assert.equal(custom["football.penalty"].keeperSkill, 0.55);
});

test("params: rejects unknown, out-of-range, and foreign-module params", () => {
  const order = planModules(spec());
  assert.throws(() => resolveParams(spec({ params: { "football.penalty": { nope: 1 } } }), order), /مش موجود/);
  assert.throws(() => resolveParams(spec({ params: { "football.penalty": { rounds: 99 } } }), order), /الحد الأقصى/);
  assert.throws(() => resolveParams(spec({ params: { "racing.lane-runner": { baseSpeed: 200 } } }), order), /مش في البناء/);
});

test("extras are dropped explicitly, never silently", () => {
  const { report } = compose(spec({ extras: [{ slot: "on_goal", request: "السرعة تزيد بعد كل هدف" }] }));
  assert.equal(report.droppedExtras.length, 1);
  assert.ok(report.warnings.some((w) => w.includes("من غير")));
});

test("bundle is offline, RTL, CSP-locked, Arabic-font embedded", () => {
  const { html } = compose(spec());
  assert.match(html, /lang="ar" dir="rtl"/);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /@font-face/);
  assert.match(html, /data:font\/woff2;base64,/);
  assert.ok(!/src="https?:/i.test(html), "no external script/img src");
  assert.ok(!/url\(https?:/i.test(html), "no external css url");
  assert.ok(!/href="https?:/i.test(html), "no external link href");
  assert.ok(!/fetch\(|XMLHttpRequest|import\(/i.test(html), "no network calls");
});

test("title is escaped (XSS guard)", () => {
  const { html } = compose(spec({ title: '<img src=x onerror=alert(1)>' }));
  assert.ok(!html.includes('<img src=x onerror'), "raw title must not reach the HTML");
  assert.match(html, /&lt;img/);
});

test("bundle size stays within budget", () => {
  for (const genre of Object.keys(KIT_MANIFEST.genres)) {
    for (const mode of KIT_MANIFEST.genres[genre].modes) {
      const { report } = compose(spec({ genre, mode, theme: KIT_MANIFEST.genres[genre].themes[0] }));
      assert.ok(report.sizeKb <= KIT_MANIFEST.budgets.bundle_kb,
        `${genre}/${mode}: ${report.sizeKb}KB over budget ${KIT_MANIFEST.budgets.bundle_kb}KB`);
    }
  }
});
