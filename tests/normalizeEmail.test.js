import { describe, it, expect } from 'vitest';
import { normalizeSpokenEmail } from '../src/normalizeEmail.js';

describe('normalizeSpokenEmail', () => {
  it('converts English spoken "at" and "dot" into a valid email', () => {
    expect(normalizeSpokenEmail('rahul at gmail dot com')).toBe('rahul@gmail.com');
  });

  it('converts "at the rate" and "at the rate of"', () => {
    expect(normalizeSpokenEmail('rahul at the rate gmail dot com')).toBe('rahul@gmail.com');
    expect(normalizeSpokenEmail('rahul at the rate of outlook dot com')).toBe('rahul@outlook.com');
  });

  it('converts Hindi spoken words into symbols', () => {
    expect(normalizeSpokenEmail('rahul एट gmail डॉट com')).toBe('rahul@gmail.com');
    expect(normalizeSpokenEmail('rahul अंडरस्कोर 1 डैश 2 एट yahoo डॉट co डॉट in')).toBe('rahul_1-2@yahoo.co.in');
  });

  it('removes all spaces in the local part and collapses repeated dots', () => {
    expect(normalizeSpokenEmail('rahul sharma at gmail dot dot com')).toBe('rahulsharma@gmail.com');
  });

  it('lowercases uppercase input', () => {
    expect(normalizeSpokenEmail('RAHUL.SHARMA AT GMAIL DOT COM')).toBe('rahul.sharma@gmail.com');
  });

  it('returns null for invalid or non-string input', () => {
    expect(normalizeSpokenEmail('not an email')).toBeNull();
    expect(normalizeSpokenEmail('')).toBeNull();
    expect(normalizeSpokenEmail(null)).toBeNull();
  });
});
