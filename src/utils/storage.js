const LANG_PREF_KEY = 'meditwinxai_lang_pref_v2';

export function hasLanguagePreference() {
  try {
    return Boolean(window.localStorage.getItem(LANG_PREF_KEY));
  } catch {
    return false;
  }
}

export function getLanguagePreference() {
  try {
    return window.localStorage.getItem(LANG_PREF_KEY) || 'en';
  } catch {
    return 'en';
  }
}

export function setLanguagePreference(langCode) {
  try {
    window.localStorage.setItem(LANG_PREF_KEY, langCode || 'en');
  } catch {
    // Language choice is optional when browser storage is unavailable.
  }
}
