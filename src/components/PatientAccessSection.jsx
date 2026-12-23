import React, { useEffect, useState } from 'react';
import { getTranslation } from '../data/i18n';
import { apiRequest, apiJson } from '../utils/api';

export default function PatientAccessSection({ language = 'en' }) {
  const [shares, setShares] = useState([]);
  const [events, setEvents] = useState([]);
  const [doctorEmail, setDoctorEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const p = getTranslation(language).portal;

  const refresh = async () => {
    const [result, audit] = await Promise.all([
      apiRequest('/api/shares'),
      apiRequest('/api/shares/audit'),
    ]);
    setShares(result.shares);
    setEvents(audit.events);
  };

  useEffect(() => {
    refresh().catch(() => setError(p.actionFailed));
  }, []);

  const grant = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/shares', apiJson('POST', { doctorEmail }));
      setDoctorEmail('');
      setNotice(p.grantAccess);
      await refresh();
    } catch (reason) {
      setError(reason.status === 404 ? p.noDoctorAccount : reason.status === 409 ? p.alreadyGranted : p.actionFailed);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (doctorId) => {
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/api/shares/${encodeURIComponent(doctorId)}`, { method: 'DELETE' });
      await refresh();
    } catch (reason) {
      setError(p.actionFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h1 className="text-xl font-bold text-slate-900">{p.sharingTitle}</h1>
        <p className="text-sm text-slate-600 mt-2">{p.sharingExplain}</p>
        <form onSubmit={grant} className="mt-5 flex flex-col sm:flex-row gap-3">
          <label htmlFor="doctor-email" className="sr-only">{p.doctorEmail}</label>
          <input id="doctor-email" type="email" required maxLength={254} value={doctorEmail} onChange={(event) => setDoctorEmail(event.target.value)} placeholder={p.doctorEmail} className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300" />
          <button type="submit" disabled={busy} className="px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold disabled:opacity-60">{p.grantAccess}</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
        {notice && <p role="status" className="mt-3 text-sm text-emerald-800">{notice}</p>}
      </header>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="font-bold text-slate-900">{p.activeDoctors}</h2>
        {shares.filter((share) => share.active).length === 0 ? (
          <p className="text-sm text-slate-600 mt-3">{p.noDoctors}</p>
        ) : (
          <ul className="divide-y divide-slate-200 mt-3">
            {shares.filter((share) => share.active).map((share) => (
              <li key={share.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{share.doctorName}</p>
                  <p className="text-sm text-slate-600">{share.doctorEmail}</p>
                  <p className="text-xs text-slate-500">{p.grantDate}: {new Date(share.grantedAt).toLocaleDateString(language)}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => revoke(share.doctorId)} className="px-3 py-2 rounded-lg border border-rose-200 text-rose-800 text-sm font-semibold disabled:opacity-60">{p.revoke}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="font-bold text-slate-900">{p.auditTitle}</h2>
        {events.length === 0 ? (
          <p className="text-sm text-slate-600 mt-3">{p.noDoctors}</p>
        ) : (
          <ul className="divide-y divide-slate-200 mt-3">
            {events.map((event, index) => (
              <li key={`${event.occurredAt}-${index}`} className="py-2 text-sm text-slate-700">
                <span className="font-semibold">{p[event.event === 'granted' ? 'accessGranted' : 'accessRevoked']}</span>
                {' · '}{event.doctorName || p.deletedDoctor}{event.doctorEmail ? ` (${event.doctorEmail})` : ''}
                <span className="block text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString(language)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
