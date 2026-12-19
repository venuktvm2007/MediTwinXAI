import React from 'react';
import { getTranslation } from '../data/i18n';
import { UrgentWarningCard } from './SafetyNoticeBanner';

export default function OverviewSection({
  user,
  reports,
  trendSeriesList,
  sessionOnly,
  language = 'en',
  onNavigate,
  onViewReport,
}) {
  const t = getTranslation(language);
  const sorted = [...reports].sort((a, b) =>
    (b.reportDate || b.uploadedAt || '').localeCompare(a.reportDate || a.uploadedAt || '')
  );
  const latestReport = sorted[0] || null;

  const urgentInAny = sorted.find((r) => r.analysis?.urgentCheck?.hasUrgentWarning);
  const totalMeasurements = reports.reduce(
    (sum, r) => sum + (r.analysis?.measurements?.length || 0),
    0
  );
  const latestOutOfRange = latestReport
    ? latestReport.analysis.counts.below + latestReport.analysis.counts.above
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {t.overview.welcome}, {user?.name}
              </h1>
              {user?.isDemo && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  {t.overview.demoBadge}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              {t.overview.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 transition cursor-pointer"
            >
              {t.overview.uploadCta}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 transition cursor-pointer"
            >
              {t.overview.historyCta}
            </button>
          </div>
        </div>
      </section>

      {urgentInAny && (
        <UrgentWarningCard matchedPhrases={urgentInAny.analysis.urgentCheck.matchedPhrases} />
      )}

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Dashboard summary metrics">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.overview.storedReports}
          </p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{reports.length}</p>
          <p className="text-xs text-slate-500 mt-1">
            {sessionOnly ? 'In memory (Session-only)' : 'Saved locally in browser'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.overview.extractedMeasurements}
          </p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{totalMeasurements}</p>
          <p className="text-xs text-slate-500 mt-1">Across all active reports</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.overview.latestOutside}
          </p>
          <p
            className={`text-3xl font-extrabold mt-1 ${
              latestOutOfRange > 0 ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {latestReport ? latestOutOfRange : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {latestReport
              ? `Based on ${latestReport.reportDate || 'undated report'}`
              : 'Upload a report to inspect'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.overview.trendableMarkers}
          </p>
          <p className="text-3xl font-extrabold text-sky-700 mt-1">
            {trendSeriesList.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Requires 2+ dated results
          </p>
        </div>
      </section>

      {/* Latest Report Snapshot OR Empty State */}
      {latestReport ? (
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Most Recent Report
                </span>
                {latestReport.isFictionalDemo && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    Fictional Demo
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{latestReport.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Date: {latestReport.reportDate || 'Not stated'} •{' '}
                {latestReport.analysis.counts.total} measurements extracted
              </p>
            </div>
            <button
              type="button"
              onClick={() => onViewReport(latestReport.id)}
              className="px-4 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-800 text-sm font-semibold hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 transition cursor-pointer self-start sm:self-auto"
            >
              Open Full Report Breakdown →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Report Findings (Document)
              </p>
              <ul className="space-y-1 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                {latestReport.analysis.reportFindings.bullets.slice(0, 3).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-900 mb-1.5">
                AI-Generated Educational Summary
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {latestReport.analysis.aiExplanations.summary}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">No Reports Saved Yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Upload a PDF or lab image—or try the fictional OCR test image—to review extracted text and view a plain-language educational breakdown.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
          >
            Upload Your First Report
          </button>
        </section>
      )}

      {/* Privacy & Educational Scope Card */}
      <section className="bg-slate-100/80 rounded-2xl border border-slate-200 p-5 text-xs sm:text-sm text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-bold text-slate-900">Privacy &amp; Educational Prototype Boundaries</p>
          <p className="text-xs text-slate-600">
            Reports stay locally inside your browser ({sessionOnly ? 'temporary session memory' : 'localStorage'}). MediTwinX AI does not diagnose, prescribe, or replace a qualified healthcare professional.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 shrink-0 cursor-pointer self-start sm:self-auto"
        >
          Manage Privacy &amp; Data
        </button>
      </section>
    </div>
  );
}
