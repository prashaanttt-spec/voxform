/**
 * Builds a spoken confirmation sentence from extracted or entered form fields.
 * @param {Record<string, string|number|null|undefined>} fields
 * @returns {string}
 */
export function buildConfirmationSentence(fields = {}) {
  const parts = [];

  if (fields.fullName) {
    parts.push(`name ${fields.fullName}`);
  }
  if (fields.age !== null && fields.age !== undefined && fields.age !== '') {
    parts.push(`age ${fields.age}`);
  }
  if (fields.city) {
    parts.push(`city ${fields.city}`);
  }
  if (fields.phone) {
    parts.push(`phone ${fields.phone}`);
  }
  if (fields.email) {
    parts.push(`email ${fields.email}`);
  }
  if (fields.course) {
    parts.push(`course ${fields.course}`);
  }

  if (parts.length === 0) {
    return 'No details were found. Please try speaking or typing your details again.';
  }

  return `I filled ${parts.join(', ')}. Please review and confirm or correct any field.`;
}
