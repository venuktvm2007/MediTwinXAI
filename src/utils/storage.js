/**
 * MediTwinXAI - Privacy-Conscious Local Storage Utilities
 *
 * Design principles:
 * - Never writes sensitive health details to URLs (hash/search params).
 * - Never logs report text or marker values to console.
 * - Supports Session-Only (in-memory) mode so users can opt out of local persistence.
 * - Scopes saved reports strictly by local profile ID.
 */

const SESSION_KEY = 'meditwinxai_active_session_v2';
const USERS_KEY = 'meditwinxai_local_users_v2';
const REPORTS_PREFIX = 'meditwinxai_reports_v2_';
const PRIVACY_PREF_KEY = 'meditwinxai_privacy_pref_v2';
const LANG_PREF_KEY = 'meditwinxai_lang_pref_v2';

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
    // Ignore storage errors safely
  }
}

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function getPrivacyPreferences() {
  try {
    const data = safeParse(window.localStorage.getItem(PRIVACY_PREF_KEY), {});
    return {
      sessionOnly: Boolean(data.sessionOnly),
    };
  } catch {
    return { sessionOnly: false };
  }
}

export function setPrivacyPreferences(prefs) {
  try {
    window.localStorage.setItem(
      PRIVACY_PREF_KEY,
      JSON.stringify({ sessionOnly: Boolean(prefs?.sessionOnly) })
    );
  } catch {
    // Storage unavailable (e.g. private browsing restrictions); fail silently without logging PII.
  }
}

export function loadActiveSession() {
  try {
    return safeParse(window.localStorage.getItem(SESSION_KEY), null);
  } catch {
    return null;
  }
}

export function saveActiveSession(user) {
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
      return;
    }
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email || '',
        isDemo: Boolean(user.isDemo),
        createdAt: user.createdAt,
      })
    );
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadLocalUsers() {
  try {
    const list = safeParse(window.localStorage.getItem(USERS_KEY), []);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveLocalUser(user) {
  try {
    const users = loadLocalUsers();
    const filtered = users.filter((u) => u.id !== user.id);
    filtered.unshift({
      id: user.id,
      name: user.name,
      email: user.email || '',
      isDemo: false,
      createdAt: user.createdAt,
    });
    window.localStorage.setItem(USERS_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors safely
  }
}

export function deleteLocalUserAccount(userId) {
  try {
    const users = loadLocalUsers().filter((u) => u.id !== userId);
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
    window.localStorage.removeItem(`${REPORTS_PREFIX}${userId}`);
    const active = loadActiveSession();
    if (active && active.id === userId) {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors safely
  }
}

export function loadUserReports(userId, sessionOnly = false) {
  if (!userId || sessionOnly) return null;
  try {
    const raw = window.localStorage.getItem(`${REPORTS_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = safeParse(raw, null);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveUserReports(userId, reports, sessionOnly = false) {
  if (!userId) return;
  try {
    if (sessionOnly) {
      window.localStorage.removeItem(`${REPORTS_PREFIX}${userId}`);
      return;
    }
    window.localStorage.setItem(`${REPORTS_PREFIX}${userId}`, JSON.stringify(reports));
  } catch {
    // Ignore quota errors safely
  }
}

export function clearUserReportsStorage(userId) {
  if (!userId) return;
  try {
    window.localStorage.removeItem(`${REPORTS_PREFIX}${userId}`);
  } catch {
    // Ignore storage errors safely
  }
}
