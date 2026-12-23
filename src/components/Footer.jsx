import React from 'react';
import { getTranslation } from '../data/i18n';

export default function Footer({ language = 'en' }) {
  const t = getTranslation(language);
  const p = t.portal;
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="font-bold text-white text-sm">{p.footerPrototype}</p>
            <p className="text-xs text-slate-400 mt-1">{t.safetyNotice}</p>
          </div>
          <div className="text-xs text-slate-400 md:text-right">
            <p>{p.footerSummary}</p>
            <p className="mt-0.5">{p.footerFictional}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
