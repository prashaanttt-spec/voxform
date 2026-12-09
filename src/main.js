import { isSpeechSupported, startListening, stopListening, speak } from './speech.js';
import { extractFields } from './extract.js';
import { validateForm } from './validate.js';
import { buildConfirmationSentence } from './confirm.js';
import { normalizeSpokenEmail } from './normalizeEmail.js';
import { normalizeSpokenPhone } from './normalizePhone.js';

const FIELD_IDS = ['fullName', 'age', 'city', 'phone', 'email', 'course'];

const speakBtn = document.getElementById('speak-btn');
const speakLabel = document.getElementById('speak-label');
const soundWave = document.getElementById('sound-wave');
const extractBtn = document.getElementById('extract-btn');
const transcriptInput = document.getElementById('transcript-input');
const liveTranscript = document.getElementById('live-transcript');
const statusRegion = document.getElementById('status-region');
const fallbackNotice = document.getElementById('speech-fallback');
const form = document.getElementById('registration-form');
const progressBar = document.getElementById('form-progress');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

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
 * Updates the Speak button and hero sound-wave UI state.
 * @param {boolean} listening
 */
function setListeningState(listening) {
  isListening = listening;
  speakBtn.setAttribute('aria-pressed', String(listening));
  speakLabel.textContent = listening ? 'Listening… tap to stop' : 'Tap to speak';
  soundWave.classList.toggle('is-listening', listening);
}

/**
 * Updates the form completion progressbar and valid field checkmarks.
 */
function updateProgress() {
  let filled = 0;
  for (const id of FIELD_IDS) {
    const input = document.getElementById(id);
    const fieldWrap = input.closest('.form-field');
    const hasValue = input.value.trim().length > 0;
    const isInvalid = input.getAttribute('aria-invalid') === 'true';
    if (hasValue) filled += 1;
    if (fieldWrap) {
      fieldWrap.classList.toggle('is-valid', hasValue && !isInvalid);
    }
  }
  progressBar.setAttribute('aria-valuenow', String(filled));
  progressText.textContent = `${filled} of ${FIELD_IDS.length} fields filled`;
  progressFill.style.width = `${(filled / FIELD_IDS.length) * 100}%`;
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

  updateProgress();
  if (firstInvalid) {
    firstInvalid.focus();
  }
}

/**
 * Populates non-null extracted fields into the form with a staggered highlight.
 * @param {Record<string, string|number|null>} fields
 */
function fillForm(fields) {
  let delayIndex = 0;
  for (const id of FIELD_IDS) {
    let value = fields[id];
    if (id === 'email' && typeof value === 'string') {
      value = normalizeSpokenEmail(value) ?? value.trim();
    }
    if (id === 'phone' && typeof value === 'string') {
      value = normalizeSpokenPhone(value) ?? value.trim();
    }
    if (value !== null && value !== undefined && value !== '') {
      const input = document.getElementById(id);
      input.value = String(value);
      input.style.animationDelay = `${delayIndex * 70}ms`;
      input.classList.remove('is-autofilled');
      requestAnimationFrame(() => input.classList.add('is-autofilled'));
      delayIndex += 1;
    }
  }
  updateProgress();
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

  liveTranscript.textContent = trimmed;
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

document.querySelectorAll('.chip-btn').forEach((chip) => {
  chip.addEventListener('click', () => {
    const sample = chip.getAttribute('data-sample') || '';
    transcriptInput.value = sample;
    liveTranscript.textContent = sample;
    transcriptInput.focus();
  });
});

extractBtn.addEventListener('click', () => {
  handleTranscript(transcriptInput.value);
});

for (const id of FIELD_IDS) {
  document.getElementById(id).addEventListener('input', updateProgress);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = validateForm(readFormValues());

  if (!result.valid) {
    showFieldErrors(result.errors);
    setStatus('Please fix the highlighted form errors before submitting.');
    return;
  }

  clearFieldErrors();
  updateProgress();
  setStatus('Form submitted successfully. Thank you!');
  speak('Form submitted successfully. Thank you!', getSelectedLang());
});

form.addEventListener('reset', () => {
  clearFieldErrors();
  setTimeout(updateProgress, 0);
  setStatus('Form cleared.');
});

/**
 * Attaches a blur listener that normalizes an input value when valid.
 * @param {string} id
 * @param {(val: string) => string|null} normalizer
 */
function attachBlurNormalizer(id, normalizer) {
  const input = document.getElementById(id);
  input.addEventListener('blur', () => {
    const normalized = normalizer(input.value);
    if (normalized) {
      input.value = normalized;
      updateProgress();
    }
  });
}

attachBlurNormalizer('email', normalizeSpokenEmail);
attachBlurNormalizer('phone', normalizeSpokenPhone);
