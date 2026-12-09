let activeRecognition = null;

/**
 * Returns the SpeechRecognition constructor if supported by the browser.
 * @returns {typeof SpeechRecognition | null}
 */
function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/**
 * Checks whether browser speech recognition is available.
 * @returns {boolean}
 */
export function isSpeechSupported() {
  return Boolean(getSpeechRecognition());
}

/**
 * Starts listening for speech in the given BCP-47 language tag.
 * @param {{lang?: string, onResult?: (text: string) => void, onError?: (message: string) => void, onEnd?: () => void}} options
 * @returns {boolean}
 */
export function startListening({ lang = 'en-IN', onResult, onError, onEnd } = {}) {
  const Recognition = getSpeechRecognition();
  if (!Recognition) {
    onError?.('Speech recognition is not supported in this browser. Please type your details below.');
    return false;
  }

  stopListening();

  const recognition = new Recognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    if (transcript.trim()) {
      onResult?.(transcript.trim());
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      onError?.('Microphone permission was denied. Please allow microphone access or type your details below.');
    } else if (event.error === 'no-speech') {
      onError?.('No speech was detected. Please try again.');
    } else {
      onError?.('Speech recognition encountered an error. Please try typing your details.');
    }
  };

  recognition.onend = () => {
    activeRecognition = null;
    onEnd?.();
  };

  activeRecognition = recognition;
  recognition.start();
  return true;
}

/**
 * Stops active speech recognition if running.
 */
export function stopListening() {
  if (activeRecognition) {
    activeRecognition.stop();
    activeRecognition = null;
  }
}

/**
 * Speaks text aloud using Web Speech Synthesis.
 * @param {string} text
 * @param {string} [lang='en-IN']
 */
export function speak(text, lang = 'en-IN') {
  if (!('speechSynthesis' in window) || !text) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  window.speechSynthesis.speak(utterance);
}
