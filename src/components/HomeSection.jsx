import React from 'react';
import { getTranslation } from '../data/i18n';
import BrandLogo from './BrandLogo';

export default function HomeSection({
  user,
  reportsCount,
  trendCount,
  language = 'en',
  onNavigate,
}) {
  const t = getTranslation(language);

  const quickCards = [
    {
      id: 'upload',
      title: t.nav.upload,
      desc: 'Upload a lab PDF or photo, run client-side OCR, dictate or edit text, and review values.',
      accent: 'bg-sky-50 border-sky-200 text-sky-900',
      cta: 'Open Upload →',
    },
    {
      id: 'twin',
      title: t.nav.twin || 'Digital Twin',
      desc: 'Explore the educational Digital Virtual Twin simulation and future healthcare informatics roadmap.',
      accent: 'bg-teal-50 border-teal-200 text-teal-900',
      cta: 'Open Digital Twin →',
    },
    {
      id: 'history',
      title: t.nav.history,
      desc: `Browse ${reportsCount} saved report${reportsCount === 1 ? '' : 's'} and ${trendCount} multi-date trend chart${trendCount === 1 ? '' : 's'}.`,
      accent: 'bg-cyan-50 border-cyan-200 text-cyan-900',
      cta: 'Open History →',
    },
    {
      id: 'overview',
      title: t.nav.overview,
      desc: 'Check key summary numbers, latest report findings, and privacy boundaries at a glance.',
      accent: 'bg-slate-50 border-slate-200 text-slate-900',
      cta: 'Open Overview →',
    },
  ];

  const pipeline = [
    { step: '01', title: 'Upload or Dictate', desc: 'Import a PDF/image or dictate notes in 5 supported languages.' },
    { step: '02', title: 'Review & Correct', desc: 'Inspect OCR text side-by-side with your image before analysis.' },
    { step: '03', title: 'Range Comparison', desc: 'Compare values strictly against ranges printed on the report.' },
    { step: '04', title: 'Explain, Listen & Track', desc: 'Read or listen to plain-language notes and view dated trends.' },
  ];

  return (
    <div className="space-y-6">
      {/* Home Hero Card */}
      <section className="bg-gradient-to-br from-teal-800 via-sky-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <BrandLogo size="lg" />
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-teal-200 border border-white/20">
                  Final-Year Educational Project
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                  {t.home?.heroTitle || 'MediTwinX AI — Your Medical Report Hub'}
                </h1>
              </div>
            </div>
            <p className="text-sm text-sky-100 leading-relaxed">
              {t.home?.heroDesc ||
                'Organize laboratory reports, verify extracted OCR text, listen to plain-language summaries in multiple languages, and explore an educational Digital Virtual Twin.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-bold hover:bg-sky-50 cursor-pointer"
              >
                {t.overview.uploadCta}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('twin')}
                className="px-4 py-2.5 rounded-xl bg-teal-600/80 border border-teal-400/40 text-white text-sm font-semibold hover:bg-teal-600 cursor-pointer"
              >
                {t.home?.openTwin || 'Explore Digital Virtual Twin'}
              </button>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-2xl p-4 sm:p-5 border border-white/15 text-xs space-y-2 lg:w-72 shrink-0">
            <p className="font-bold uppercase tracking-wider text-teal-200">Active Workspace</p>
            <p className="text-sm font-bold text-white">{user?.name}</p>
            <p className="text-sky-100">
              {user?.isDemo ? 'Fictional Demo Account (Sample Data)' : 'Local Browser Profile'}
            </p>
            <div className="pt-2 border-t border-white/15 flex justify-between text-sky-100">
              <span>Reports: <strong className="text-white">{reportsCount}</strong></span>
              <span>Trends: <strong className="text-white">{trendCount}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Feature Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onNavigate(card.id)}
            className={`text-left rounded-2xl border p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 cursor-pointer bg-white/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600`}
          >
            <div className="space-y-2">
              <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg border ${card.accent}`}>
                {card.title}
              </span>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
            <span className="text-xs font-bold text-sky-700">{card.cta}</span>
          </button>
        ))}
      </section>

      {/* 4-Step Pipeline */}
      <section className="bg-white/95 rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">How MediTwinX AI Works</h2>
          <p className="text-xs text-slate-500">
            Transparent, human-in-the-loop workflow built for clinical literacy and safety.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pipeline.map((item) => (
            <div key={item.step} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-mono font-extrabold text-sky-700">STEP {item.step}</span>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
