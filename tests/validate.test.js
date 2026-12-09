import { describe, it, expect } from 'vitest';
import {
  validateName,
  validateAge,
  validatePhone,
  validateEmail,
  validateCity,
  validateForm
} from '../src/validate.js';

describe('validateName', () => {
  it('accepts a valid full name', () => {
    expect(validateName('Rahul Sharma')).toEqual({
      valid: true,
      value: 'Rahul Sharma',
      error: null
    });
  });

  it('rejects an empty or whitespace-only name', () => {
    expect(validateName('').valid).toBe(false);
    expect(validateName('   ').valid).toBe(false);
  });
});

describe('validateAge', () => {
  it('accepts valid ages 18 and 119', () => {
    expect(validateAge(18)).toEqual({ valid: true, value: 18, error: null });
    expect(validateAge('119')).toEqual({ valid: true, value: 119, error: null });
  });

  it('rejects 0, 17, 120, and non-numeric strings', () => {
    expect(validateAge(0).valid).toBe(false);
    expect(validateAge(17).valid).toBe(false);
    expect(validateAge(120).valid).toBe(false);
    expect(validateAge('abc').valid).toBe(false);
    expect(validateAge(null).valid).toBe(false);
  });
});

describe('validatePhone', () => {
  it('accepts 10-digit Indian mobile numbers with +91 or spaces', () => {
    expect(validatePhone('9876543210')).toEqual({
      valid: true,
      value: '9876543210',
      error: null
    });
    expect(validatePhone('+91 98765 43210')).toEqual({
      valid: true,
      value: '9876543210',
      error: null
    });
    expect(validatePhone('98765-43210')).toEqual({
      valid: true,
      value: '9876543210',
      error: null
    });
  });

  it('rejects too-short numbers or invalid starting digits', () => {
    expect(validatePhone('98765').valid).toBe(false);
    expect(validatePhone('1234567890').valid).toBe(false);
  });
});

describe('validateEmail', () => {
  it('accepts a valid email and rejects invalid ones', () => {
    expect(validateEmail('rahul@example.com').valid).toBe(true);
    expect(validateEmail('not-an-email').valid).toBe(false);
  });
});

describe('validateCity', () => {
  it('accepts a valid city and rejects empty city', () => {
    expect(validateCity('Durg').valid).toBe(true);
    expect(validateCity('').valid).toBe(false);
  });
});

describe('validateForm', () => {
  it('validates a complete valid form', () => {
    const result = validateForm({
      fullName: 'Rahul Verma',
      age: 19,
      city: 'Durg',
      phone: '+91 9876543210',
      email: 'rahul@example.com',
      course: 'B.Tech'
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.values.phone).toBe('9876543210');
  });

  it('returns field errors when required fields are invalid', () => {
    const result = validateForm({
      fullName: '',
      age: 16,
      city: '',
      phone: '123',
      email: 'bad'
    });
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(['fullName', 'age', 'city', 'phone', 'email']);
  });
});
