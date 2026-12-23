import React, { useState } from 'react';
import { getTranslation, SUPPORTED_LANGUAGES } from '../data/i18n';
import BrandLogo from './BrandLogo';
import { SafetyNoticeBanner } from './SafetyNoticeBanner';

export default function Navbar({
  activeTab,
  onChangeTab,
  user,
  language = 'en',
  onChangeLanguage,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getTranslation(language);
  const p = t.portal;

  const navItems = user?.role === 'doctor'
    ? [{ id: 'doctor', label: t.nav.doctorPortal }, { id: 'profile', label: t.nav.profile }]
    : [
        { id: 'home', label: t.nav.home },
        { id: 'overview', label: t.nav.overview },
        { id: 'twin', label: t.nav.twin },
        { id: 'upload', label: t.nav.upload },
        { id: 'history', label: t.nav.history },
        { id: 'sharing', label: t.nav.sharing },
        { id: 'profile', label: t.nav.profile },
      ];

  const handleSelect = (id) => {
    onChangeTab(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <SafetyNoticeBanner compact language={language} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleSelect(user?.role === 'doctor' ? 'doctor' : 'home')}
            className="flex items-center gap-2.5 text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 cursor-pointer"
          >
            <BrandLogo />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">
                  MediTwinX <span className="text-sky-700">AI</span>
                </span>
                <span className="hidden lg:inline-block text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {p.educational}
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label={p.dashboardSections} className="hidden md:flex items-center gap-1" role="tablist">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    active
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Language Switcher, Account Status & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <label htmlFor="header-lang-select" className="sr-only">
              {p.languageSelection}
            </label>
            <select
              id="header-lang-select"
              value={language}
              onChange={(e) => onChangeLanguage && onChangeLanguage(e.target.value)}
              aria-label={p.interfaceLanguage}
              className="px-2 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            {user?.isDemo ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true"></span>
                <span>{p.demoAccount}</span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                <span className="w-2 h-2 rounded-full bg-teal-600" aria-hidden="true"></span>
                <span>{p.serverAccount}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={p.navigationMenu}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label={p.dashboardSections}
            className="md:hidden py-3 border-t border-slate-200 flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
