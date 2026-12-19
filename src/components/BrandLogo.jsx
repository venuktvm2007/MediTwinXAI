import React from 'react';

/**
 * MediTwinX AI - Pulse Twin Shield Medical Brand Mark
 * Combines a clinical shield silhouette with twin overlapping heartbeat/AI nodes.
 */
export default function BrandLogo({ size = 'md' }) {
  const dim = size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  return (
    <div
      className={`${dim} rounded-xl bg-gradient-to-tr from-teal-600 via-cyan-600 to-sky-700 flex items-center justify-center text-white shadow-sm ring-1 ring-white/25 shrink-0`}
      aria-hidden="true"
    >
      <svg className="w-6 h-6" viewBox="0 0 28 28" fill="none">
        <path
          d="M14 2.5L23 6.2V13.4C23 19.1 19.1 23.6 14 25.5C8.9 23.6 5 19.1 5 13.4V6.2L14 2.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="rgba(255,255,255,0.1)"
        />
        <path
          d="M7.5 14.2H10.5L12.3 10.2L14.8 18.2L16.7 13.2L18 14.2H20.5"
          stroke="#ccfbf1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="7.2" r="1.3" fill="#ffffff" />
      </svg>
    </div>
  );
}
