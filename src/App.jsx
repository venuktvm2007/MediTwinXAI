import React, { useEffect, useMemo, useState } from 'react';
import { buildEducationalAnalysis } from './utils/reportParser';
import { getTranslation } from './data/i18n';
import {
  getLanguagePreference,
  hasLanguagePreference,
  setLanguagePreference,
} from './utils/storage';
import { stopSpeaking } from './utils/voice';
import { apiJson, apiRequest } from './utils/api';
import AuthScreen from './components/AuthScreen';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import OverviewSection from './components/OverviewSection';
import DigitalTwinSection from './components/DigitalTwinSection';
import UploadSection from './components/UploadSection';
import HistorySection from './components/HistorySection';
import ProfileSection from './components/ProfileSection';
import PatientAccessSection from './components/PatientAccessSection';
import DoctorPortal from './components/DoctorPortal';
import Footer from './components/Footer';

function hydrateReport(rawReport) {
  const analysis = buildEducationalAnalysis(rawReport.rawText, {
    reportDate: rawReport.reportDate,
  });
  return {
    ...rawReport,
    reportDate: rawReport.reportDate || analysis.reportDate || null,
    analysis,
  };
}

function buildTrendCollections(reports) {
  const groups = new Map();

  for (const rep of reports) {
    if (!rep.reportDate) continue; // Trends require dated reports
    const list = rep.analysis?.measurements || [];
    for (const m of list) {
      const seriesId = `${m.canonicalKey}__${m.unitKey || 'nounit'}`;
      if (!groups.has(seriesId)) {
        groups.set(seriesId, {
          seriesId,
          canonicalKey: m.canonicalKey,
          displayName: m.displayName,
          unit: m.unit || '',
          points: [],
        });
      }
      const points = groups.get(seriesId).points;
      if (points.some((point) => point.reportId === rep.id)) continue;
      points.push({
        reportId: rep.id,
        reportTitle: rep.title,
        reportDate: rep.reportDate,
        value: m.value,
        refMin: m.refMin,
        refMax: m.refMax,
        refText: m.refText,
        status: m.status,
        statusLabel: m.statusLabel,
      });
    }
  }

  const trendSeriesList = [];
  const singlePointMarkers = [];

  for (const series of groups.values()) {
    series.points.sort((a, b) => a.reportDate.localeCompare(b.reportDate));
    // Include trend charts ONLY when multiple (>=2) dated results exist
    if (new Set(series.points.map((point) => point.reportDate)).size >= 2) {
      trendSeriesList.push(series);
    } else {
      singlePointMarkers.push(series);
    }
  }

  return { trendSeriesList, singlePointMarkers };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [languageChosen, setLanguageChosen] = useState(() => hasLanguagePreference());
  const [language, setLanguage] = useState(() => getLanguagePreference());
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [statusIsError, setStatusIsError] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handleExpiredSession = () => {
      setUser(null);
      setReports([]);
      setSessionExpiresAt(null);
      setAuthMessage(getTranslation(language).portal.authRequired);
    };
    window.addEventListener('meditwinx:session-expired', handleExpiredSession);
    return () => window.removeEventListener('meditwinx:session-expired', handleExpiredSession);
  }, [language]);

  useEffect(() => {
    let active = true;
    apiRequest('/api/me')
      .then(({ user: currentUser, expiresAt }) => {
        if (active) {
          setUser(currentUser);
          setSessionExpiresAt(expiresAt);
          setActiveTab(currentUser.role === 'doctor' ? 'doctor' : 'home');
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user || !sessionExpiresAt) return undefined;
    const remaining = Date.parse(sessionExpiresAt) - Date.now();
    if (remaining <= 0) {
      window.dispatchEvent(new Event('meditwinx:session-expired'));
      return undefined;
    }
    const timeoutId = window.setTimeout(
      () => window.dispatchEvent(new Event('meditwinx:session-expired')),
      remaining
    );
    return () => window.clearTimeout(timeoutId);
  }, [user, sessionExpiresAt]);

  useEffect(() => {
    if (!user || user.role !== 'patient') {
      setReports([]);
      return;
    }
    let active = true;
    apiRequest('/api/reports')
      .then(({ reports: savedReports }) => {
        if (active) setReports(savedReports.map(hydrateReport));
      })
      .catch((error) => {
        if (!active) return;
        setReports([]);
        if (error.status === 401) {
          setUser(null);
          setStatusBanner(getTranslation(language).portal.authRequired);
        }
      });
    return () => { active = false; };
  }, [user]);

  const persistReports = (nextReports) => {
    setReports(nextReports);
  };

  const { trendSeriesList, singlePointMarkers } = useMemo(
    () => buildTrendCollections(reports),
    [reports]
  );

  const handleAuthenticate = async ({ path, payload }) => {
    const result = await apiRequest(path, apiJson('POST', payload));
    setUser(result.user);
    setSessionExpiresAt(result.expiresAt);
    setReports([]);
    setActiveTab(result.user.role === 'doctor' ? 'doctor' : 'home');
    setSelectedReportId(null);
    setStatusBanner('');
    setStatusIsError(false);
    setAuthMessage('');
  };

  const handleSignOut = async () => {
    stopSpeaking();
    try {
      await apiRequest('/api/auth/logout', apiJson('POST', {}));
      setUser(null);
      setReports([]);
      setSessionExpiresAt(null);
      setSelectedReportId(null);
      setActiveTab('home');
      setAuthMessage('');
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handlePasswordResetRequest = (payload) =>
    apiRequest('/api/auth/password/request', apiJson('POST', payload));

  const handlePasswordReset = (payload) =>
    apiRequest('/api/auth/password/reset', apiJson('POST', payload));

  const handleUpdateProfile = async (payload) => {
    const result = await apiRequest('/api/profile', apiJson('PATCH', payload));
    setUser(result.user);
    setStatusBanner('');
  };

  const handleConfirmLanguage = () => {
    setLanguagePreference(language);
    setLanguageChosen(true);
  };

  const handleChangeLanguage = (langCode) => {
    stopSpeaking();
    setLanguage(langCode);
    setLanguagePreference(langCode);
  };

  const handleSaveAnalyzedReport = async (payload) => {
    try {
      const { report } = await apiRequest('/api/reports', apiJson('POST', payload));
      const hydrated = hydrateReport(report);
      const next = [hydrated, ...reports];
      persistReports(next);
      setSelectedReportId(hydrated.id);
      setActiveTab('history');
      setStatusBanner(`Report "${hydrated.title}" analyzed and added to your history.`);
      setStatusIsError(false);
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handleDeleteReport = async (reportId) => {
    const target = reports.find((r) => r.id === reportId);
    try {
      await apiRequest(`/api/reports/${encodeURIComponent(reportId)}`, { method: 'DELETE' });
      persistReports(reports.filter((r) => r.id !== reportId));
      if (selectedReportId === reportId) setSelectedReportId(null);
      if (target) {
        setStatusBanner(`Deleted report "${target.title}".`);
        setStatusIsError(false);
      }
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handleDeleteAllReports = async () => {
    try {
      await apiRequest('/api/reports', { method: 'DELETE' });
      setReports([]);
      setSelectedReportId(null);
      setStatusBanner('All reports in this account have been deleted.');
      setStatusIsError(false);
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handleResetDemoData = async () => {
    try {
      const { reports: restored } = await apiRequest('/api/demo/reset', apiJson('POST', {}));
      setReports(restored.map(hydrateReport));
      setSelectedReportId(null);
      setStatusBanner(getTranslation(language).portal.demoReportsRestored);
      setStatusIsError(false);
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await apiRequest('/api/account', { method: 'DELETE' });
      setUser(null);
      setReports([]);
      setSessionExpiresAt(null);
      setSelectedReportId(null);
    } catch (error) {
      setStatusBanner(getTranslation(language).portal.actionFailed);
      setStatusIsError(true);
    }
  };

  const handleNavigateTab = (tab) => {
    stopSpeaking();
    setActiveTab(tab);
    setStatusBanner('');
    setStatusIsError(false);
    if (tab !== 'history') {
      setSelectedReportId(null);
    }
  };

  if (checkingAuth) {
    const loadingText = getTranslation(language).portal.loading;
    return <div className="min-h-screen flex items-center justify-center medical-bg" role="status" aria-label={loadingText}>{loadingText}</div>;
  }

  if (!user) {
    return (
      <AuthScreen
        language={language}
        sessionExpired={authMessage}
        languageChosen={languageChosen}
        onChangeLanguage={handleChangeLanguage}
        onConfirmLanguage={handleConfirmLanguage}
        onAuthenticate={handleAuthenticate}
        onRequestPasswordReset={handlePasswordResetRequest}
        onResetPassword={handlePasswordReset}
      />
    );
  }

  const isPatient = user.role === 'patient';

  return (
    <div className="min-h-screen medical-bg text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        onChangeTab={handleNavigateTab}
        user={user}
        language={language}
        onChangeLanguage={handleChangeLanguage}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        {statusBanner && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-sm ${statusIsError ? 'bg-rose-50 border border-rose-200 text-rose-950' : 'bg-emerald-50 border border-emerald-200 text-emerald-950'}`}
          >
            <span className="font-medium">{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner('')} aria-label={getTranslation(language).portal.dismiss} className={`font-bold text-xs px-2 py-1 rounded-lg cursor-pointer ${statusIsError ? 'text-rose-800 hover:bg-rose-100' : 'text-emerald-800 hover:bg-emerald-100'}`}>{getTranslation(language).portal.dismiss}</button>
          </div>
        )}
        {user.role === 'doctor' && activeTab === 'doctor' && <DoctorPortal language={language} />}
        {isPatient && activeTab === 'home' && <HomeSection user={user} reportsCount={reports.length} trendCount={trendSeriesList.length} language={language} onNavigate={handleNavigateTab} />}
        {isPatient && activeTab === 'overview' && (
          <OverviewSection user={user} reports={reports} trendSeriesList={trendSeriesList} sessionOnly={false} language={language} onNavigate={handleNavigateTab} onViewReport={(id) => { setSelectedReportId(id); setActiveTab('history'); }} />
        )}
        {isPatient && activeTab === 'twin' && <DigitalTwinSection reports={reports} language={language} onChangeLanguage={handleChangeLanguage} onNavigate={handleNavigateTab} />}
        {isPatient && activeTab === 'upload' && <UploadSection language={language} onSaveAnalyzedReport={handleSaveAnalyzedReport} />}
        {isPatient && activeTab === 'history' && (
          <HistorySection reports={reports} trendSeriesList={trendSeriesList} singlePointMarkers={singlePointMarkers} selectedReportId={selectedReportId} language={language} onSelectReport={setSelectedReportId} onDeleteReport={handleDeleteReport} onNavigateToUpload={() => handleNavigateTab('upload')} />
        )}
        {isPatient && activeTab === 'sharing' && <PatientAccessSection language={language} />}
        {activeTab === 'profile' && (
          <ProfileSection
            user={user}
            reports={reports}
            language={language}
            onChangeLanguage={handleChangeLanguage}
            onUpdateProfile={handleUpdateProfile}
            onDeleteReport={handleDeleteReport}
            onDeleteAllReports={handleDeleteAllReports}
            onResetDemoData={handleResetDemoData}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
          />
        )}
      </main>
      <Footer language={language} />
    </div>
  );
}
