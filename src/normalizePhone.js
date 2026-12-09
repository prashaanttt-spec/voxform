const SPOKEN_DIGITS = {
  zero: '0',
  oh: '0',
  o: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  'शून्य': '0',
  'एक': '1',
  'दो': '2',
  'तीन': '3',
  'चार': '4',
  'पांच': '5',
  'पाँच': '5',
  'छह': '6',
  'छः': '6',
  'सात': '7',
  'आठ': '8',
  'नौ': '9'
};

/**
 * Normalizes spoken phone numbers (English or Hindi) into a 10-digit Indian mobile number.
 * Returns null if the result is not a valid 10-digit Indian mobile number starting with 6-9.
 * @param {unknown} text
 * @returns {string|null}
 */
export function normalizeSpokenPhone(text) {
  if (typeof text !== 'string') {
    return null;
  }

  let normalized = text.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const [word, digit] of Object.entries(SPOKEN_DIGITS)) {
    normalized = normalized.replace(new RegExp(`(^|\\s)${word}(?=\\s|$)`, 'g'), `$1${digit}`);
  }

  normalized = normalized.replace(/[\s-]+/g, '').replace(/^\+91/, '').replace(/^0/, '');

  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return null;
  }

  return normalized;
}
