import React, { useEffect, useMemo, useState } from 'react';
import {
  getLocalizedMarkerName,
  getSpeechLangCode,
  getTranslation,
  getTwinContent,
  SUPPORTED_LANGUAGES,
} from '../data/i18n';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/voice';
import { UrgentWarningCard } from './SafetyNoticeBanner';

const SYSTEM_PILLARS = [
  { id: 'hematology', title: 'Blood & Oxygen', keys: ['hemoglobin', 'rbc', 'hematocrit', 'wbc', 'platelets'] },
  { id: 'metabolic', title: 'Metabolic Rhythm', keys: ['glucose', 'hba1c'] },
  { id: 'lipid', title: 'Vascular & Lipids', keys: ['total_cholesterol', 'ldl', 'hdl', 'triglycerides'] },
  { id: 'renal', title: 'Renal & Electrolytes', keys: ['creatinine', 'bun', 'egfr', 'sodium', 'potassium'] },
  { id: 'endocrine', title: 'Thyroid & Vitamins', keys: ['tsh', 'vitamin_d', 'alt', 'ast'] },
];

function computePillarStats(pillar, measurements) {
  const matched = measurements.filter((m) => pillar.keys.includes(m.canonicalKey));
  if (matched.length === 0) return { matched: [], score: null };
  const withRange = matched.filter((m) => m.status !== 'not_stated');
  if (withRange.length === 0) return { matched, score: null };
  const withinCount = withRange.filter((m) => m.status === 'within').length;
  return { matched, score: Math.round((withinCount / withRange.length) * 100) };
}

function classifyAttentionTier(marker, hasUrgentReportFlag, tc, language) {
  if (marker.status === 'within' || marker.status === 'not_stated') return null;

  let pctOutside = 0;
  if (marker.refMin !== null && marker.refMax !== null) {
    const span = Math.max(marker.refMax - marker.refMin, 0.0001);
    const diff = marker.status === 'below' ? marker.refMin - marker.value : marker.value - marker.refMax;
    pctOutside = Math.round((diff / span) * 100);
  } else if (marker.refMax !== null && marker.status === 'above') {
    pctOutside = Math.round(((marker.value - marker.refMax) / Math.max(marker.refMax, 1)) * 100);
  } else if (marker.refMin !== null && marker.status === 'below') {
    pctOutside = Math.round(((marker.refMin - marker.value) / Math.max(marker.refMin, 1)) * 100);
  }

  const lineHasCritical = /\b(critical|panic|urgent|stat)\b/i.test(marker.sourceLine || '');
  const tier =
    lineHasCritical || (hasUrgentReportFlag && pctOutside >= 20)
      ? 'urgent'
      : pctOutside > 20
      ? 'notable'
      : 'mild';

  const badgeClass =
    tier === 'urgent'
      ? 'bg-rose-100 text-rose-900 border-rose-300'
      : tier === 'notable'
      ? 'bg-orange-100 text-orange-900 border-orange-300'
      : 'bg-amber-100 text-amber-900 border-amber-300';

  const localName = getLocalizedMarkerName(marker.canonicalKey, marker.displayName, language);

  return {
    tier,
    localName,
    label: tc.tierLabels[tier],
    pctOutside,
    badgeClass,
    note: tc.buildTierNote(tier, pctOutside),
    recommendation: tc.buildRec(marker.canonicalKey, localName, tier),
  };
}

function HudFrame({ children, className = '' }) {
  return (
    <div
      className={`relative rounded-xl border border-cyan-400/25 bg-[#06142c]/85 backdrop-blur-sm p-3 shadow-[inset_0_0_18px_rgba(14,165,233,0.08)] ${className}`}
    >
      <span aria-hidden="true" className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400 rounded-tl" />
      <span aria-hidden="true" className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-400 rounded-tr" />
      <span aria-hidden="true" className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-400 rounded-bl" />
      <span aria-hidden="true" className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400 rounded-br" />
      {children}
    </div>
  );
}

function RingGauge({ score, label }) {
  const radius = 19;
  const circ = 2 * Math.PI * radius;
  const pct = score === null ? 0 : Math.max(0, Math.min(100, score));
  const offset = circ - (pct / 100) * circ;
  const stroke =
    score === null ? '#475569' : score >= 80 ? '#38bdf8' : score >= 50 ? '#a78bfa' : '#fb7185';

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 46 46" aria-hidden="true">
          <circle cx="23" cy="23" r={radius} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="4" />
          <circle
            cx="23"
            cy="23"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute text-[10px] font-extrabold text-white">
          {score === null ? 'N/A' : `${score}%`}
        </span>
      </div>
      <span className="text-[9px] text-sky-200 font-medium mt-1 leading-tight">{label}</span>
    </div>
  );
}

export default function DigitalTwinSection({
  reports,
  language = 'en',
  onChangeLanguage,
  onNavigate,
}) {
  const t = getTranslation(language);
  const tc = getTwinContent(language);

  const sorted = useMemo(
    () =>
      [...reports].sort((a, b) =>
        (b.reportDate || b.uploadedAt || '').localeCompare(a.reportDate || a.uploadedAt || '')
      ),
    [reports]
  );

  const [selectedId, setSelectedId] = useState(() => (sorted[0] ? sorted[0].id : ''));
  const [autoVoice, setAutoVoice] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');

  const activeReport = sorted.find((r) => r.id === selectedId) || sorted[0] || null;
  const measurements = activeReport?.analysis?.measurements || [];
  const hasUrgent = Boolean(activeReport?.analysis?.urgentCheck?.hasUrgentWarning);

  const pillarResults = useMemo(
    () => SYSTEM_PILLARS.map((pillar) => ({ ...pillar, ...computePillarStats(pillar, measurements) })),
    [measurements]
  );

  const rangedCount = measurements.filter((m) => m.status !== 'not_stated').length;
  const withinCount = measurements.filter((m) => m.status === 'within').length;
  const outCount = measurements.filter((m) => m.status === 'above' || m.status === 'below').length;
  const alignmentPct = rangedCount > 0 ? Math.round((withinCount / rangedCount) * 100) : null;

  const attentionItems = useMemo(
    () =>
      measurements
        .map((m) => ({ marker: m, attention: classifyAttentionTier(m, hasUrgent, tc, language) }))
        .filter((item) => item.attention !== null),
    [measurements, hasUrgent, tc, language]
  );

  const localizedSummaryLine = tc.buildSummaryLine(withinCount, rangedCount, outCount);

  const twinVoiceScript = useMemo(() => {
    if (!activeReport) return '';
    const attentionNarration =
      attentionItems.length > 0
        ? attentionItems
            .map(
              ({ marker, attention }) =>
                `${attention.localName}: ${marker.value} ${marker.unit}. ${attention.label}. ${attention.note} ${attention.recommendation}`
            )
            .join(' ')
        : `${tc.noFlagsText} ${tc.recHealthy}`;

    return [
      `${tc.hudTitle}.`,
      localizedSummaryLine,
      attentionNarration,
      `${tc.howTitle}: ${tc.howDesc}`,
      t.safetyNotice,
    ].join(' ');
  }, [activeReport, attentionItems, localizedSummaryLine, tc, t.safetyNotice]);

  const playTwinVoice = async () => {
    if (!twinVoiceScript) return;
    setVoiceMsg('');
    await speakText(twinVoiceScript, getSpeechLangCode(language), {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setVoiceMsg(msg || 'Click Listen to start voice playback.');
      },
    });
  };

  useEffect(() => {
    if (autoVoice && activeReport && isSpeechSynthesisSupported()) {
      playTwinVoice();
    }
    return () => stopSpeaking();
  }, [activeReport?.id, language, autoVoice]);

  const nodeColor = (pillarId) => {
    if (hasUrgent) return '#fb7185';
    const found = pillarResults.find((p) => p.id === pillarId);
    if (!found || found.score === null) return '#64748b';
    return found.score === 100 ? '#2dd4bf' : '#fbbf24';
  };

  const dialAngle = alignmentPct === null ? 0 : -90 + (alignmentPct / 100) * 180;

  return (
    <div className="space-y-6">
      {/* Header, Comfortable Language Selector, & Voice Controls */}
      <section className="bg-white/95 backdrop-blur rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200">
                Holographic Twin HUD
              </span>
              {activeReport?.isFictionalDemo && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  Fictional Demo Data
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{tc.hudTitle}</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">{tc.hudSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-end gap-3 shrink-0">
            <div>
              <label htmlFor="twin-lang-select" className="block text-xs font-bold text-slate-700 mb-1">
                {tc.langLabel}
              </label>
              <select
                id="twin-lang-select"
                value={language}
                onChange={(e) => onChangeLanguage && onChangeLanguage(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {sorted.length > 0 && (
              <div>
                <label htmlFor="twin-report-select" className="block text-xs font-bold text-slate-700 mb-1">
                  {tc.reportLabel}
                </label>
                <select
                  id="twin-report-select"
                  value={activeReport?.id || ''}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {sorted.map((rep) => (
                    <option key={rep.id} value={rep.id}>
                      {rep.reportDate || 'Undated'} — {rep.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Voice Explanation Bar */}
        {activeReport && isSpeechSynthesisSupported() && (
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) {
                    stopSpeaking();
                    setIsSpeaking(false);
                  } else {
                    playTwinVoice();
                  }
                }}
                aria-pressed={isSpeaking}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  isSpeaking
                    ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                    : 'bg-sky-700 border-sky-700 text-white hover:bg-sky-800'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span>{isSpeaking ? tc.stopBtn : tc.listenBtn}</span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoVoice}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAutoVoice(checked);
                    if (!checked) {
                      stopSpeaking();
                      setIsSpeaking(false);
                    }
                  }}
                  className="rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                />
                <span>{tc.autoVoiceLabel}</span>
              </label>
            </div>

            {voiceMsg && (
              <p role="status" className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                {voiceMsg}
              </p>
            )}
          </div>
        )}
      </section>

      {hasUrgent && (
        <UrgentWarningCard matchedPhrases={activeReport.analysis.urgentCheck.matchedPhrases} />
      )}

      {!activeReport ? (
        <section className="bg-white/95 rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">No Report Available for Twin Simulation</h2>
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
          >
            {t.nav.upload}
          </button>
        </section>
      ) : (
        /* SIDE-BY-SIDE: LEFT = HOLOGRAPHIC DIGITAL TWIN HUD | RIGHT = EXPLAINABLE COMPONENTS */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDE (7 cols): HOLOGRAPHIC DIGITAL TWIN HUD */}
          <section
            aria-label="Holographic Digital Twin Visualization"
            className="xl:col-span-7 relative overflow-hidden rounded-3xl border border-sky-400/35 bg-gradient-to-br from-[#020817] via-[#051630] to-[#031d2e] text-white p-4 sm:p-5 shadow-2xl xl:sticky xl:top-24"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.45), transparent 52%), radial-gradient(circle at 20% 20%, rgba(139,92,246,0.22), transparent 45%), linear-gradient(rgba(56,189,248,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.09) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 100% 100%, 32px 32px, 32px 32px',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
              {/* LEFT HUD COLUMN */}
              <div className="md:col-span-4 space-y-3 flex flex-col justify-between">
                {/* 1. Glowing DNA Helix */}
                <HudFrame>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-cyan-300">DNA / Biomarker</span>
                    <span className="text-[9px] font-mono text-sky-300">{measurements.length}</span>
                  </div>
                  <svg viewBox="0 0 240 66" className="w-full h-14" aria-hidden="true">
                    <path d="M10 33 Q 40 5, 70 33 T 130 33 T 190 33 T 230 33" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
                    <path d="M10 33 Q 40 61, 70 33 T 130 33 T 190 33 T 230 33" fill="none" stroke="#818cf8" strokeWidth="2.4" />
                    {[24, 42, 58, 86, 102, 118, 146, 162, 178, 206, 220].map((x) => (
                      <g key={x}>
                        <line x1={x} y1="18" x2={x} y2="48" stroke="rgba(186,230,253,0.45)" strokeWidth="1.2" />
                        <circle cx={x} cy="18" r="1.6" fill="#e0f2fe" />
                        <circle cx={x} cy="48" r="1.6" fill="#7dd3fc" />
                      </g>
                    ))}
                  </svg>
                </HudFrame>

                {/* 2. Cyan & Violet Bar Spectrum */}
                <HudFrame>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-cyan-300">Lab Bars</span>
                    <span className="text-[9px] font-mono text-indigo-300">{rangedCount} Ranged</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1 items-end h-16">
                    {(measurements.length > 0 ? measurements.slice(0, 7) : Array.from({ length: 7 })).map((m, idx) => {
                      const heightPct = !m
                        ? 40
                        : m.status === 'above'
                        ? 94
                        : m.status === 'below'
                        ? 34
                        : m.status === 'within'
                        ? 68
                        : 50;
                      const barCls = !m
                        ? 'from-slate-700 to-slate-600'
                        : m.status === 'above' || m.status === 'below'
                        ? 'from-amber-400 to-rose-500'
                        : idx % 2 === 0
                        ? 'from-cyan-400 to-sky-500'
                        : 'from-violet-400 to-indigo-500';
                      return (
                        <div key={m ? m.id : idx} className="flex flex-col items-center gap-0.5 h-full justify-end">
                          <div className={`w-full rounded-full bg-gradient-to-t ${barCls}`} style={{ height: `${heightPct}%` }} />
                        </div>
                      );
                    })}
                  </div>
                </HudFrame>

                {/* 3. Orange Trend + Digital Counter */}
                <HudFrame>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-cyan-300">Activity Trace</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-400/40 text-cyan-200">
                      {activeReport.reportDate || 'UNDATED'}
                    </span>
                  </div>
                  <svg viewBox="0 0 220 42" className="w-full h-10" aria-hidden="true">
                    <polyline points="8,30 42,22 76,14 110,28 146,18 182,22 212,12" fill="none" stroke="#fb923c" strokeWidth="2" />
                    {[8, 42, 76, 110, 146, 182, 212].map((x, i) => (
                      <circle key={x} cx={x} cy={[30, 22, 14, 28, 18, 22, 12][i]} r="2.4" fill="#fdba74" />
                    ))}
                  </svg>
                </HudFrame>
              </div>

              {/* CENTER: 3D WIREFRAME HUMAN HOLOGRAM & GLOWING PEDESTAL */}
              <div className="md:col-span-4 flex flex-col items-center justify-center py-1">
                <svg
                  viewBox="0 0 260 350"
                  className="w-full max-w-[240px] h-auto drop-shadow-[0_0_26px_rgba(56,189,248,0.55)]"
                  role="img"
                  aria-label="Holographic wireframe digital twin body diagram"
                >
                  <defs>
                    <linearGradient id="holoMesh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#0284c7" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
                    </linearGradient>
                    <linearGradient id="pedestalBeam" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon points="56,304 204,304 176,200 84,200" fill="url(#pedestalBeam)" />
                  <ellipse cx="130" cy="316" rx="96" ry="20" fill="rgba(14,165,233,0.18)" stroke="#38bdf8" strokeWidth="1.8" />
                  <ellipse cx="130" cy="312" rx="76" ry="15" fill="rgba(56,189,248,0.2)" stroke="#7dd3fc" strokeWidth="1.5" />
                  <ellipse cx="130" cy="308" rx="52" ry="10" fill="rgba(45,212,191,0.24)" stroke="#bae6fd" strokeWidth="1.4" />
                  <ellipse cx="130" cy="305" rx="28" ry="5" fill="#e0f2fe" fillOpacity="0.55" />
                  <ellipse cx="130" cy="40" rx="19" ry="23" fill="url(#holoMesh)" stroke="#bae6fd" strokeWidth="1.4" />
                  <path d="M113 32 H147 M112 42 H148 M116 52 H144 M130 17 V63 M120 20 L118 59 M140 20 L142 59" stroke="#e0f2fe" strokeOpacity="0.5" strokeWidth="0.9" />
                  <path
                    d="M120 63 L140 63 L170 76 L192 152 L179 158 L161 102 L156 176 L167 288 L146 292 L133 196 L127 196 L114 292 L93 288 L104 176 L99 102 L81 158 L68 152 L90 76 Z"
                    fill="url(#holoMesh)"
                    stroke="#7dd3fc"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M92 84 Q130 92 168 84 M99 104 Q130 112 161 104 M101 124 Q130 132 159 124 M102 146 Q130 154 158 146 M104 174 Q130 182 156 174 M100 218 H122 M138 218 H160 M96 254 H118 M142 254 H164"
                    fill="none"
                    stroke="#bae6fd"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <path
                    d="M130 63 V196 M112 70 L104 174 M148 70 L156 174 M90 76 L130 124 L170 76 M99 102 L130 154 L161 102 M104 174 L104 290 M156 174 L156 290"
                    fill="none"
                    stroke="#e0f2fe"
                    strokeOpacity="0.4"
                    strokeWidth="0.9"
                  />
                  <circle cx="130" cy="108" r="14" fill="rgba(224,242,254,0.28)" />
                  <circle cx="130" cy="54" r="5" fill={nodeColor('endocrine')} stroke="#ffffff" strokeWidth="1.2" />
                  <circle cx="130" cy="108" r="7.5" fill={nodeColor('lipid')} stroke="#ffffff" strokeWidth="1.4" />
                  <circle cx="112" cy="126" r="5.5" fill={nodeColor('hematology')} stroke="#ffffff" strokeWidth="1.2" />
                  <circle cx="144" cy="142" r="5.5" fill={nodeColor('metabolic')} stroke="#ffffff" strokeWidth="1.2" />
                  <circle cx="130" cy="166" r="5.5" fill={nodeColor('renal')} stroke="#ffffff" strokeWidth="1.2" />
                </svg>

                <div className="mt-1 flex flex-wrap justify-center gap-2.5 text-[9px] font-mono text-sky-100">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-teal-400" /> Within</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Outside</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" /> Urgent</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500" /> N/A</span>
                </div>
              </div>

              {/* RIGHT HUD COLUMN */}
              <div className="md:col-span-4 space-y-3 flex flex-col justify-between">
                {/* 1. Heart + 3 Ring Gauges */}
                <HudFrame>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-cyan-300">Analytics</span>
                    <div className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-rose-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                      <span className="text-xs font-extrabold text-white">
                        {alignmentPct === null ? 'N/A' : `${alignmentPct}%`}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {pillarResults.slice(0, 3).map((p) => (
                      <RingGauge key={p.id} score={p.score} label={p.title.split(' ')[0]} />
                    ))}
                  </div>
                </HudFrame>

                {/* 2. Green Bio-Signal Spectrum */}
                <HudFrame>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-300">Bio-Signal</span>
                    <span className="text-[9px] font-mono text-slate-400">HUD</span>
                  </div>
                  <svg viewBox="0 0 240 38" className="w-full h-9" aria-hidden="true">
                    {Array.from({ length: 38 }).map((_, i) => {
                      const h = 6 + ((Math.sin(i * 0.75) + 1) * 12);
                      return (
                        <rect key={i} x={i * 6.3} y={19 - h / 2} width="3" height={h} rx="1.5" fill="#22c55e" fillOpacity="0.8" />
                      );
                    })}
                  </svg>
                </HudFrame>

                {/* 3. Layered Area Wave + Dial + Medical Cross */}
                <HudFrame className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <svg viewBox="0 0 80 48" className="w-16 h-10" aria-hidden="true">
                      <path d="M8 42 A 32 32 0 0 1 72 42" fill="none" stroke="rgba(148,163,184,0.25)" strokeWidth="5.5" strokeLinecap="round" />
                      <path d="M8 42 A 32 32 0 0 1 72 42" fill="none" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="100" strokeDashoffset={alignmentPct === null ? 50 : 100 - alignmentPct} />
                      <g transform={`translate(40,42) rotate(${dialAngle})`}>
                        <line x1="0" y1="0" x2="0" y2="-24" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="0" cy="0" r="3" fill="#38bdf8" />
                      </g>
                    </svg>
                    <div className="text-[10px]">
                      <p className="font-mono uppercase text-cyan-300">Dial</p>
                      <p className="font-bold text-white">{withinCount}/{rangedCount}</p>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-cyan-400/50 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(56,189,248,0.35)]">
                    <svg className="w-5 h-5 text-cyan-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
                    </svg>
                  </div>
                </HudFrame>
              </div>
            </div>
          </section>

          {/* RIGHT SIDE (5 cols): EXPLAINABLE COMPONENTS STACKED CLEANLY */}
          <div className="xl:col-span-5 space-y-5">
            {/* 1. Current Status */}
            <section className="bg-white/95 rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {tc.statusBadge}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">{tc.statusTitle}</h2>
              <p className="text-sm text-slate-800 font-medium leading-relaxed">{localizedSummaryLine}</p>
              {language === 'en' && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {activeReport.analysis.aiExplanations.summary}
                </p>
              )}
              <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
                {t.safetyNotice}
              </p>
            </section>

            {/* 2. Severity & Attention Indicators */}
            <section className="bg-white/95 rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                {tc.severityBadge}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">{tc.severityTitle}</h2>

              {attentionItems.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
                  {tc.noFlagsText}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {attentionItems.map(({ marker, attention }) => (
                    <div key={marker.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">
                          {attention.localName}: {marker.value} {marker.unit}
                          {marker.refText ? ` (${marker.refText})` : ''}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${attention.badgeClass}`}>
                          {attention.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{attention.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. Educational Recommendations */}
            <section className="bg-white/95 rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
                  {tc.recBadge}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">{tc.recTitle}</h2>
                <p className="text-xs text-slate-600 mt-0.5">{tc.recSubtitle}</p>
              </div>

              {attentionItems.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-teal-950">
                  {tc.recHealthy}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {attentionItems.map(({ marker, attention }) => (
                    <div key={marker.id} className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
                      <p className="text-xs font-bold text-sky-900">
                        {attention.localName} ({attention.label})
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">{attention.recommendation}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. How & Why We Model This */}
            <section className="bg-white/95 rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                  {tc.howWhyBadge}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1.5">{tc.howWhyTitle}</h2>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
                  <h3 className="font-bold text-slate-900">{tc.howTitle}</h3>
                  <p className="text-slate-600 leading-relaxed">{tc.howDesc}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1">
                  <h3 className="font-bold text-slate-900">{tc.whyGroupTitle}</h3>
                  <p className="text-slate-600 leading-relaxed">{tc.whyGroupDesc}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <h3 className="font-bold text-slate-900">{tc.whyNoPredictTitle}</h3>
                  <p className="text-slate-600 leading-relaxed">{tc.whyNoPredictDesc}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
