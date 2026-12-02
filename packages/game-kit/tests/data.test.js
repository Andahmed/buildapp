/**
 * Data-driven tree: templates, stories, teams, control axis, free-text
 * filter, and how they resolve through the spec + composer.
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  compose, validateSpec, SpecError, KIT_VERSION, KIT_MANIFEST,
  TEAMS, STORIES, TEMPLATES, templateFor, storyFor, teamById, findBadWord,
} from "../src/index.js";
import { registry } from "../src/registry.js";

const base = {
  kit: KIT_VERSION, genre: "football", mode: "vs_cpu",
  difficulty: "normal", theme: "night_stadium", title: "كورة",
};

// ---- teams ----

test("teams: unique ids, Arabic country, two hex colors", () => {
  const ids = new Set();
  for (const t of TEAMS) {
    assert.ok(!ids.has(t.id), `duplicate team id ${t.id}`);
    ids.add(t.id);
    assert.match(t.name, /\S/);
    assert.match(t.country, /[؀-ۿ]/);
    assert.equal(t.colors.length, 2);
    for (const c of t.colors) assert.match(c, /^#[0-9a-fA-F]{6}$/);
  }
  assert.ok(TEAMS.length >= 8, "enough variety to pick two teams");
});

test("spec: default teams differ and resolve", () => {
  const s = validateSpec(base);
  assert.notEqual(s.homeTeamId, s.awayTeamId);
  assert.ok(teamById(s.homeTeamId));
  assert.ok(teamById(s.awayTeamId));
});

test("spec: same team twice is rejected", () => {
  assert.throws(() => validateSpec({ ...base, homeTeamId: "alahly", awayTeamId: "alahly" }), SpecError);
  assert.throws(() => validateSpec({ ...base, homeTeamId: "nope" }), SpecError);
});

// ---- templates ----

test("templates: modes stay inside the genre's modes, presets fit the module", () => {
  const reg = registry();
  for (const [genre, g] of Object.entries(TEMPLATES)) {
    assert.ok(KIT_MANIFEST.genres[genre], `template genre ${genre} exists`);
    assert.ok(g.list[g.default], `default template exists for ${genre}`);
    for (const [id, tpl] of Object.entries(g.list)) {
      assert.ok(tpl.title && tpl.style && tpl.description, `${genre}.${id} has Arabic copy`);
      for (const m of tpl.modes) {
        assert.ok(KIT_MANIFEST.genres[genre].modes.includes(m), `${genre}.${id} mode ${m} valid`);
      }
      for (const [modId, params] of Object.entries(tpl.params || {})) {
        const rules = reg.get(modId).manifest.params;
        for (const [k, v] of Object.entries(params)) {
          const rule = rules[k];
          assert.ok(rule, `${genre}.${id} param ${modId}.${k} exists in manifest`);
          if (rule.min !== undefined) assert.ok(v >= rule.min, `${modId}.${k} >= min`);
          if (rule.max !== undefined) assert.ok(v <= rule.max, `${modId}.${k} <= max`);
        }
      }
    }
  }
});

test("spec: template defaults and narrows modes", () => {
  const s = validateSpec(base);
  assert.equal(s.template, TEMPLATES.football.default);
  assert.equal(s.control, "player");
  // keeper_marathon is solo-only
  assert.throws(() => validateSpec({ ...base, template: "keeper_marathon" }), SpecError);
  assert.equal(validateSpec({ ...base, template: "keeper_marathon", mode: "solo" }).template, "keeper_marathon");
  assert.throws(() => validateSpec({ ...base, template: "nope" }), SpecError);
});

test("spec: template preset reaches the composed params, spec.params wins", () => {
  const s = validateSpec({ ...base, mode: "solo", template: "keeper_marathon" });
  const { report } = compose(s);
  assert.equal(report.params["football.penalty"].rounds, 10);
  const s2 = validateSpec({ ...base, mode: "solo", template: "keeper_marathon", params: { "football.penalty": { rounds: 7 } } });
  assert.equal(compose(s2).report.params["football.penalty"].rounds, 7);
});

// ---- control ----

test("spec: control axis", () => {
  assert.equal(validateSpec({ ...base, control: "auto" }).control, "auto");
  assert.throws(() => validateSpec({ ...base, control: "robot" }), SpecError);
});

// ---- stories ----

test("stories: 3 seeded per genre with Arabic copy", () => {
  for (const genre of Object.keys(KIT_MANIFEST.genres)) {
    const g = STORIES[genre];
    assert.ok(g, `stories for ${genre}`);
    assert.ok(g.list[g.default], `default story for ${genre}`);
    const entries = Object.values(g.list);
    assert.ok(entries.length >= 3, `${genre}: at least 3 stories`);
    for (const s of entries) {
      assert.match(s.title, /[؀-ۿ]/);
      assert.match(s.intro, /[؀-ۿ]/);
      assert.ok(s.intro.length > 20, "intro says something real");
    }
  }
});

test("spec: story is required, defaults when omitted, rejects mismatches", () => {
  assert.equal(validateSpec(base).story, STORIES.football.default);
  assert.throws(() => validateSpec({ ...base, story: "none" }), SpecError); // كل لعبة ليها قصة
  assert.throws(() => validateSpec({ ...base, story: null }), SpecError);
  assert.throws(() => validateSpec({ ...base, story: "midnight_streets" }), SpecError); // racing story
});

// ---- free-text filter ----

test("filter: blocks profanity and links, allows normal names", () => {
  assert.ok(findBadWord("خرا عليك"));
  assert.ok(findBadWord("Fuck off"));
  assert.ok(findBadWord("زوري www.bad.com"));
  assert.equal(findBadWord("صقور مصر"), null);
  assert.equal(findBadWord("Alahly"), null);
  assert.equal(findBadWord("كورة الحارة"), null);
  assert.equal(findBadWord("فريق أحمد"), null);
});

test("spec: free-text team name is kept, capped, filtered", () => {
  assert.equal(validateSpec({ ...base, homeName: "فريق أحمد" }).homeName, "فريق أحمد");
  assert.equal(validateSpec({ ...base, homeName: "أ".repeat(30) }).homeName.length, 24);
  assert.throws(() => validateSpec({ ...base, homeName: "خرا" }), SpecError);
  assert.throws(() => validateSpec({ ...base, homeName: "visit www.x.com" }), SpecError);
  assert.throws(() => validateSpec({ ...base, title: "يا خرا" }), SpecError);
});

// ---- composer integration ----

test("compose: team bar carries team names, custom name overrides", () => {
  const { html } = compose(validateSpec({ ...base }));
  assert.match(html, /id="teambar"/);
  assert.match(html, /Alahly/);
  assert.match(html, /Zamalek/);
  const custom = compose(validateSpec({ ...base, homeName: "فريق أحمد" }));
  assert.match(custom.html, /فريق أحمد/);
});

test("compose: simulation badge only in auto mode", () => {
  const player = compose(validateSpec({ ...base }));
  assert.equal(player.html.includes('class="sim"'), false);
  const auto = compose(validateSpec({ ...base, control: "auto" }));
  assert.match(auto.html, /class="sim"/);
});

test("compose: user text is HTML-escaped everywhere it lands", () => {
  const evil = '"><script>alert(1)</script>';
  const { html } = compose(validateSpec({ ...base, title: evil, homeName: evil }));
  assert.equal(html.includes(evil), false, "raw user text must never appear");
  assert.match(html, /&lt;script&gt;/);
});

test("compose: deterministic with the new fields", () => {
  const s = validateSpec({ ...base, control: "auto", homeName: "فريق أحمد" });
  assert.equal(compose(s).html, compose(validateSpec({ ...base, control: "auto", homeName: "فريق أحمد" })).html);
});

test("compose: report.choices summarizes the tree picks", () => {
  const { report } = compose(validateSpec(base));
  assert.equal(report.choices.template.id, TEMPLATES.football.default);
  assert.equal(report.choices.story.id, STORIES.football.default);
  assert.equal(report.choices.control, "player");
});
