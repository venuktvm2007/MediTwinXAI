import React, { useEffect, useMemo, useState } from 'react';
import { getLocalizedMarkerName, getTranslation } from '../data/i18n';
import { buildEducationalAnalysis } from '../utils/reportParser';
import { apiRequest, apiJson } from '../utils/api';
import TrendChart from './TrendChart';

function makeTrends(reports) {
  const grouped = new Map();
  for (const report of reports) {
    if (!report.reportDate) continue;
    const analysis = buildEducationalAnalysis(report.rawText, { reportDate: report.reportDate });
    for (const measurement of analysis.measurements) {
      const key = `${measurement.canonicalKey}__${measurement.unitKey || 'nounit'}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          seriesId: key,
          canonicalKey: measurement.canonicalKey,
          displayName: measurement.displayName,
          unit: measurement.unit || '',
          points: [],
        });
      }
      const points = grouped.get(key).points;
      if (points.some((point) => point.reportId === report.id)) continue;
      points.push({
        reportId: report.id,
        reportDate: report.reportDate,
        value: measurement.value,
        refMin: measurement.refMin,
        refMax: measurement.refMax,
        status: measurement.status,
        statusLabel: measurement.statusLabel,
      });
    }
  }
  return [...grouped.values()]
    .map((series) => ({
      ...series,
      points: series.points.sort((left, right) => left.reportDate.localeCompare(right.reportDate)),
    }))
    .filter((series) => new Set(series.points.map((point) => point.reportDate)).size >= 2);
}

export default function DoctorPortal({ language = 'en' }) {
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [reports, setReports] = useState([]);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const p = getTranslation(language).portal;

  const refreshPatients = async () => {
    const result = await apiRequest('/api/patients');
    setPatients(result.patients);
    if (!result.patients.some((patient) => patient.id === selectedPatientId)) {
      setSelectedPatientId(result.patients[0]?.id || '');
    }
  };

  const refreshReports = async (patientId) => {
    if (!patientId) {
      setReports([]);
      return;
    }
    const result = await apiRequest(`/api/patients/${encodeURIComponent(patientId)}/reports`);
    setReports(result.reports);
  };

  useEffect(() => {
    refreshPatients().catch(() => setError(p.actionFailed));
  }, []);

  useEffect(() => {
    refreshReports(selectedPatientId).catch(() => {
      setReports([]);
      setError(p.noAccess);
    });
  }, [selectedPatientId]);

  const trendSeries = useMemo(() => makeTrends(reports), [reports]);

  const saveNote = async (reportId) => {
    const body = (noteDrafts[reportId] || '').trim();
    if (!body) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(
        `/api/patients/${encodeURIComponent(selectedPatientId)}/reports/${encodeURIComponent(reportId)}/notes`,
        apiJson('POST', { body })
      );
      setNoteDrafts((previous) => ({ ...previous, [reportId]: '' }));
      setNotice(p.addNote);
      await refreshReports(selectedPatientId);
    } catch (reason) {
      setError(reason.status === 404 ? p.noAccess : p.actionFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{p.doctorPatients}</h1>
        <p className="text-sm text-slate-600 mt-2">{p.reportReadOnly}</p>
        {patients.length > 0 && (
          <div className="mt-4">
            <label htmlFor="patient-select" className="block text-sm font-semibold text-slate-800 mb-1">{p.patient}</label>
            <select id="patient-select" value={selectedPatientId} onChange={(event) => setSelectedPatientId(event.target.value)} className="w-full sm:max-w-lg px-3 py-2.5 rounded-xl border border-slate-300">
              {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}
            </select>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-rose-800 mt-3">{error}</p>}
        {notice && <p role="status" className="text-sm text-emerald-800 mt-3">{notice}</p>}
      </header>

      {patients.length === 0 ? (
        <p className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-700">{p.noPatients}</p>
      ) : reports.length === 0 ? (
        <p className="bg-white rounded-2xl border border-slate-200 p-6 text-slate-700">{p.noAccess}</p>
      ) : (
        <>
          {trendSeries.map((series) => (
            <TrendChart
              key={series.seriesId}
              series={{ ...series, displayName: getLocalizedMarkerName(series.canonicalKey, series.displayName, language) }}
              language={language}
            />
          ))}
          {reports.map((report) => {
            const analysis = buildEducationalAnalysis(report.rawText, { reportDate: report.reportDate });
            return (
              <article key={report.id} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <header>
                  <h2 className="text-lg font-bold text-slate-900">{report.title}</h2>
                  <p className="text-xs text-slate-600">{p.reportDate}: {report.reportDate || '—'} · {p.statusReadOnly}</p>
                </header>
                <section>
                  <h3 className="font-semibold text-slate-900">{getTranslation(language).detail.findingsBadge}</h3>
                  <pre className="mt-2 p-3 whitespace-pre-wrap break-words rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 font-sans">{report.rawText}</pre>
                </section>
                <section>
                  <h3 className="font-semibold text-slate-900">{getTranslation(language).detail.measurementsTitle}</h3>
                  <ul className="mt-2 space-y-2">
                    {analysis.measurements.map((measurement, index) => (
                      <li key={`${measurement.canonicalKey}-${index}`} className="flex flex-wrap justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                        <span className="font-medium">{getLocalizedMarkerName(measurement.canonicalKey, measurement.displayName, language)}</span>
                        <span>{measurement.value} {measurement.unit} · {measurement.statusLabel}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-slate-600 mt-2">{getTranslation(language).detail.measurementsSub}</p>
                  <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50 p-4">
                    <h4 className="font-semibold text-slate-900">{getTranslation(language).detail.aiBadge}</h4>
                    <p className="text-sm text-slate-700 mt-2">{p.reportSummary(analysis.counts)}</p>
                  </div>
                </section>
                <section className="border-t border-slate-200 pt-4">
                  <h3 className="font-semibold text-slate-900">{p.reportNotes}</h3>
                  {report.notes?.length ? (
                    <ul className="mt-2 space-y-2">
                      {report.notes.map((note) => (
                        <li key={note.id} className="rounded-lg bg-sky-50 border border-sky-100 p-3 text-sm">
                          <p className="whitespace-pre-wrap">{note.body}</p>
                          <p className="text-xs text-slate-600 mt-2">{note.author} · {new Date(note.createdAt).toLocaleString(language)}</p>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="text-sm text-slate-500 mt-2">{p.reportNotesEmpty}</p>}
                  <label htmlFor={`note-${report.id}`} className="block text-sm font-semibold text-slate-800 mt-4 mb-1">{p.reportNotes}</label>
                  <textarea id={`note-${report.id}`} maxLength={5000} rows={3} value={noteDrafts[report.id] || ''} onChange={(event) => setNoteDrafts((previous) => ({ ...previous, [report.id]: event.target.value }))} placeholder={p.notePlaceholder} className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                  <button type="button" disabled={busy || !(noteDrafts[report.id] || '').trim()} onClick={() => saveNote(report.id)} className="mt-2 px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold disabled:opacity-50">{p.addNote}</button>
                </section>
              </article>
            );
          })}
        </>
      )}
    </section>
  );
}
