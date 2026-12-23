const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
import { DEMO_REPORTS } from '../data/demoData';

const STATIC_SESSION_KEY = 'meditwinxai_static_session_v1';
const STATIC_REPORTS_KEY = 'meditwinxai_static_reports_v1';
const STATIC_PROFILE_KEY = 'meditwinxai_static_profile_v1';
const STATIC_SHARES_KEY = 'meditwinxai_static_shares_v1';
const STATIC_AUDIT_KEY = 'meditwinxai_static_audit_v1';
const STATIC_NOTES_KEY = 'meditwinxai_static_notes_v1';

export const isStaticDemo = () =>
  import.meta.env.VITE_STATIC_DEMO === 'true'
  || window.location.hostname.endsWith('github.io');

function readJson(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Browser storage can be unavailable in restricted browsing modes.
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function staticUser(role = 'patient') {
  if (role === 'doctor') {
    return {
      id: 'static-doctor',
      name: 'Dr. Demo (Fictional)',
      email: 'doctor.demo@meditwinxai.example',
      role: 'doctor',
      isDemo: true,
    };
  }
  const profile = readJson(STATIC_PROFILE_KEY, null);
  return {
    id: 'static-patient',
    name: profile?.name || 'Alex Rivera (Fictional Demo)',
    email: 'patient.demo@meditwinxai.example',
    role: 'patient',
    isDemo: true,
  };
}

function seedReports() {
  const existing = readJson(STATIC_REPORTS_KEY, null);
  if (existing) return existing;
  const demoData = clone(DEMO_REPORTS);
  writeJson(STATIC_REPORTS_KEY, demoData);
  return demoData;
}

function staticReports() {
  return readJson(STATIC_REPORTS_KEY, seedReports());
}

function staticHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

async function staticApiRequest(path, options = {}) {
  await Promise.resolve();
  const method = (options.method || 'GET').toUpperCase();
  let body = {};
  if (options.body) {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  if (path === '/api/me') {
    const role = readJson(STATIC_SESSION_KEY, null);
    return role ? { user: staticUser(role), expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() } : staticHttpError(401, 'Sign in required.');
  }
  if (path === '/api/auth/demo') {
    writeJson(STATIC_SESSION_KEY, body.role || 'patient');
    if (!readJson(STATIC_REPORTS_KEY, null)) seedReports();
    if ((body.role || 'patient') === 'doctor') {
      const shares = readJson(STATIC_SHARES_KEY, []);
      if (!shares.some((share) => share.active)) {
        const grantedAt = new Date().toISOString();
        writeJson(STATIC_SHARES_KEY, [{
          id: 'static-demo-share',
          doctorId: 'static-doctor',
          doctorName: 'Dr. Demo (Fictional)',
          doctorEmail: 'doctor.demo@meditwinxai.example',
          grantedAt,
          active: true,
        }, ...shares]);
      }
    }
    return { user: staticUser(body.role || 'patient'), expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() };
  }
  if (path === '/api/auth/register' || path === '/api/auth/login') {
    const role = body.role || 'patient';
    writeJson(STATIC_SESSION_KEY, role);
    if (role === 'patient' && body.name) writeJson(STATIC_PROFILE_KEY, { name: body.name });
    if (!readJson(STATIC_REPORTS_KEY, null)) seedReports();
    return { user: staticUser(role), expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() };
  }
  if (path === '/api/auth/logout') {
    window.localStorage.removeItem(STATIC_SESSION_KEY);
    return {};
  }
  if (path === '/api/auth/password/request') return {};
  if (path === '/api/auth/password/reset') return {};

  if (path === '/api/profile' && method === 'PATCH') {
    const profile = readJson(STATIC_PROFILE_KEY, {});
    const next = { ...profile, ...body };
    writeJson(STATIC_PROFILE_KEY, next);
    return { user: staticUser('patient') };
  }
  if (path === '/api/account' && method === 'DELETE') {
    [STATIC_SESSION_KEY, STATIC_REPORTS_KEY, STATIC_PROFILE_KEY, STATIC_SHARES_KEY, STATIC_AUDIT_KEY, STATIC_NOTES_KEY]
      .forEach((key) => window.localStorage.removeItem(key));
    return {};
  }

  if (path === '/api/reports') {
    if (method === 'GET') return { reports: staticReports() };
    if (method === 'DELETE') {
      writeJson(STATIC_REPORTS_KEY, []);
      return {};
    }
    if (method === 'POST') {
      const report = {
        ...body,
        id: `static-report-${Date.now()}`,
        uploadedAt: new Date().toISOString(),
        isFictionalDemo: true,
        notes: [],
      };
      const next = [report, ...staticReports()];
      writeJson(STATIC_REPORTS_KEY, next);
      return { report };
    }
  }
  if (path.startsWith('/api/reports/') && method === 'DELETE') {
    const reportId = decodeURIComponent(path.split('/').pop());
    writeJson(STATIC_REPORTS_KEY, staticReports().filter((report) => report.id !== reportId));
    return {};
  }
  if (path === '/api/demo/reset' && method === 'POST') {
    const restored = clone(DEMO_REPORTS);
    writeJson(STATIC_REPORTS_KEY, restored);
    return { reports: restored };
  }

  if (path === '/api/shares') {
    if (method === 'GET') return { shares: readJson(STATIC_SHARES_KEY, []) };
    if (method === 'POST') {
      const shares = readJson(STATIC_SHARES_KEY, []);
      const doctorEmail = body.doctorEmail?.trim().toLower();
      if (doctorEmail !== 'doctor.demo@meditwinxai.example') staticHttpError(404, 'Doctor account not found.');
      if (shares.some((share) => share.active && share.doctorEmail === doctorEmail)) staticHttpError(409, 'Already granted.');
      const share = {
        id: `static-share-${Date.now()}`,
        doctorId: 'static-doctor',
        doctorName: 'Dr. Demo (Fictional)',
        doctorEmail,
        grantedAt: new Date().toISOString(),
        active: true,
      };
      writeJson(STATIC_SHARES_KEY, [share, ...shares]);
      const audit = readJson(STATIC_AUDIT_KEY, []);
      writeJson(STATIC_AUDIT_KEY, [{ event: 'granted', doctorName: share.doctorName, doctorEmail, occurredAt: share.grantedAt }, ...audit]);
      return { share };
    }
  }
  if (path.startsWith('/api/shares/') && method === 'DELETE') {
    const doctorId = decodeURIComponent(path.split('/').pop());
    const shares = readJson(STATIC_SHARES_KEY, []);
    const revoked = shares.find((share) => share.doctorId === doctorId);
    writeJson(STATIC_SHARES_KEY, shares.map((share) => share.doctorId === doctorId ? { ...share, active: false, revokedAt: new Date().toISOString() } : share));
    if (revoked) {
      const audit = readJson(STATIC_AUDIT_KEY, []);
      writeJson(STATIC_AUDIT_KEY, [{ event: 'revoked', doctorName: revoked.doctorName, doctorEmail: revoked.doctorEmail, occurredAt: new Date().toISOString() }, ...audit]);
    }
    return {};
  }
  if (path === '/api/shares/audit') return { events: readJson(STATIC_AUDIT_KEY, []) };

  if (path === '/api/patients') {
    const shares = readJson(STATIC_SHARES_KEY, []);
    const granted = shares.some((share) => share.active);
    return { patients: granted ? [staticUser('patient')] : [] };
  }
  if (/^\/api\/patients\/[^/]+\/reports$/.test(path)) {
    return { reports: staticReports().map((report) => ({ ...report, notes: readJson(STATIC_NOTES_KEY, {})[report.id] || [] })) };
  }
  const noteMatch = path.match(/^\/api\/patients\/[^/]+\/reports\/([^/]+)\/notes$/);
  if (noteMatch && method === 'POST') {
    const reportId = decodeURIComponent(noteMatch[1]);
    const notes = readJson(STATIC_NOTES_KEY, {});
    const reportNotes = notes[reportId] || [];
    reportNotes.push({
      id: `static-note-${Date.now()}`,
      body,
      author: 'Dr. Demo (Fictional)',
      createdAt: new Date().toISOString(),
    });
    writeJson(STATIC_NOTES_KEY, { ...notes, [reportId]: reportNotes });
    return { ok: true };
  }

  staticHttpError(404, 'This API action is not available in static demo mode.');
}

export async function apiRequest(path, options = {}) {
  if (isStaticDemo()) {
    return staticApiRequest(path, options);
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/api/auth/')) {
      window.dispatchEvent(new Event('meditwinx:session-expired'));
    }
    const error = new Error(data.error || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const apiJson = (method, body) => ({
  method,
  body: JSON.stringify(body),
});
