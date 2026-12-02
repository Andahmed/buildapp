/**
 * Parameter resolution: manifest defaults <- template preset <- difficulty
 * preset <- spec.params.
 * Spec params are validated against the manifest (type + range); an unknown
 * param or an out-of-range value is an Arabic SpecError, never a silent clamp.
 */
import { presetFor } from "./difficulty.js";
import { SpecError } from "./spec.js";
import { registry } from "./registry.js";
import { templateFor } from "./data/templates.js";

function checkValue(id, key, rule, value) {
  const label = `${id}.${key}`;
  switch (rule.type) {
    case "int":
      if (!Number.isInteger(value)) throw new SpecError(`قيمة ${label} لازم تكون رقم صحيح.`, label);
      break;
    case "number":
      if (typeof value !== "number" || Number.isNaN(value)) throw new SpecError(`قيمة ${label} لازم تكون رقم.`, label);
      break;
    case "bool":
      if (typeof value !== "boolean") throw new SpecError(`قيمة ${label} لازم تكون true أو false.`, label);
      break;
    case "string":
      if (typeof value !== "string") throw new SpecError(`قيمة ${label} لازم تكون نص.`, label);
      if (rule.max_len && value.length > rule.max_len) {
        throw new SpecError(`قيمة ${label} أطول من ${rule.max_len} حرف.`, label);
      }
      break;
    case "enum":
      if (!(rule.values || []).includes(value)) throw new SpecError(`قيمة ${label} مش من القيم المتاحة.`, label);
      break;
    default:
      throw new SpecError(`نوع غير معروف في manifest: ${rule.type}`, label);
  }
  if ((rule.type === "int" || rule.type === "number") && rule.min !== undefined && value < rule.min) {
    throw new SpecError(`قيمة ${label} أقل من الحد الأدنى (${rule.min}).`, label);
  }
  if ((rule.type === "int" || rule.type === "number") && rule.max !== undefined && value > rule.max) {
    throw new SpecError(`قيمة ${label} أكبر من الحد الأقصى (${rule.max}).`, label);
  }
}

/** @returns {Object.<string, Object>} params per module id */
export function resolveParams(spec, order) {
  const reg = registry();
  const preset = presetFor(spec.genre, spec.difficulty);
  const template = templateFor(spec.genre, spec.template);
  const templateParams = (template && template.params) || {};
  const result = {};
  for (const id of order) {
    const rules = (reg.get(id).manifest.params) || {};
    const values = {};
    for (const [key, rule] of Object.entries(rules)) values[key] = rule.default;
    Object.assign(values, templateParams[id] || {});
    Object.assign(values, preset[id] || {});
    for (const [key, value] of Object.entries((spec.params || {})[id] || {})) {
      if (!rules[key]) throw new SpecError(`المعامل ${id}.${key} مش موجود في الموديول.`, `${id}.${key}`);
      values[key] = value;
    }
    for (const [key, rule] of Object.entries(rules)) checkValue(id, key, rule, values[key]);
    result[id] = values;
  }
  // spec.params for a module that is not in this build is a mistake, say so.
  for (const id of Object.keys(spec.params || {})) {
    if (!order.includes(id)) throw new SpecError(`طلبت تعديل معامل لموديول مش في البناء: ${id}.`, id);
  }
  return result;
}
