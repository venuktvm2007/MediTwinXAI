import React, { useEffect, useState } from 'react';
import { getLocalizedMarkerName, getSpeechLangCode, getTranslation } from '../data/i18n';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/voice';
import { UrgentWarningCard } from './SafetyNoticeBanner';

const STATUS_STYLES = {
  below: {
    badge: 'bg-sky-100 text-sky-900 border-sky-200',
    dot: 'bg-sky-600',
    valueText: 'text-sky-800',
    cardBorder: 'border-sky-200 bg-sky-50/20',
  },
  within: {
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    dot: 'bg-emerald-600',
    valueText: 'text-slate-900',
    cardBorder: 'border-slate-200 bg-white',
  },
  above: {
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    dot: 'bg-amber-600',
    valueText: 'text-amber-800',
    cardBorder: 'border-amber-200 bg-amber-50/25',
  },
  not_stated: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
    valueText: 'text-slate-900',
    cardBorder: 'border-slate-200 bg-white',
  },
};

function MeasurementGauge({ value, refMin, refMax, status, unit }) {
  if (refMin === null && refMax === null) {
    return null;
  }

  let domainMin;
  let domainMax;
  let zoneLeftPct = 20;
  let zoneRightPct = 20;

  if (refMin !== null && refMax !== null) {
    const span = Math.max(refMax - refMin, 1);
    domainMin = refMin - span * 0.4;
    domainMax = refMax + span * 0.4;
    zoneLeftPct = ((refMin - domainMin) / (domainMax - domainMin)) * 100;
    zoneRightPct = 100 - ((refMax - domainMin) / (domainMax - domainMin)) * 100;
  } else if (refMax !== null) {
    domainMin = 0;
    domainMax = refMax * 1.4;
    zoneLeftPct = 0;
    zoneRightPct = 100 - (refMax / domainMax) * 100;
  } else {
    domainMin = Math.max(0, refMin * 0.5);
    domainMax = refMin * 1.6;
    zoneLeftPct = ((refMin - domainMin) / (domainMax - domainMin)) * 100;
    zoneRightPct = 0;
  }

  const pct = Math.min(
    Math.max(((value - domainMin) / (domainMax - domainMin)) * 100, 3),
    97
  );

  const markerColor =
    status === 'above' ? 'bg-amber-600' : status === 'below' ? 'bg-sky-600' : 'bg-teal-600';

  return (
    <div className="mt-3 pt-3 border-t border-slate-100">
      <div className="flex justify-between text-[11px] text-slate-500 mb-1.5">
        <span>{refMin !== null ? `Lower bound: ${refMin} ${unit}` : 'No lower bound stated'}</span>
        <span>{refMax !== null ? `Upper bound: ${refMax} ${unit}` : 'No upper bound stated'}</span>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-y-0 bg-emerald-100"
          style={{ left: `${zoneLeftPct}%`, right: `${zoneRightPct}%` }}
        />
        <div
          className={`absolute top-0 bottom-0 w-3 -ml-1.5 rounded-full shadow-sm ${markerColor}`}
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ReportDetail({
  report,
  language = 'en',
  onDeleteReport,
  onBack,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [showRawText, setShowRawText] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState('');

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (!report) return null;

  const t = getTranslation(language);
  const { analysis } = report;
  const { urgentCheck, measurements, reportFindings, aiExplanations } = analysis;

  const handleToggleSpeech = () => {
    setVoiceError('');
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const spokenText = [
      report.title,
      ...reportFindings.bullets,
      t.portal.reportSummary(analysis.counts),
      t.portal.reportCaveat,
      t.safetyNotice,
    ].join('. ');

    speakText(spokenText, getSpeechLangCode(language), {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setVoiceError(msg);
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-lg px-2 py-1 cursor-pointer"
          >
            <span aria-hidden="true">←</span> Back to Report History
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition cursor-pointer"
            >
              Delete Report
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
              <span className="text-xs font-medium text-rose-900">Remove this report?</span>
              <button
                type="button"
                onClick={() => onDeleteReport(report.id)}
                className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Urgent Warning Alert (if detected) */}
      {urgentCheck?.hasUrgentWarning && (
        <UrgentWarningCard matchedPhrases={urgentCheck.matchedPhrases} language={language} />
      )}

      {/* Report Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {report.isFictionalDemo ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-amber-100 text-amber-900 border border-amber-200">
                  Fictional Demo Data
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-teal-100 text-teal-900 border border-teal-200">
                  User Uploaded Report
                </span>
              )}
              {report.extractionMethod && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                  {report.extractionMethod}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{report.title}</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Report Date:{' '}
              <strong className="text-slate-700">
                {report.reportDate || 'Not specified in document'}
              </strong>
              {report.sourceFileName ? ` • Source: ${report.sourceFileName}` : ''}
            </p>
          </div>

          {/* Summary Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">Extracted</p>
              <p className="text-lg font-extrabold text-slate-900">{analysis.counts.total}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-[11px] text-emerald-800">Within</p>
              <p className="text-lg font-extrabold text-emerald-900">{analysis.counts.within}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200">
              <p className="text-[11px] text-amber-800">Outside</p>
              <p className="text-lg font-extrabold text-amber-900">
                {analysis.counts.below + analysis.counts.above}
              </p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[11px] text-slate-500">No Range</p>
              <p className="text-lg font-extrabold text-slate-700">{analysis.counts.notStated}</p>
            </div>
          </div>
        </div>
      </section>

      {report.notes?.length > 0 && (
        <section className="bg-white rounded-2xl border border-sky-200 p-5 sm:p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">{t.portal.reportNotes}</h3>
          <ul className="mt-3 space-y-3">
            {report.notes.map((note) => (
              <li key={note.id} className="rounded-xl bg-sky-50 border border-sky-100 p-3">
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{note.body}</p>
                <p className="text-xs text-slate-600 mt-2">
                  {note.author} · {new Date(note.createdAt).toLocaleString(language)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Two-Column Distinction: Report Findings vs AI-Generated Explanations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Findings */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800">
              Document Facts
            </span>
            <h3 className="text-base font-bold text-slate-900">{reportFindings.title}</h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 list-disc list-inside leading-relaxed">
            {reportFindings.bullets.map((bullet, idx) => (
              <li key={idx}>{bullet}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
            MediTwinX AI compares numbers strictly against the reference ranges printed in this document and does not invent missing values or ranges.
          </p>
        </section>

        {/* AI-Generated Educational Explanation */}
        <section className="bg-gradient-to-br from-slate-900 to-sky-950 text-white rounded-2xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30">
              {t.detail.aiBadge}
            </span>
            {isSpeechSynthesisSupported() && (
              <button
                type="button"
                onClick={handleToggleSpeech}
                aria-pressed={isSpeaking}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
                  isSpeaking
                    ? 'bg-rose-500/20 border-rose-300/40 text-rose-100 hover:bg-rose-500/30'
                    : 'bg-white/10 border-white/20 text-teal-100 hover:bg-white/20'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span>{isSpeaking ? t.detail.stopReading : t.detail.readAloud}</span>
              </button>
            )}
          </div>
          {voiceError && (
            <p role="alert" className="mb-2 text-xs text-rose-200 bg-rose-900/40 px-3 py-1.5 rounded-lg">
              {voiceError}
            </p>
          )}
          <h3 className="text-base font-bold text-white mb-2">{t.detail.plainContext}</h3>
          <p className="text-sm text-slate-200 leading-relaxed">{t.portal.reportSummary(analysis.counts)}</p>

          <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/15 text-xs text-sky-100 leading-relaxed">
            {t.portal.reportCaveat}
          </div>

          {aiExplanations.questions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/15">
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-300 mb-2">
                Topics You May Wish to Discuss With a Healthcare Professional
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {aiExplanations.questions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-teal-300 font-bold" aria-hidden="true">•</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Measurements Breakdown */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {t.detail.measurementsTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {t.detail.measurementsSub}
            </p>
          </div>
        </div>

        {measurements.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
            No structured measurements were extracted from this report text. Review the raw text below or edit and re-upload if needed.
          </div>
        ) : (
          <div className="space-y-3">
            {measurements.map((m) => {
              const style = STATUS_STYLES[m.status] || STATUS_STYLES.not_stated;
              const isOpen = expandedId === m.id;
              return (
                <div
                  key={m.id}
                  className={`rounded-xl border p-4 transition ${style.cardBorder}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : m.id)}
                    className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-lg cursor-pointer"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="sm:w-1/3">
                        <p className="font-bold text-slate-900 text-sm sm:text-base">
                          {getLocalizedMarkerName(m.canonicalKey, m.displayName, language)}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{m.role}</p>
                      </div>

                      <div className="sm:w-1/3">
                        <div className="flex items-baseline gap-1.5">
                          <span className={`text-xl font-extrabold ${style.valueText}`}>
                            {m.value}
                          </span>
                          {m.unit && (
                            <span className="text-xs font-medium text-slate-600">{m.unit}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Stated Range:{' '}
                          {m.refText ? (
                            <strong className="text-slate-700">
                              {m.refText} {m.unit}
                            </strong>
                          ) : (
                            <span className="italic text-slate-500">
                              {t.detail.noRangePrinted}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="sm:w-1/3 flex sm:justify-end items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
                          {t.detail.statusLabels[m.status] || m.statusLabel}
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          {isOpen ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>
                  </button>

                  <MeasurementGauge
                    value={m.value}
                    refMin={m.refMin}
                    refMax={m.refMax}
                    status={m.status}
                    unit={m.unit}
                  />

                  {isOpen && (
                    <div className="mt-3 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-slate-700 space-y-1.5">
                      <p className="font-bold text-sky-950">
                        AI-Generated Educational Context
                      </p>
                      <p className="leading-relaxed">{m.educationalNote}</p>
                      <p className="text-[11px] text-slate-500">
                        Extracted line: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">{m.sourceLine}</code>
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Collapsible Reviewed Source Text */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <button
          type="button"
          aria-expanded={showRawText}
          onClick={() => setShowRawText((prev) => !prev)}
          className="w-full flex items-center justify-between text-sm font-bold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-lg cursor-pointer"
        >
          <span>Reviewed Report Text (Source Document)</span>
          <span className="text-xs text-sky-700">{showRawText ? 'Hide' : 'Show'}</span>
        </button>
        {showRawText && (
          <pre className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap font-mono overflow-x-auto">
            {report.rawText}
          </pre>
        )}
      </section>
    </div>
  );
}
