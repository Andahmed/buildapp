/**
 * Free-text filter for user-typed names (design: "فلترة الأسماء والكلام
 * الحر", young users assumed, conservative settings). Normalization:
 * strip Arabic diacritics/tatweel, unify alef/ya/taa-marbuta forms,
 * collapse separators and repeated letters, then substring-match a
 * conservative Arabic + English blocklist. Also rejects links.
 */

const AR_DIACRITICS = /[ً-ْٰـ]/g;

function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(AR_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ؤئ]/g, "ء")
    .replace(/[^a-z؀-ۿ0-9]+/g, "")
    .replace(/(.)\1{2,}/g, "$1$1");
}

// Normalized blocklist. Strong profanity and slurs only; mild words stay
// allowed so ordinary team names never false-positive.
const BLOCKED = [
  // Arabic (normalized)
  "خرا", "خول", "شرموط", "قحب", "متناك", "منيوك", "عرص", "كسم", "طيز", "زب",
  "نيك", "لبوه", "ابن ال", "ياكلب", "عاهر", "زانيه",
  // English
  "fuck", "shit", "bitch", "whore", "slut", "nazi", "nigger", "porn", "sex",
  "dick", "pussy", "cock", "cunt", "hitler",
];

const LINK_HINTS = ["http", "www.", ".com", ".net", ".org", ".io", ".xyz"];

/** @returns {string|null} the matched blocked fragment, or null when clean */
export function findBadWord(text) {
  const n = normalize(text);
  if (!n) return null;
  for (const bad of BLOCKED) {
    if (n.includes(normalize(bad))) return bad;
  }
  const raw = String(text).toLowerCase();
  for (const hint of LINK_HINTS) {
    if (raw.includes(hint)) return hint;
  }
  return null;
}
