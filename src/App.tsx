import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, X } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { useFirebase } from './components/FirebaseProvider';
import { Header } from './components/Header';
import { ImpactCalculator } from './components/ImpactCalculator';
import { AboutModal } from './components/AboutModal';
import { MapView } from './components/MapView';
import { MobileNavBar } from './components/MobileNavBar';
import { ReportForm } from './components/ReportForm';
import { StatsBento } from './components/StatsBento';
import { TRANSLATIONS } from './lib/i18n';
import {
  loadNationalSummary,
  loadRegionZones,
  type NationalSummary,
} from './lib/multihazard';
import {
  subscribeAdminReports,
  subscribeApprovedReports,
  subscribeUserReports,
} from './lib/reports';
import type {
  CitizenReport,
  HazardLayer,
  Language,
  RegionKey,
  Zone,
  ZoneFilters,
} from './types';

const INITIAL_FILTERS: ZoneFilters = {
  priority: 'all',
  side: 'all',
  water: 'all',
};

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [region, setRegion] = useState<RegionKey>('mosul');
  const [hazardLayer, setHazardLayer] = useState<HazardLayer>('priority');
  const [focusMode, setFocusMode] = useState<'top15' | 'all'>('top15');
  const [zones, setZones] = useState<Zone[]>([]);
  const [nationalSummary, setNationalSummary] = useState<NationalSummary | null>(null);
  const [filters, setFilters] = useState<ZoneFilters>(INITIAL_FILTERS);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [selectionTick, setSelectionTick] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  // Community Reports state (backed by Firestore real-time listeners)
  const [approvedReports, setApprovedReports] = useState<CitizenReport[]>([]);
  const [ownReports, setOwnReports] = useState<CitizenReport[]>([]);
  const [adminReports, setAdminReports] = useState<CitizenReport[]>([]);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [mobileExplorerOpen, setMobileExplorerOpen] = useState<boolean>(false);
  const [reportFormOpen, setReportFormOpen] = useState<boolean>(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);
  const [calculatorOpen, setCalculatorOpen] = useState<boolean>(false);
  const [calculatorZone, setCalculatorZone] = useState<Zone | null>(null);
  const [reportFocusTarget, setReportFocusTarget] = useState<{
    id: string;
    lat: number;
    lng: number;
    tick: number;
  } | null>(null);
  const [pickMode, setPickMode] = useState<boolean>(false);
  const [draftCoords, setDraftCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { user, authReady, isAdmin, authError, clearAuthError } = useFirebase();
  const uid = user?.uid ?? null;
  const t = TRANSLATIONS[lang];

  // Synchronize HTML dir & lang attributes without reloading
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Surface auth errors via toast
  useEffect(() => {
    if (!authError) return;
    if (authError === 'popup_blocked') {
      setToastMessage(t.auth.popupBlocked);
    } else if (authError === 'signout_failed') {
      setToastMessage(t.auth.signOutFailed);
    } else {
      setToastMessage(t.auth.signInFailed);
    }
    clearAuthError();
  }, [authError, clearAuthError, t.auth]);

  const loadZones = useCallback(async (targetRegion: RegionKey) => {
    setLoading(true);
    setError(false);
    try {
      const data = await loadRegionZones(targetRegion);
      setZones(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSelectedZone(null);
    void loadZones(region);
  }, [loadZones, region]);

  useEffect(() => {
    if (error && zones.length > 0) {
      setToastMessage(t.states.errorTitle);
    }
  }, [error, zones.length, t.states.errorTitle]);

  useEffect(() => {
    void loadNationalSummary()
      .then(setNationalSummary)
      .catch(() => {
        // Keep UI functional if summary snapshot fails to load
      });
  }, []);

  // Scoped, bounded Firestore listeners gated on authReady
  useEffect(() => {
    if (!authReady) return;

    if (isAdmin) {
      setApprovedReports([]);
      setOwnReports([]);
      const unsubAdmin = subscribeAdminReports(setAdminReports, setFirestoreError);
      return () => {
        unsubAdmin();
      };
    }

    setAdminReports([]);
    const unsubApproved = subscribeApprovedReports(setApprovedReports, setFirestoreError);
    if (!uid) {
      setOwnReports([]);
      return () => {
        unsubApproved();
      };
    }

    const unsubOwn = subscribeUserReports(uid, setOwnReports, setFirestoreError);
    return () => {
      unsubApproved();
      unsubOwn();
    };
  }, [authReady, isAdmin, uid]);

  // Merge & deduplicate visible reports
  const reports = useMemo<CitizenReport[]>(() => {
    if (isAdmin) return adminReports;
    const map = new Map<string, CitizenReport>();
    for (const r of approvedReports) map.set(r.id, r);
    for (const r of ownReports) map.set(r.id, r);
    return Array.from(map.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }, [isAdmin, adminReports, approvedReports, ownReports]);

  const pendingReportsCount = useMemo(
    () => (isAdmin ? adminReports.filter((r) => r.status === 'pending').length : 0),
    [isAdmin, adminReports]
  );

  // Close admin panel if user signs out or loses admin state
  useEffect(() => {
    if (!isAdmin && adminPanelOpen) {
      setAdminPanelOpen(false);
    }
  }, [isAdmin, adminPanelOpen]);

  // Auto-dismiss success toast after 4.5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const filteredZones = useMemo(() => {
    return zones.filter((zone) => {
      if (filters.priority !== 'all' && zone.priority_level !== filters.priority) {
        return false;
      }
      if (filters.side !== 'all' && zone.side !== filters.side) {
        return false;
      }
      if (filters.water !== 'all' && zone.water_access !== filters.water) {
        return false;
      }
      return true;
    });
  }, [zones, filters]);

  // Clear selectedZone if it gets filtered out
  useEffect(() => {
    if (selectedZone && !filteredZones.some((z) => z.id === selectedZone.id)) {
      setSelectedZone(null);
    }
  }, [filteredZones, selectedZone]);

  const handleSelectZoneFromBento = useCallback((zone: Zone) => {
    setSelectedZone(zone);
    setSelectionTick((prev) => prev + 1);
    setMobileExplorerOpen(false);
  }, []);

  const handleSelectZoneFromMap = useCallback((zone: Zone) => {
    setSelectedZone(zone);
  }, []);

  const handleJumpToRegionLayer = useCallback(
    (targetRegion: RegionKey, targetLayer: HazardLayer) => {
      setRegion(targetRegion);
      setHazardLayer(targetLayer);
      setFilters(INITIAL_FILTERS);
      setMobileExplorerOpen(false);
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleToggleExplorer = () => {
    setMobileExplorerOpen((prev) => {
      const next = !prev;
      if (next) {
        setReportFormOpen(false);
        setAdminPanelOpen(false);
        setCalculatorOpen(false);
        setAboutOpen(false);
        setPickMode(false);
      }
      return next;
    });
  };

  const handleToggleReportForm = () => {
    setReportFormOpen((prev) => {
      const next = !prev;
      if (next) {
        setMobileExplorerOpen(false);
        setAdminPanelOpen(false);
        setCalculatorOpen(false);
        setAboutOpen(false);
      } else {
        setPickMode(false);
      }
      return next;
    });
  };

  const handleToggleAdminPanel = () => {
    setAdminPanelOpen((prev) => {
      const next = !prev;
      if (next) {
        setMobileExplorerOpen(false);
        setReportFormOpen(false);
        setCalculatorOpen(false);
        setAboutOpen(false);
        setPickMode(false);
      }
      return next;
    });
  };

  const handleToggleCalculator = () => {
    setCalculatorOpen((prev) => {
      const next = !prev;
      if (next) {
        setMobileExplorerOpen(false);
        setReportFormOpen(false);
        setAdminPanelOpen(false);
        setAboutOpen(false);
        setPickMode(false);
        if (!calculatorZone && selectedZone) {
          setCalculatorZone(selectedZone);
        }
      }
      return next;
    });
  };

  const handleOpenAbout = () => {
    setMobileExplorerOpen(false);
    setReportFormOpen(false);
    setAdminPanelOpen(false);
    setCalculatorOpen(false);
    setPickMode(false);
    setAboutOpen(true);
  };

  const handleSimulateImpact = useCallback((zone: Zone) => {
    setCalculatorZone(zone);
    setMobileExplorerOpen(false);
    setReportFormOpen(false);
    setAdminPanelOpen(false);
    setAboutOpen(false);
    setPickMode(false);
    setCalculatorOpen(true);
  }, []);

  const handleLocateReport = useCallback((report: CitizenReport) => {
    setAdminPanelOpen(false);
    setReportFocusTarget((prev) => ({
      id: report.id,
      lat: report.lat,
      lng: report.lng,
      tick: (prev?.tick ?? 0) + 1,
    }));
  }, []);

  const handlePickLocation = useCallback((coords: { lat: number; lng: number }) => {
    setDraftCoords(coords);
    setPickMode(false);
  }, []);

  const handleReportSubmitted = useCallback(() => {
    setDraftCoords(null);
  }, []);

  const handleNotify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const hasMockData = zones.some((z) => z.is_mock);
  const initialLoading = loading && zones.length === 0;
  const regionLoading = loading && zones.length > 0;

  if (firestoreError) {
    throw firestoreError;
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-50 text-slate-900">
      <Header
        lang={lang}
        onToggleLanguage={toggleLanguage}
        hasMockData={hasMockData}
        onOpenAbout={handleOpenAbout}
        onOpenReportForm={handleToggleReportForm}
        reportFormOpen={reportFormOpen}
        onOpenAdminPanel={handleToggleAdminPanel}
        adminPanelOpen={adminPanelOpen}
        pendingReportsCount={pendingReportsCount}
        onOpenCalculator={handleToggleCalculator}
        calculatorOpen={calculatorOpen}
      />

      <AboutModal
        lang={lang}
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
      />

      <main className="relative flex flex-1 flex-col overflow-hidden lg:flex-row">
        {initialLoading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <div
              className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-700"
              role="status"
              aria-label={t.states.loading}
            />
            <p className="text-sm font-medium text-slate-600">{t.states.loading}</p>
          </div>
        ) : error && zones.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-700">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="max-w-sm space-y-1">
              <h2 className="text-base font-bold text-slate-900">{t.states.errorTitle}</h2>
              <p className="text-sm text-slate-600">{t.states.errorDescription}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadZones(region)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.states.retry}</span>
            </button>
          </div>
        ) : (
          <>
            <StatsBento
              lang={lang}
              region={region}
              onJumpToRegionLayer={handleJumpToRegionLayer}
              nationalSummary={nationalSummary}
              filteredZones={filteredZones}
              totalZonesCount={zones.length}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={handleResetFilters}
              onSelectZone={handleSelectZoneFromBento}
              selectedZoneId={selectedZone?.id ?? null}
              mobileOpen={mobileExplorerOpen}
              onCloseMobile={() => setMobileExplorerOpen(false)}
            />
            <MapView
              zones={filteredZones}
              lang={lang}
              region={region}
              onChangeRegion={setRegion}
              hazardLayer={hazardLayer}
              onChangeHazardLayer={setHazardLayer}
              focusMode={focusMode}
              onChangeFocusMode={setFocusMode}
              hasMockData={hasMockData}
              selectedZone={selectedZone}
              selectionTick={selectionTick}
              onSelectZone={handleSelectZoneFromMap}
              onSimulateImpact={handleSimulateImpact}
              reports={reports}
              reportFocusTarget={reportFocusTarget}
              pickMode={pickMode}
              onCancelPickMode={() => setPickMode(false)}
              draftCoords={draftCoords}
              onPickLocation={handlePickLocation}
              loading={regionLoading}
            />
            <ReportForm
              lang={lang}
              region={region}
              isOpen={reportFormOpen}
              onClose={() => {
                setReportFormOpen(false);
                setPickMode(false);
              }}
              pickMode={pickMode}
              onTogglePickMode={setPickMode}
              selectedCoords={draftCoords}
              onSetDraftCoords={setDraftCoords}
              reports={reports}
              onNotify={handleNotify}
              onReportSubmitted={handleReportSubmitted}
            />
            <AdminPanel
              lang={lang}
              isOpen={adminPanelOpen}
              onClose={() => setAdminPanelOpen(false)}
              reports={reports}
              onLocateReport={handleLocateReport}
              onNotify={handleNotify}
            />
            <ImpactCalculator
              lang={lang}
              region={region}
              zone={calculatorZone}
              isOpen={calculatorOpen}
              onClose={() => setCalculatorOpen(false)}
              onClearZone={() => setCalculatorZone(null)}
            />
          </>
        )}

        {/* Mobile Thumb-Zone Bottom Navigation */}
        {!initialLoading && !(error && zones.length === 0) && (
          <MobileNavBar
            lang={lang}
            isAdmin={isAdmin}
            pendingReportsCount={pendingReportsCount}
            explorerOpen={mobileExplorerOpen}
            calculatorOpen={calculatorOpen}
            reportFormOpen={reportFormOpen}
            adminPanelOpen={adminPanelOpen}
            onToggleExplorer={handleToggleExplorer}
            onToggleCalculator={handleToggleCalculator}
            onToggleReportForm={handleToggleReportForm}
            onToggleAdminPanel={handleToggleAdminPanel}
          />
        )}

        {/* Global Success / Auth Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast-in glass-panel-strong fixed bottom-[74px] left-1/2 z-[1100] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50/95 px-4 py-3 text-xs font-semibold text-emerald-950 shadow-xl lg:bottom-6"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label={t.report.dismissToastAria}
              className="ms-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-800 transition-colors hover:bg-emerald-200/60"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
