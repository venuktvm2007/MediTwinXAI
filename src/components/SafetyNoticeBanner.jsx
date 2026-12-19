import React from 'react';
import { SAFETY_NOTICE } from '../data/demoData';
import { getTranslation } from '../data/i18n';

export function SafetyNoticeBanner({ compact = false, language = 'en' }) {
  const t = getTranslation(language);
  const notice = t?.safetyNotice || SAFETY_NOTICE;

  return (
    <div
      role="note"
      aria-label="Educational prototype safety notice"
      className={`bg-sky-50/95 border-b border-sky-200 text-sky-950 ${
        compact ? 'px-4 py-2 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
        <svg
          className="w-4 h-4 text-sky-700 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="font-medium leading-snug">{notice}</p>
      </div>
    </div>
  );
}

export function UrgentWarningCard({ matchedPhrases = [] }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 sm:p-5 text-rose-950 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div className="space-y-1.5 text-sm">
          <h3 className="font-bold text-rose-900">
            Urgent Warning Text Detected in Report
          </h3>
          <p className="text-rose-900/90 leading-relaxed">
            This report appears to contain an urgent or critical warning
            {matchedPhrases.length > 0 ? ` (${matchedPhrases.join(', ')})` : ''}.
            MediTwinX AI is an educational prototype and <strong>cannot assess medical emergencies</strong>.
            Please contact a qualified healthcare professional or your local emergency service immediately.
          </p>
        </div>
      </div>
    </div>
  );
}
