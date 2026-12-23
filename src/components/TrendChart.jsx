import React, { useState } from 'react';
import { getTranslation } from '../data/i18n';

/**
 * TrendChart
 * Only renders when at least 2 dated results exist for the same measurement.
 */
export default function TrendChart({ series, language = 'en' }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const t = getTranslation(language);
  const p = t.portal;

  if (!series || !Array.isArray(series.points) || series.points.length < 2) {
    return null;
  }

  const points = series.points;
  const width = 640;
  const height = 240;
  const padLeft = 56;
  const padRight = 28;
  const padTop = 24;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = points.map((p) => p.value);
  const consistentBound = (key) => {
    const bounds = points.map((point) => point[key]);
    if (bounds.some((bound) => bound === null || bound === undefined)) return null;
    return bounds.every((bound) => bound === bounds[0]) ? bounds[0] : null;
  };
  const sharedRefMin = consistentBound('refMin');
  const sharedRefMax = consistentBound('refMax');

  const allNumbers = [...values];
  if (sharedRefMin !== null) allNumbers.push(sharedRefMin);
  if (sharedRefMax !== null) allNumbers.push(sharedRefMax);

  const rawMin = Math.min(...allNumbers);
  const rawMax = Math.max(...allNumbers);
  const padding = Math.max((rawMax - rawMin) * 0.2, 1);
  const yMin = Math.max(0, rawMin - padding);
  const yMax = rawMax + padding;

  const getX = (idx) =>
    points.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (points.length - 1)) * plotW;
  const getY = (val) =>
    padTop + plotH - ((val - yMin) / Math.max(yMax - yMin, 0.0001)) * plotH;

  const coords = points.map((pt, idx) => ({
    ...pt,
    x: getX(idx),
    y: getY(pt.value),
  }));

  const pathD = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const refTopY = sharedRefMax !== null ? getY(sharedRefMax) : padTop;
  const refBottomY = sharedRefMin !== null ? getY(sharedRefMin) : padTop + plotH;
  const showRefBand = sharedRefMin !== null || sharedRefMax !== null;

  const activePoint =
    activeIndex !== null && coords[activeIndex]
      ? coords[activeIndex]
      : coords[coords.length - 1];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {series.displayName} {series.unit ? `(${series.unit})` : ''}
          </h3>
          <p className="text-xs text-slate-500">{p.trendShowing(points.length, points[0].reportDate, points[points.length - 1].reportDate)}</p>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950">
          {p.trendSelected} ({activePoint.reportDate}):{' '}
          <strong>
            {activePoint.value} {series.unit}
          </strong>{' '}
          • {t.detail.statusLabels[activePoint.status] || activePoint.statusLabel}
        </div>
      </div>

      {/* Responsive SVG Line Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[440px] h-auto"
          role="img"
          aria-label={p.trendChartAlt(series.displayName, points.length)}
        >
          {/* Reference Range Shaded Band (only when printed on report) */}
          {showRefBand && (
            <rect
              x={padLeft}
              y={Math.max(padTop, refTopY)}
              width={plotW}
              height={Math.max(2, Math.min(padTop + plotH, refBottomY) - Math.max(padTop, refTopY))}
              fill="#dcfce7"
              opacity="0.7"
            />
          )}

          {/* Horizontal Gridlines & Y Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = yMin + (1 - t) * (yMax - yMin);
            const yPos = padTop + t * plotH;
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={yPos}
                  x2={padLeft + plotW}
                  y2={yPos}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={yPos + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                >
                  {val.toFixed(val >= 100 ? 0 : 1)}
                </text>
              </g>
            );
          })}

          {/* Line Path */}
          <path d={pathD} fill="none" stroke="#0369a1" strokeWidth="3" strokeLinecap="round" />

          {/* Data Points */}
          {coords.map((pt, idx) => {
            const isOut = pt.status === 'above' || pt.status === 'below';
            const fill = isOut ? '#d97706' : '#0f766e';
            const isSelected = activeIndex === idx;
            return (
              <g key={pt.reportId + idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7 : 5.5}
                  fill={fill}
                  stroke="#ffffff"
                  strokeWidth="2"
                  tabIndex={0}
                  role="button"
                  aria-label={`${pt.reportDate}: ${pt.value} ${series.unit}, ${t.detail.statusLabels[pt.status] || pt.statusLabel}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  style={{ cursor: 'pointer' }}
                />
                <text
                  x={pt.x}
                  y={height - 14}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#475569"
                >
                  {pt.reportDate}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend + Accessible Table */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        {showRefBand && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-300 inline-block" />
            {p.chartReferenceBand}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-700 inline-block" />
          {p.chartWithinLegend}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
          {p.chartOutsideLegend}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-semibold">{p.columnDate}</th>
              <th className="py-2 pr-3 font-semibold">{p.columnReport}</th>
              <th className="py-2 pr-3 font-semibold">{p.columnValue}</th>
              <th className="py-2 pr-3 font-semibold">{p.columnReference}</th>
              <th className="py-2 font-semibold">{p.columnStatus}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {points.map((pt, idx) => (
              <tr key={pt.reportId + idx} className="text-slate-700">
                <td className="py-2 pr-3 font-mono">{pt.reportDate}</td>
                <td className="py-2 pr-3">{pt.reportTitle}</td>
                <td className="py-2 pr-3 font-bold">
                  {pt.value} {series.unit}
                </td>
                <td className="py-2 pr-3">
                  {pt.refText ? `${pt.refText} ${series.unit}` : p.referenceNotStated}
                </td>
                <td className="py-2">{t.detail.statusLabels[pt.status] || pt.statusLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
