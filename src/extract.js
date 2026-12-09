/**
 * Sends a transcript to the Netlify extract function and returns parsed fields.
 * @param {string} transcript
 * @returns {Promise<Record<string, string|number|null>>}
 */
export async function extractFields(transcript) {
  const response = await fetch('/.netlify/functions/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ transcript })
  });

  const data = await response.json().catch((err) => {
    console.error('Failed to parse extract response JSON:', err.message, 'Status:', response.status);
    return {};
  });

  if (!response.ok || !data.fields) {
    console.error('Extract endpoint error:', response.status, data.error || 'Missing fields');
    throw new Error(data.error || 'Could not extract form fields.');
  }

  return data.fields;
}
