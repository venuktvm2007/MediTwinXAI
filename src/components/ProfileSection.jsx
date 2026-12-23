import React, { useState } from 'react';
import { getTranslation, SUPPORTED_LANGUAGES } from '../data/i18n';

export default function ProfileSection({
  user,
  reports,
  language = 'en',
  onChangeLanguage,
  onUpdateProfile,
  onDeleteReport,
  onDeleteAllReports,
  onResetDemoData,
  onSignOut,
  onDeleteAccount,
}) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteAcct, setConfirmDeleteAcct] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileError, setProfileError] = useState('');
  const [profileNotice, setProfileNotice] = useState('');
  const t = getTranslation(language);
  const p = t.portal;

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t.profile.title}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${user?.isDemo ? 'bg-amber-100 text-amber-900 border-amber-200' : 'bg-teal-100 text-teal-900 border-teal-200'}`}>
                {user?.isDemo ? p.demoAccount : p[user?.role] || ''}
              </span>
            </div>
            <p className="text-sm text-slate-700 font-medium">{user?.name}</p>
            {user?.email && <p className="text-xs text-slate-500">{user.email}</p>}
          </div>
          <button type="button" onClick={onSignOut} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto">
            {t.profile.signOut}
          </button>
        </div>
      </section>

      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setProfileError('');
          setProfileNotice('');
          try {
            await onUpdateProfile({ name, email });
            setProfileNotice(p.profileSaved);
          } catch {
            setProfileError(p.profileError);
          }
        }}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900">{t.profile.title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-800 mb-1">{p.fullName}</label>
            <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
          </div>
          <div>
            <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-800 mb-1">{p.email}</label>
            <input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required autoComplete="email" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
          </div>
        </div>
        {profileError && <p role="alert" className="text-sm text-rose-800">{profileError}</p>}
        {profileNotice && <p role="status" className="text-sm text-emerald-800">{profileNotice}</p>}
        <button type="submit" className="px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold">{p.saveProfile}</button>
      </form>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.profile.whatStored}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900">{p.accountStorageTitle}</h3>
            <p>{p.accountStorageBody}</p>
          </div>
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
            <h3 className="font-bold text-teal-950">{p.accountProtectionTitle}</h3>
            <p className="text-teal-950">{p.accountProtectionBody}</p>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="profile-lang-select" className="text-sm font-bold text-slate-900 block">{t.profile.languagePref}</label>
            <p className="text-xs text-slate-600 mt-0.5">{p.languageHelp}</p>
          </div>
          <select id="profile-lang-select" value={language} onChange={(event) => onChangeLanguage(event.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 shrink-0">
            {SUPPORTED_LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>
        </div>
      </section>

      {user?.role === 'patient' && (
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">{p.manageReports} ({reports.length})</h2>
            <div className="flex flex-wrap items-center gap-2">
              {user?.isDemo && (
                <button type="button" onClick={onResetDemoData} className="px-3.5 py-2 rounded-xl border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-50">{p.resetDemoReports}</button>
              )}
              {reports.length > 0 && !confirmClearAll && (
                <button type="button" onClick={() => setConfirmClearAll(true)} className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50">{p.deleteAllReports}</button>
              )}
              {confirmClearAll && (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-rose-900">{p.clearAllQuestion}</span>
                  <button type="button" onClick={() => { onDeleteAllReports(); setConfirmClearAll(false); }} className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold">{p.confirm}</button>
                  <button type="button" onClick={() => setConfirmClearAll(false)} className="px-2 py-1 text-xs font-semibold text-slate-700">{p.cancel}</button>
                </div>
              )}
            </div>
          </div>
          {reports.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-xl border border-slate-200">{p.noReports}</p>
          ) : (
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
              {reports.map((report) => (
                <li key={report.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{report.title}</p>
                    <p className="text-xs text-slate-500">{p.date}: {report.reportDate || '—'} · {report.isFictionalDemo ? p.demoAccount : p.uploaded}</p>
                  </div>
                  <button type="button" onClick={() => onDeleteReport(report.id)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50">{p.deleteReport}</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {!user?.isDemo && (
        <section className="bg-white rounded-2xl border border-rose-200 p-5 sm:p-6 shadow-sm">
          <h2 className="font-bold text-rose-900">{p.accountDeleteTitle}</h2>
          <p className="text-sm text-slate-600 mt-2">{p.accountDeleteBody}</p>
          <div className="pt-4">
            {!confirmDeleteAcct ? (
              <button type="button" onClick={() => setConfirmDeleteAcct(true)} className="text-xs font-semibold text-rose-700 hover:underline">{p.deleteAccount}</button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={onDeleteAccount} className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold">{p.confirmDeleteAccount}</button>
                <button type="button" onClick={() => setConfirmDeleteAcct(false)} className="text-xs font-semibold text-slate-600">{p.cancel}</button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
