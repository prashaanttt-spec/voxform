/**
 * Validates a full name.
 * @param {unknown} value
 * @returns {{valid: boolean, value: string, error: string|null}}
 */
export function validateName(value) {
  if (typeof value !== 'string' || value.trim().length < 2) {
    return { valid: false, value: '', error: 'Please enter a full name (at least 2 characters).' };
  }
  return { valid: true, value: value.trim(), error: null };
}

/**
 * Validates age (integer between 18 and 119).
 * @param {unknown} value
 * @returns {{valid: boolean, value: number|null, error: string|null}}
 */
export function validateAge(value) {
  if (value === null || value === undefined || value === '') {
    return { valid: false, value: null, error: 'Please enter your age.' };
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isInteger(num) || num < 18 || num > 119) {
    return { valid: false, value: null, error: 'Age must be a whole number between 18 and 119.' };
  }
  return { valid: true, value: num, error: null };
}

/**
 * Validates a 10-digit Indian mobile number (accepts optional +91, spaces, or hyphens).
 * @param {unknown} value
 * @returns {{valid: boolean, value: string, error: string|null}}
 */
export function validatePhone(value) {
  if (typeof value !== 'string') {
    return { valid: false, value: '', error: 'Please enter a 10-digit Indian mobile number.' };
  }
  const stripped = value.replace(/[\s-]/g, '').replace(/^\+91/, '');
  if (!/^[6-9]\d{9}$/.test(stripped)) {
    return { valid: false, value: '', error: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' };
  }
  return { valid: true, value: stripped, error: null };
}

/**
 * Validates an email address.
 * @param {unknown} value
 * @returns {{valid: boolean, value: string, error: string|null}}
 */
export function validateEmail(value) {
  if (typeof value !== 'string') {
    return { valid: false, value: '', error: 'Please enter a valid email address.' };
  }
  const trimmed = value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { valid: false, value: '', error: 'Please enter a valid email address.' };
  }
  return { valid: true, value: trimmed, error: null };
}

/**
 * Validates a city name.
 * @param {unknown} value
 * @returns {{valid: boolean, value: string, error: string|null}}
 */
export function validateCity(value) {
  if (typeof value !== 'string' || value.trim().length < 2) {
    return { valid: false, value: '', error: 'Please enter your city.' };
  }
  return { valid: true, value: value.trim(), error: null };
}

/**
 * Validates all form fields.
 * @param {Record<string, unknown>} fields
 * @returns {{valid: boolean, errors: Record<string, string>, values: Record<string, string|number|null>}}
 */
export function validateForm(fields = {}) {
  const results = {
    fullName: validateName(fields.fullName),
    age: validateAge(fields.age),
    city: validateCity(fields.city),
    phone: validatePhone(fields.phone),
    email: validateEmail(fields.email)
  };

  const errors = {};
  const values = {
    course: typeof fields.course === 'string' ? fields.course.trim() : ''
  };

  for (const [key, res] of Object.entries(results)) {
    values[key] = res.value;
    if (!res.valid && res.error) {
      errors[key] = res.error;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values
  };
}
