import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { registry, AR_STRINGS, MODULE_MAPPING } from "../src/index.js";

const reg = registry();

test("every module in the mapping exists in the registry", () => {
  for (const modes of Object.values(MODULE_MAPPING)) {
    for (const list of Object.values(modes)) {
      for (const id of list) assert.ok(reg.has(id), `missing module ${id}`);
    }
  }
});

test("manifests are well-formed", () => {
  for (const [id, mod] of reg) {
    const m = mod.manifest;
    assert.equal(m.id, id);
    assert.ok(/^\d+\.\d+\.\d+$/.test(m.version), `${id}: bad version`);
    assert.ok(Array.isArray(m.requires) && Array.isArray(m.conflicts), `${id}: requires/conflicts arrays`);
    for (const req of m.requires) assert.ok(reg.has(req), `${id}: requires missing module ${req}`);
    for (const c of m.conflicts) {
      assert.ok(reg.has(c), `${id}: conflicts with unknown module ${c}`);
      assert.ok(reg.get(c).manifest.conflicts.includes(id), `${id}/${c}: conflict not symmetric`);
    }
    for (const [pname, rule] of Object.entries(m.params || {})) {
      assert.ok(["int", "number", "bool", "string", "enum"].includes(rule.type), `${id}.${pname}: bad type`);
      assert.ok("default" in rule, `${id}.${pname}: no default`);
      if (rule.type === "int" || rule.type === "number") {
        if (rule.min !== undefined) assert.ok(rule.default >= rule.min, `${id}.${pname}: default < min`);
        if (rule.max !== undefined) assert.ok(rule.default <= rule.max, `${id}.${pname}: default > max`);
      }
      if (rule.type === "enum") assert.ok(rule.values.includes(rule.default), `${id}.${pname}: default not in values`);
    }
    for (const [sname, slot] of Object.entries(m.slots || {})) {
      assert.ok(slot.sig && slot.max_lines > 0 && slot.default, `${id}.${sname}: incomplete slot def`);
    }
    for (const key of m.ar_strings || []) {
      assert.ok(AR_STRINGS[id] && AR_STRINGS[id][key] !== undefined, `missing Arabic string ${id}.${key}`);
    }
    assert.ok(Array.isArray(m.tests) && m.tests.length > 0, `${id}: no tests listed`);
    // size_kb is informational but must stay honest (within 50% or 3 KB)
    const actualKb = Buffer.byteLength(mod.source, "utf8") / 1024;
    assert.ok(
      Math.abs(actualKb - m.size_kb) <= Math.max(3, m.size_kb * 0.5),
      `${id}: size_kb ${m.size_kb} vs actual ${actualKb.toFixed(1)}`
    );
  }
});

test("every module source parses and registers under its manifest id", () => {
  for (const [id, mod] of reg) {
    new vm.Script(mod.source, { filename: `${id}.js` }); // syntax
    const registered = {};
    const sandbox = { registerKitModule: (rid, factory) => { registered[rid] = factory; }, window: {} };
    vm.createContext(sandbox);
    new vm.Script(`var registerKitModule = arguments_ => 0;`, { filename: "stub.js" }); // no-op warm
    vm.runInContext(mod.source, sandbox);
    assert.equal(Object.keys(registered)[0], id, `${id} registered as ${Object.keys(registered)[0]}`);
    assert.equal(typeof registered[id], "function");
  }
});
