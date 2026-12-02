/**
 * Canonical JSON (sorted keys, no whitespace) + tiny hashes.
 * Used so the same GameSpec always produces the same bytes and the same seed.
 */

/** @param {unknown} value */
export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(value).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") + "}";
}

/** FNV-1a 32-bit hash of a string. Deterministic across runs and platforms. */
export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Seed for the in-game RNG: derived from the canonical spec, nothing else. */
export function seedForSpec(spec) {
  return fnv1a(canonicalJson(spec));
}
