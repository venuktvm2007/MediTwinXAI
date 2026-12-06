import React from 'react';
import { SAFETY_NOTICE } from '../data/demoData';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="font-bold text-white text-sm">
              MediTwinX AI — Final-Year Student Educational Prototype
            </p>
            <p className="text-xs text-slate-400 mt-1">{SAFETY_NOTICE}</p>
          </div>
          <div className="text-xs text-slate-400 md:text-right">
            <p>Local-first OCR &amp; reference-interval educational tool</p>
            <p className="mt-0.5">Demo reports contain strictly fictional sample data</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
