import React, { useEffect, useState } from 'react';
import { getLocalizedMarkerName, getTranslation } from '../data/i18n';
import ReportDetail from './ReportDetail';
import TrendChart from './TrendChart';

export default function HistorySection({
  reports,
  trendSeriesList,
  singlePointMarkers,
  selectedReportId,
  language = 'en',
  onSelectReport,
  onDeleteReport,
  onNavigateToUpload,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrendKey, setSelectedTrendKey] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const t = getTranslation(language);

  useEffect(() => {
    if (trendSeriesList.length > 0) {
      const stillExists = trendSeriesList.some((s) => s.seriesId === selectedTrendKey);
      if (!stillExists) {
        setSelectedTrendKey(trendSeriesList[0].seriesId);
      }
    } else {
      setSelectedTrendKey('');
    }
  }, [trendSeriesList, selectedTrendKey]);

  const activeReport = reports.find((r) => r.id === selectedReportId) || null;
  if (activeReport) {
    return (
      <ReportDetail
        report={activeReport}
        language={language}
        onDeleteReport={onDeleteReport}
        onBack={() => onSelectReport(null)}
      />
    );
  }

  const sortedReports = [...reports].sort((a, b) =>
    (b.reportDate || b.uploadedAt || '').localeCompare(a.reportDate || a.uploadedAt || '')
  );

  const filteredReports = sortedReports.filter((r) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      (r.reportDate || '').toLowerCase().includes(q) ||
      (r.analysis?.measurements || []).some((m) =>
        getLocalizedMarkerName(m.canonicalKey, m.displayName, language).toLowerCase().includes(q)
      )
    );
  });

  const activeSeries =
    trendSeriesList.find((s) => s.seriesId === selectedTrendKey) || null;

  return (
    <div className="space-y-8">
      {/* Report List Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t.history.title}</h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t.history.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="history-search" className="sr-only">
              Search reports
            </label>
            <input
              id="history-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by title, date, or marker..."
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">No Reports in History</p>
            <p className="text-sm text-slate-600">
              Upload a report PDF or image to start organizing your timeline.
            </p>
            <button
              type="button"
              onClick={onNavigateToUpload}
              className="px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 cursor-pointer"
            >
              Upload Report
            </button>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 text-center text-sm text-slate-600">
            No reports matched "{searchTerm}".
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReports.map((rep) => {
              const outCount =
                (rep.analysis?.counts?.below || 0) + (rep.analysis?.counts?.above || 0);
              const hasUrgent = rep.analysis?.urgentCheck?.hasUrgentWarning;
              return (
                <div
                  key={rep.id}
                  className="rounded-xl border border-slate-200 p-4 hover:border-sky-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {rep.reportDate || 'Undated'}
                      </span>
                      {rep.isFictionalDemo ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          Fictional Demo
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-900">
                          Uploaded
                        </span>
                      )}
                      {hasUrgent && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          Urgent Flag Text
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{rep.title}</h2>
                    <p className="text-xs text-slate-500">
                      {rep.analysis.counts.total} measurements • {rep.analysis.counts.within} within range •{' '}
                      {outCount} outside stated range
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectReport(rep.id)}
                      className="px-3.5 py-2 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 cursor-pointer"
                    >
                      {t.history.viewSummary}
                    </button>
                    {confirmDeleteId === rep.id ? (
                      <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteReport(rep.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-white rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rep.id)}
                        aria-label={`Delete ${rep.title}`}
                        className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Measurement Trends Section (Strictly only when >= 2 dated results exist) */}
      <section className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {t.history.trendsTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {t.history.trendsSub}
              </p>
            </div>

            {trendSeriesList.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="trend-marker-select" className="text-xs font-bold text-slate-700">
                  Measurement:
                </label>
                <select
                  id="trend-marker-select"
                  value={selectedTrendKey}
                  onChange={(e) => setSelectedTrendKey(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {trendSeriesList.map((series) => (
                    <option key={series.seriesId} value={series.seriesId}>
                      {getLocalizedMarkerName(series.canonicalKey, series.displayName, language)} ({series.points.length} dates)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {trendSeriesList.length === 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-sm text-slate-600">
              No trend charts are available yet because no single measurement has 2 or more dated reports. Upload another dated report containing a matching measurement to unlock trend tracking.
            </div>
          )}

          {singlePointMarkers.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
              <strong className="text-slate-800">Single-date measurements (no chart yet):</strong>{' '}
              {singlePointMarkers.map((m) => getLocalizedMarkerName(m.canonicalKey, m.displayName, language)).join(', ')} — a trend chart will appear once a second dated result is added.
            </div>
          )}
        </div>

        {activeSeries && (
          <TrendChart
            series={{ ...activeSeries, displayName: getLocalizedMarkerName(activeSeries.canonicalKey, activeSeries.displayName, language) }}
            language={language}
          />
        )}
      </section>
    </div>
  );
}
