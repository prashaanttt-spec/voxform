import { describe, it, expect } from 'vitest';
import { buildConfirmationSentence } from '../src/confirm.js';

describe('buildConfirmationSentence', () => {
  it('includes all provided fields in the confirmation sentence', () => {
    const sentence = buildConfirmationSentence({
      fullName: 'Rahul',
      age: 19,
      city: 'Durg',
      phone: '9876543210',
      email: 'rahul@example.com',
      course: 'BCA'
    });
    expect(sentence).toContain('name Rahul');
    expect(sentence).toContain('age 19');
    expect(sentence).toContain('city Durg');
    expect(sentence).toContain('phone 9876543210');
    expect(sentence).toContain('email rahul@example.com');
    expect(sentence).toContain('course BCA');
  });

  it('omits null or missing fields cleanly', () => {
    const sentence = buildConfirmationSentence({
      fullName: 'Asha',
      age: null,
      city: 'Raipur',
      phone: null,
      email: null,
      course: null
    });
    expect(sentence).toBe('I filled name Asha, city Raipur. Please review and confirm or correct any field.');
  });

  it('returns a helpful prompt when no fields are present', () => {
    const sentence = buildConfirmationSentence({
      fullName: null,
      age: null,
      city: null,
      phone: null,
      email: null,
      course: null
    });
    expect(sentence).toContain('No details were found');
  });
});
