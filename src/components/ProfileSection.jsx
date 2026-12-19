import React, { useState } from 'react';
import { getTranslation, SUPPORTED_LANGUAGES } from '../data/i18n';

export default function ProfileSection({
  user,
  reports,
  sessionOnly,
  language = 'en',
  onChangeLanguage,
  onToggleSessionOnly,
  onDeleteReport,
  onDeleteAllReports,
  onResetDemoData,
  onSignOut,
  onDeleteAccount,
}) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteAcct, setConfirmDeleteAcct] = useState(false);
  const t = getTranslation(language);

  return (
    <div className="space-y-6">
      {/* Account Summary */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {t.profile.title}
              </h1>
              {user?.isDemo ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  Demo Account
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-900 border border-teal-200">
                  Local Profile
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 font-medium">{user?.name}</p>
            {user?.email && <p className="text-xs text-slate-500">{user.email}</p>}
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 cursor-pointer self-start sm:self-auto"
          >
            {t.profile.signOut}
          </button>
        </div>
      </section>

      {/* What is Stored & Privacy Safeguards */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.profile.whatStored}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900">Stored Locally in Your Browser</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Your local display name and optional email</li>
              <li>Report titles, dates, and reviewed report text</li>
              <li>Parsed measurements, units, and stated reference ranges</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
            <h3 className="font-bold text-teal-950">Privacy Protections</h3>
            <ul className="list-disc list-inside space-y-1 text-teal-950">
              <li>No report text or measurements are sent to a backend database</li>
              <li>Sensitive report details are never placed in URLs or console logs</li>
              <li>Original PDF/image binary files are not stored after text extraction</li>
            </ul>
          </div>
        </div>

        {/* Language & Voice Preference */}
        <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="profile-lang-select" className="text-sm font-bold text-slate-900 block">
              {t.profile.languagePref}
            </label>
            <p className="text-xs text-slate-600 mt-0.5">
              Changes dashboard labels, safety notice, voice read-aloud, and voice dictation language.
            </p>
          </div>
          <select
            id="profile-lang-select"
            value={language}
            onChange={(e) => onChangeLanguage && onChangeLanguage(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer shrink-0"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Session-Only Mode Toggle */}
        <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Session-Only Memory Mode (Do Not Persist Reports)
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              When enabled, uploaded reports stay only in temporary tab memory and are cleared when you refresh or close the browser tab.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sessionOnly}
            onClick={() => onToggleSessionOnly(!sessionOnly)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
              sessionOnly
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
            }`}
          >
            {sessionOnly ? 'Session-Only: ON' : 'Session-Only: OFF'}
          </button>
        </div>
      </section>

      {/* Manage & Delete Stored Reports */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Manage Stored Reports ({reports.length})
            </h2>
            <p className="text-xs text-slate-500">
              Delete individual reports or clear all stored report data from this browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user?.isDemo && (
              <button
                type="button"
                onClick={onResetDemoData}
                className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
              >
                Reset Fictional Demo Reports
              </button>
            )}

            {reports.length > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
              >
                Delete All Reports
              </button>
            )}

            {confirmClearAll && (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                <span className="text-xs font-semibold text-rose-900">Clear all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllReports();
                    setConfirmClearAll(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Yes, Delete All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {reports.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-xl border border-slate-200">
            No reports are currently stored in this profile.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
            {reports.map((r) => (
              <li
                key={r.id}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{r.title}</p>
                  <p className="text-xs text-slate-500">
                    Date: {r.reportDate || 'Undated'} • {r.isFictionalDemo ? 'Fictional Demo' : 'Uploaded'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReport(r.id)}
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 self-start sm:self-auto cursor-pointer"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        {!user?.isDemo && (
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Want to remove this local profile and all its saved reports permanently?
            </p>
            {!confirmDeleteAcct ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteAcct(true)}
                className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Delete Local Profile
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDeleteAccount(user.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Delete Profile
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAcct(false)}
                  className="text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
