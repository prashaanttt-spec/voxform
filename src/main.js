import { isSpeechSupported, startListening, stopListening, speak } from './speech.js';
import { extractFields } from './extract.js';
import { validateForm } from './validate.js';
import { buildConfirmationSentence } from './confirm.js';
import { normalizeSpokenEmail } from './normalizeEmail.js';

const FIELD_IDS = ['fullName', 'age', 'city', 'phone', 'email', 'course'];

const speakBtn = document.getElementById('speak-btn');
const extractBtn = document.getElementById('extract-btn');
const transcriptInput = document.getElementById('transcript-input');
const statusRegion = document.getElementById('status-region');
const fallbackNotice = document.getElementById('speech-fallback');
const form = document.getElementById('registration-form');

let isListening = false;

/**
 * Updates the aria-live status region.
 * @param {string} message
 */
function setStatus(message) {
  statusRegion.textContent = message;
}

/**
 * Returns the currently selected speech language tag.
 * @returns {string}
 */
function getSelectedLang() {
  const checked = document.querySelector('input[name="speech-lang"]:checked');
  return checked ? checked.value : 'en-IN';
}

/**
 * Updates the Speak button UI state.
 * @param {boolean} listening
 */
function setListeningState(listening) {
  isListening = listening;
  speakBtn.setAttribute('aria-pressed', String(listening));
  speakBtn.textContent = listening ? 'Stop' : 'Speak';
}

/**
 * Clears all field-level validation errors.
 */
function clearFieldErrors() {
  for (const id of FIELD_IDS) {
    const input = document.getElementById(id);
    const errorEl = document.getElementById(`${id}-error`);
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

/**
 * Displays validation errors on matching form inputs.
 * @param {Record<string, string>} errors
 */
function showFieldErrors(errors) {
  clearFieldErrors();
  let firstInvalid = null;

  for (const [id, message] of Object.entries(errors)) {
    const input = document.getElementById(id);
    const errorEl = document.getElementById(`${id}-error`);
    if (!input || !errorEl) continue;

    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${id}-error`);
    errorEl.textContent = message;
    errorEl.hidden = false;
    if (!firstInvalid) firstInvalid = input;
  }

  if (firstInvalid) {
    firstInvalid.focus();
  }
}

/**
 * Populates non-null extracted fields into the form.
 * @param {Record<string, string|number|null>} fields
 */
function fillForm(fields) {
  for (const id of FIELD_IDS) {
    let value = fields[id];
    if (id === 'email' && typeof value === 'string') {
      value = normalizeSpokenEmail(value) ?? value.trim();
    }
    if (value !== null && value !== undefined && value !== '') {
      const input = document.getElementById(id);
      input.value = String(value);
      input.classList.remove('is-autofilled');
      void input.offsetWidth;
      input.classList.add('is-autofilled');
    }
  }
}

/**
 * Collects current values from the form inputs.
 * @returns {Record<string, string>}
 */
function readFormValues() {
  const data = {};
  for (const id of FIELD_IDS) {
    data[id] = document.getElementById(id).value;
  }
  return data;
}

/**
 * Processes a transcript through the extraction API and updates the form.
 * @param {string} transcript
 */
async function handleTranscript(transcript) {
  const trimmed = transcript.trim();
  if (!trimmed) {
    setStatus('Please speak or type something before extracting.');
    return;
  }

  setStatus('Processing...');
  extractBtn.disabled = true;

  try {
    const fields = await extractFields(trimmed);
    clearFieldErrors();
    fillForm(fields);
    const confirmation = buildConfirmationSentence(fields);
    setStatus(`Form filled. ${confirmation}`);
    speak(confirmation, getSelectedLang());
  } catch (err) {
    setStatus(`Error: ${err.message}`);
  } finally {
    extractBtn.disabled = false;
  }
}

if (!isSpeechSupported()) {
  speakBtn.disabled = true;
  fallbackNotice.textContent = 'Voice input is not supported in this browser (such as Firefox). Please type your details in the box below.';
  fallbackNotice.hidden = false;
}

speakBtn.addEventListener('click', () => {
  if (isListening) {
    stopListening();
    setListeningState(false);
    setStatus('Stopped listening.');
    return;
  }

  const started = startListening({
    lang: getSelectedLang(),
    onResult: (transcript) => {
      transcriptInput.value = transcript;
      handleTranscript(transcript);
    },
    onError: (message) => {
      fallbackNotice.textContent = message;
      fallbackNotice.hidden = false;
      setStatus(`Error: ${message}`);
    },
    onEnd: () => {
      setListeningState(false);
    }
  });

  if (started) {
    setListeningState(true);
    setStatus('Listening...');
  }
});

extractBtn.addEventListener('click', () => {
  handleTranscript(transcriptInput.value);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = validateForm(readFormValues());

  if (!result.valid) {
    showFieldErrors(result.errors);
    setStatus('Please fix the highlighted form errors before submitting.');
    return;
  }

  clearFieldErrors();
  setStatus('Form submitted successfully. Thank you!');
  speak('Form submitted successfully. Thank you!', getSelectedLang());
});

form.addEventListener('reset', () => {
  clearFieldErrors();
  setStatus('Form cleared.');
});

const emailInput = document.getElementById('email');
emailInput.addEventListener('blur', () => {
  const normalized = normalizeSpokenEmail(emailInput.value);
  if (normalized) {
    emailInput.value = normalized;
  }
});
