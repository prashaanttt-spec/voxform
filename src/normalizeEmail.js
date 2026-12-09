/**
 * Normalizes spoken email transcripts (English or Hindi) into a standard email address.
 * Returns null if the normalized result does not match a valid email shape.
 * @param {unknown} text
 * @returns {string|null}
 */
export function normalizeSpokenEmail(text) {
  if (typeof text !== 'string') {
    return null;
  }

  let normalized = text.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  normalized = normalized
    .replace(/\b(at the rate of|at the rate|at)\b/g, '@')
    .replace(/एट/g, '@')
    .replace(/\bdot\b/g, '.')
    .replace(/डॉट/g, '.')
    .replace(/\bunderscore\b/g, '_')
    .replace(/अंडरस्कोर/g, '_')
    .replace(/\b(dash|hyphen)\b/g, '-')
    .replace(/डैश/g, '-')
    .replace(/\s+/g, '')
    .replace(/\.{2,}/g, '.');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return null;
  }

  return normalized;
}
