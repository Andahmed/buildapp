// node:test يشتغل تحت bun test (CI). تحت node مباشرة محتاج الامتداد .ts في الاستيراد وعلم --experimental-strip-types
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { selectSkills, listSkills, formatSkillsForPrompt, parseSkillFile } from "../src/lib/skill-loader";

const REAL = path.join(process.cwd(), "employee-skills");
const mazen = { name: "مازن", role: "مطور خدمات خلفية (Backend)" };
const lina = { name: "لينا", role: "مصممة UI/UX" };

test("real skills dir: every SKILL.md parses", () => {
  const skills = listSkills(REAL);
  assert.ok(skills.length >= 3);
  for (const s of skills) assert.ok(s.name && s.description, s.id);
});

test("matching role + mission loads the skill and its body", () => {
  const got = selectSkills(mazen, "فيه باج: endpoint بيقع 500 لما الملف اسمه فيه مسافات", { dir: REAL });
  assert.deepEqual(got.map((s) => s.id), ["api-bug-triage"]);
  assert.match(got[0].body, /السبب الجذري/);
  assert.match(formatSkillsForPrompt(got), /مهارة: فرز باج/);
});

test("role matches but mission does not: skill not loaded", () => {
  assert.deepEqual(selectSkills(mazen, "اكتب لي خطة جدول زمني للأسبوع الجاي", { dir: REAL }), []);
});

test("mission matches but role does not: skill not loaded", () => {
  const got = selectSkills(lina, "فيه باج: endpoint بيقع 500", { dir: REAL });
  assert.ok(!got.some((s) => s.id === "api-bug-triage"));
});

test("designer gets the UI skill, developer does not", () => {
  const task = "صمم شاشة تسجيل الدخول للموبايل بألوان الشركة";
  assert.deepEqual(selectSkills(lina, task, { dir: REAL }).map((s) => s.id), ["ui-screen-review"]);
  assert.ok(!selectSkills(mazen, task, { dir: REAL }).some((s) => s.id === "ui-screen-review"));
});

test("latin keywords match whole words only (ui must not match build)", () => {
  assert.deepEqual(selectSkills(lina, "we will build the roadmap", { dir: REAL }), []);
  assert.equal(selectSkills(lina, "review the UI", { dir: REAL }).length, 1);
});

test("no matching skill yields an empty prompt block", () => {
  assert.equal(formatSkillsForPrompt(selectSkills({ name: "ياسر", role: "المدير المالي (CFO)" }, "ميزانية الشهر", { dir: REAL })), "");
});

test("missing dir returns empty, malformed and unsafe entries are ignored", () => {
  assert.deepEqual(listSkills("/nonexistent-dir-xyz"), []);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-"));
  fs.mkdirSync(path.join(tmp, "ok"));
  fs.writeFileSync(path.join(tmp, "ok", "SKILL.md"), "---\nname: A\ndescription: d\n---\nbody");
  fs.mkdirSync(path.join(tmp, "bad"));
  fs.writeFileSync(path.join(tmp, "bad", "SKILL.md"), "no header");
  fs.mkdirSync(path.join(tmp, "Bad Name"));
  fs.writeFileSync(path.join(tmp, "Bad Name", "SKILL.md"), "---\nname: B\ndescription: d\n---\nx");
  assert.deepEqual(listSkills(tmp).map((s) => s.id), ["ok"]);
  assert.equal(parseSkillFile("---\nname: A\n---\nx"), null);
});

test("maxSkills and maxChars limits apply; scripts are listed, not run", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-"));
  for (const id of ["a", "b", "c"]) {
    fs.mkdirSync(path.join(tmp, id));
    fs.writeFileSync(path.join(tmp, id, "SKILL.md"), `---\nname: ${id}\ndescription: d\n---\n${"x".repeat(100)}`);
  }
  fs.mkdirSync(path.join(tmp, "a", "scripts"));
  fs.writeFileSync(path.join(tmp, "a", "scripts", "run.sh"), "echo should-not-run");
  const two = selectSkills({ name: "x", role: "y" }, "m", { dir: tmp, maxSkills: 2 });
  assert.equal(two.length, 2);
  assert.deepEqual(two[0].scripts, ["run.sh"]);
  const capped = selectSkills({ name: "x", role: "y" }, "m", { dir: tmp, maxSkills: 3, maxChars: 150 });
  assert.equal(capped.reduce((n, s) => n + s.body.length, 0), 150);
});
