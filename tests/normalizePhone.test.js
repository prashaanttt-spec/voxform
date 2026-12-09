import { describe, it, expect } from 'vitest';
import { normalizeSpokenPhone } from '../src/normalizePhone.js';

describe('normalizeSpokenPhone', () => {
  it('normalizes a 10-digit number with spaces, dashes, or +91', () => {
    expect(normalizeSpokenPhone('+91 98765-43210')).toBe('9876543210');
    expect(normalizeSpokenPhone('098765 43210')).toBe('9876543210');
  });

  it('converts English spoken digits including zero and oh', () => {
    expect(normalizeSpokenPhone('nine eight seven six five four three two one oh')).toBe('9876543210');
    expect(normalizeSpokenPhone('eight zero zero five five five one two three four')).toBe('8005551234');
  });

  it('converts Hindi spoken digits', () => {
    expect(normalizeSpokenPhone('नौ आठ सात छह पांच चार तीन दो एक शून्य')).toBe('9876543210');
  });

  it('returns null for numbers not starting with 6-9', () => {
    expect(normalizeSpokenPhone('5876543210')).toBeNull();
    expect(normalizeSpokenPhone('1234567890')).toBeNull();
  });

  it('returns null for too-short, too-long, or non-string input', () => {
    expect(normalizeSpokenPhone('98765')).toBeNull();
    expect(normalizeSpokenPhone('98765432101')).toBeNull();
    expect(normalizeSpokenPhone(null)).toBeNull();
  });
});
