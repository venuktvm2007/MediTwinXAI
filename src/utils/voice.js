/**
 * MediTwinX AI - Client-Side Voice Utilities (Web Speech API)
 *
 * - Text-to-Speech (TTS) via window.speechSynthesis
 * - Speech-to-Text Dictation via SpeechRecognition / webkitSpeechRecognition
 * - Purely browser-local; gracefully reports unavailability if unsupported.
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

export function speakText(text, speechLang = 'en-US', { onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported()) {
    if (onError) onError('Text-to-speech is not supported in this browser.');
    return false;
  }

  stopSpeaking();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = speechLang;
  utterance.rate = 0.96;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices() || [];
  const exactVoice = voices.find((v) => v.lang.toLowerCase() === speechLang.toLowerCase());
  const prefixVoice = voices.find((v) =>
    v.lang.toLowerCase().startsWith(speechLang.split('-')[0].toLowerCase())
  );
  if (exactVoice || prefixVoice) {
    utterance.voice = exactVoice || prefixVoice;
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
