/**
 * MediTwinX AI - Client-Side Voice Utilities (Web Speech API)
 *
 * - Waits for asynchronous speechSynthesis.getVoices() loading (voiceschanged)
 * - Selects an exact or prefix-matched voice for the chosen language (e.g., ta-IN)
 * - Never silently falls back to an English voice for non-English scripts
 */

export function isSpeechSynthesisSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

function getVoicesAsync() {
  return new Promise((resolve) => {
    const existing = window.speechSynthesis.getVoices() || [];
    if (existing.length > 0) {
      resolve(existing);
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices() || []);
    };

    window.speechSynthesis.addEventListener('voiceschanged', finish);
    setTimeout(finish, 450);
  });
}

export async function speakText(text, speechLang = 'en-US', { onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported()) {
    if (onError) onError('Text-to-speech is not supported in this browser.');
    return false;
  }

  stopSpeaking();
  const voices = await getVoicesAsync();
  const langPrefix = speechLang.split('-')[0].toLowerCase();

  const exactVoice = voices.find((v) => v.lang.toLowerCase() === speechLang.toLowerCase());
  const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const chosenVoice = exactVoice || prefixVoice || null;

  if (!chosenVoice && langPrefix !== 'en') {
    if (onError) {
      onError(
        `No voice pack for "${speechLang}" is installed on this browser/Windows device. Text explanations are shown in your selected language; to hear ${speechLang} audio, add the language Speech pack in Windows Settings or use Google Chrome online voices.`
      );
    }
    return false;
  }

  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = speechLang;
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  if (chosenVoice) {
    utterance.voice = chosenVoice;
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };
  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = () => {
    if (onError) onError('Unable to play voice audio in this browser.');
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function startDictation(speechLang = 'en-US', { onResult, onEnd, onError } = {}) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    if (onError) onError('Voice dictation is not supported in this browser. Try Chrome or Edge.');
    return null;
  }

  const recognition = new SpeechRec();
  recognition.lang = speechLang;
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      if (event.results[i].isFinal) {
        transcript += `${event.results[i][0].transcript}\n`;
      }
    }
    if (transcript && onResult) {
      onResult(transcript);
    }
  };

  recognition.onerror = (event) => {
    if (onError) {
      const reason =
        event?.error === 'not-allowed'
          ? 'Microphone permission was denied. Please allow microphone access to dictate.'
          : 'Voice dictation encountered an audio error.';
      onError(reason);
    }
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  recognition.start();
  return recognition;
}
