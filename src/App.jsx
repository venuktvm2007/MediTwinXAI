import React, { useEffect, useMemo, useState } from 'react';
import { DEMO_REPORTS, DEMO_USER } from './data/demoData';
import { buildEducationalAnalysis } from './utils/reportParser';
import {
  clearUserReportsStorage,
  deleteLocalUserAccount,
  getLanguagePreference,
  getPrivacyPreferences,
  loadActiveSession,
  loadLocalUsers,
  loadUserReports,
  saveActiveSession,
  saveLocalUser,
  saveUserReports,
  setLanguagePreference,
  setPrivacyPreferences,
} from './utils/storage';
import { stopSpeaking } from './utils/voice';
import AuthScreen from './components/AuthScreen';
import Navbar from './components/Navbar';
import OverviewSection from './components/OverviewSection';
import UploadSection from './components/UploadSection';
import HistorySection from './components/HistorySection';
import ProfileSection from './components/ProfileSection';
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
          displayName: m.displayName,
          unit: m.unit || '',
          points: [],
        });
      }
      groups.get(seriesId).points.push({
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
    if (series.points.length >= 2) {
      trendSeriesList.push(series);
    } else {
      singlePointMarkers.push(series);
    }
  }

  return { trendSeriesList, singlePointMarkers };
}

export default function App() {
  const [user, setUser] = useState(() => loadActiveSession());
  const [localUsers, setLocalUsers] = useState(() => loadLocalUsers());
  const [sessionOnly, setSessionOnly] = useState(() => getPrivacyPreferences().sessionOnly);
  const [language, setLanguage] = useState(() => getLanguagePreference());
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');

  // Load reports whenever the active user changes
  useEffect(() => {
    if (!user) {
      setReports([]);
      return;
    }
    const stored = loadUserReports(user.id, sessionOnly);
    if (stored !== null) {
      setReports(stored.map(hydrateReport));
    } else if (user.isDemo) {
      const demoHydrated = DEMO_REPORTS.map(hydrateReport);
      setReports(demoHydrated);
      if (!sessionOnly) {
        saveUserReports(user.id, DEMO_REPORTS, false);
      }
    } else {
      setReports([]);
    }
  }, [user]);

  const persistReports = (nextReports, targetUser = user, isSessionOnly = sessionOnly) => {
    setReports(nextReports);
    if (!targetUser) return;
    const serializable = nextReports.map(({ analysis, ...rest }) => rest);
    saveUserReports(targetUser.id, serializable, isSessionOnly);
  };

  const { trendSeriesList, singlePointMarkers } = useMemo(
    () => buildTrendCollections(reports),
    [reports]
  );

  const handleOpenDemo = () => {
    saveActiveSession(DEMO_USER);
    setUser(DEMO_USER);
    setActiveTab('overview');
    setSelectedReportId(null);
  };

  const handleSignInLocal = ({ name, email }) => {
    const newUser = {
      id: `user-${Date.now().toString(36)}`,
      name,
      email,
      isDemo: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    saveLocalUser(newUser);
    saveActiveSession(newUser);
    setLocalUsers(loadLocalUsers());
    setUser(newUser);
    setActiveTab('overview');
    setSelectedReportId(null);
  };

  const handleSelectExistingUser = (existing) => {
    saveActiveSession(existing);
    setUser(existing);
    setActiveTab('overview');
    setSelectedReportId(null);
  };

  const handleSignOut = () => {
    stopSpeaking();
    saveActiveSession(null);
    setUser(null);
    setSelectedReportId(null);
    setActiveTab('overview');
  };

  const handleChangeLanguage = (langCode) => {
    stopSpeaking();
    setLanguage(langCode);
    setLanguagePreference(langCode);
  };

  const handleSaveAnalyzedReport = (payload) => {
    const newRaw = {
      id: `rep-${Date.now().toString(36)}`,
      title: payload.title,
      reportDate: payload.reportDate,
      uploadedAt: new Date().toISOString(),
      sourceType: 'upload',
      sourceFileName: payload.sourceFileName,
      extractionMethod: payload.extractionMethod,
      isFictionalDemo: Boolean(payload.isFictionalDemo),
      rawText: payload.rawText,
    };
    const hydrated = hydrateReport(newRaw);
    const next = [hydrated, ...reports];
    persistReports(next);
    setSelectedReportId(hydrated.id);
    setActiveTab('history');
    setStatusBanner(`Report "${hydrated.title}" analyzed and added to your history.`);
  };

  const handleDeleteReport = (reportId) => {
    const target = reports.find((r) => r.id === reportId);
    const next = reports.filter((r) => r.id !== reportId);
    persistReports(next);
    if (selectedReportId === reportId) {
      setSelectedReportId(null);
    }
    if (target) {
      setStatusBanner(`Deleted report "${target.title}".`);
    }
  };

  const handleDeleteAllReports = () => {
    if (user) clearUserReportsStorage(user.id);
    setReports([]);
    setSelectedReportId(null);
    setStatusBanner('All reports in this profile have been deleted.');
  };

  const handleResetDemoData = () => {
    if (!user?.isDemo) return;
    const demoHydrated = DEMO_REPORTS.map(hydrateReport);
    persistReports(demoHydrated);
    setSelectedReportId(null);
    setStatusBanner('Fictional demo reports restored to default sample data.');
  };

  const handleToggleSessionOnly = (enabled) => {
    setSessionOnly(enabled);
    setPrivacyPreferences({ sessionOnly: enabled });
    if (user) {
      if (enabled) {
        clearUserReportsStorage(user.id);
      } else {
        const serializable = reports.map(({ analysis, ...rest }) => rest);
        saveUserReports(user.id, serializable, false);
      }
    }
    setStatusBanner(
      enabled
        ? 'Session-Only Memory Mode enabled. Reports will not persist after closing this tab.'
        : 'Local browser persistence enabled.'
    );
  };

  const handleDeleteAccount = (userId) => {
    deleteLocalUserAccount(userId);
    setLocalUsers(loadLocalUsers());
    setUser(null);
    setReports([]);
    setSelectedReportId(null);
  };

  const handleNavigateTab = (tab) => {
    stopSpeaking();
    setActiveTab(tab);
    setStatusBanner('');
    if (tab !== 'history') {
      setSelectedReportId(null);
    }
  };

  if (!user) {
    return (
      <AuthScreen
        existingUsers={localUsers}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onSignInLocal={handleSignInLocal}
        onSelectExistingUser={handleSelectExistingUser}
        onOpenDemo={handleOpenDemo}
      />
    );
  }

  return (
    <div className="min-h-screen medical-bg text-slate-900 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        onChangeTab={handleNavigateTab}
        user={user}
        sessionOnly={sessionOnly}
        language={language}
        onChangeLanguage={handleChangeLanguage}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        {statusBanner && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-950 flex items-center justify-between gap-3 shadow-sm"
          >
            <span className="font-medium">{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner('')}
              aria-label="Dismiss notification"
              className="text-emerald-800 hover:text-emerald-950 font-bold text-xs px-2 py-1 rounded-lg hover:bg-emerald-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {activeTab === 'overview' && (
          <OverviewSection
            user={user}
            reports={reports}
            trendSeriesList={trendSeriesList}
            sessionOnly={sessionOnly}
            language={language}
            onNavigate={handleNavigateTab}
            onViewReport={(id) => {
              setSelectedReportId(id);
              setActiveTab('history');
            }}
          />
        )}

        {activeTab === 'upload' && (
          <UploadSection
            language={language}
            onSaveAnalyzedReport={handleSaveAnalyzedReport}
          />
        )}

        {activeTab === 'history' && (
          <HistorySection
            reports={reports}
            trendSeriesList={trendSeriesList}
            singlePointMarkers={singlePointMarkers}
            selectedReportId={selectedReportId}
            language={language}
            onSelectReport={setSelectedReportId}
            onDeleteReport={handleDeleteReport}
            onNavigateToUpload={() => handleNavigateTab('upload')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection
            user={user}
            reports={reports}
            sessionOnly={sessionOnly}
            language={language}
            onChangeLanguage={handleChangeLanguage}
            onToggleSessionOnly={handleToggleSessionOnly}
            onDeleteReport={handleDeleteReport}
            onDeleteAllReports={handleDeleteAllReports}
            onResetDemoData={handleResetDemoData}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
