import React, { useState } from 'react';
import { getTranslation, SUPPORTED_LANGUAGES } from '../data/i18n';
import BrandLogo from './BrandLogo';
import { SafetyNoticeBanner } from './SafetyNoticeBanner';

export default function AuthScreen({
  existingUsers = [],
  language = 'en',
  onChangeLanguage,
  onSignInLocal,
  onSelectExistingUser,
  onOpenDemo,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const t = getTranslation(language);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Please enter a display name (at least 2 characters) to create or open a local profile.');
      return;
    }
    setError('');
    onSignInLocal({ name: trimmed, email: email.trim() });
  };

  return (
    <div className="min-h-screen medical-bg flex flex-col">
      <SafetyNoticeBanner language={language} />

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-8 pt-4 flex justify-end">
        <label htmlFor="auth-lang-select" className="sr-only">
          Select language
        </label>
        <select
          id="auth-lang-select"
          value={language}
          onChange={(e) => onChangeLanguage && onChangeLanguage(e.target.value)}
          aria-label="Interface language"
          className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white/90 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
          {/* Left intro & Demo CTA */}
          <section className="lg:col-span-2 bg-gradient-to-br from-teal-700 via-sky-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <BrandLogo size="lg" />
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight">MediTwinX AI</h1>
                  <p className="text-xs text-sky-200">Educational Clinical Report Helper</p>
                </div>
              </div>

              <h2 className="text-2xl font-bold leading-snug mb-3">{t.auth.heroTitle}</h2>
              <p className="text-sm text-slate-200 leading-relaxed mb-6">{t.auth.heroSubtitle}</p>

              <div className="space-y-2.5 text-xs text-sky-100 bg-white/10 rounded-xl p-4 border border-white/15">
                <p className="font-semibold text-white">{t.auth.demoBoxTitle}</p>
                <p>{t.auth.demoBoxDesc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenDemo}
              className="mt-6 w-full py-3 px-4 rounded-xl bg-white text-slate-900 font-bold text-sm shadow-md hover:bg-sky-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-sky-800 transition cursor-pointer"
            >
              {t.auth.openDemo}
            </button>
          </section>

          {/* Right Local Sign-In Form */}
          <section className="lg:col-span-3 bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 mb-3">
                {t.auth.badge}
              </span>
              <h2 className="text-xl font-bold text-slate-900">{t.auth.signInTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.auth.signInDesc}</p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-semibold text-slate-800 mb-1">
                    {t.auth.displayName} <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Jordan Lee"
                    autoComplete="name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-800 mb-1">
                    {t.auth.emailOptional}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., student@university.edu"
                    autoComplete="email"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                  />
                </div>

                {error && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 transition cursor-pointer"
                >
                  {t.auth.continueLocal}
                </button>
              </form>

              {existingUsers.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-200">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                    Saved Local Profiles on This Browser
                  </h3>
                  <div className="space-y-2">
                    {existingUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => onSelectExistingUser(u)}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-left transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                          {u.email && <p className="text-xs text-slate-500">{u.email}</p>}
                        </div>
                        <span className="text-xs font-semibold text-sky-700">Open →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <p className="mt-6 text-[11px] text-slate-500 leading-relaxed">
              Educational prototype notice: Avoid uploading sensitive personal records on shared computers. You can delete individual reports or clear all browser data anytime from the Profile tab.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
