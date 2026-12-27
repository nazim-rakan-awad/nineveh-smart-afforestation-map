import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Header } from './components/Header';
import { MapView } from './components/MapView';
import { ReportForm } from './components/ReportForm';
import { StatsBento } from './components/StatsBento';
import { TRANSLATIONS } from './lib/i18n';
import { loadRegionZones } from './lib/multihazard';
import { loadCitizenReports } from './lib/reports';
import type { CitizenReport, HazardLayer, Language, RegionKey, Zone, ZoneFilters } from './types';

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
  const [filters, setFilters] = useState<ZoneFilters>(INITIAL_FILTERS);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [selectionTick, setSelectionTick] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  // Phase 3: Community Reports state
  const [reports, setReports] = useState<CitizenReport[]>([]);
  const [reportFormOpen, setReportFormOpen] = useState<boolean>(false);
  const [pickMode, setPickMode] = useState<boolean>(false);
  const [draftCoords, setDraftCoords] = useState<{ lat: number; lng: number } | null>(null);

  const t = TRANSLATIONS[lang];

  // Synchronize HTML dir & lang attributes without reloading
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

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
    void loadCitizenReports().then(setReports);
  }, []);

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
  }, []);

  const handleSelectZoneFromMap = useCallback((zone: Zone) => {
    setSelectedZone(zone);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleToggleReportForm = () => {
    setReportFormOpen((prev) => {
      const next = !prev;
      if (!next) {
        setPickMode(false);
      }
      return next;
    });
  };

  const handlePickLocation = useCallback((coords: { lat: number; lng: number }) => {
    setDraftCoords(coords);
    setPickMode(false);
  }, []);

  const handleReportCreated = useCallback((report: CitizenReport) => {
    setReports((prev) => [report, ...prev]);
    setDraftCoords(null);
  }, []);

  const hasMockData = zones.some((z) => z.is_mock);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-50 text-slate-900">
      <Header
        lang={lang}
        onToggleLanguage={toggleLanguage}
        hasMockData={hasMockData}
        onOpenReportForm={handleToggleReportForm}
        reportFormOpen={reportFormOpen}
      />

      <main className="relative flex flex-1 flex-col overflow-hidden lg:flex-row">
        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <div
              className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-700"
              role="status"
              aria-label={t.states.loading}
            />
            <p className="text-sm font-medium text-slate-600">{t.states.loading}</p>
          </div>
        ) : error ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="max-w-sm space-y-1">
              <h2 className="text-base font-bold text-slate-900">{t.states.errorTitle}</h2>
              <p className="text-sm text-slate-600">{t.states.errorDescription}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadZones(region)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.states.retry}</span>
            </button>
          </div>
        ) : (
          <>
            <StatsBento
              lang={lang}
              filteredZones={filteredZones}
              totalZonesCount={zones.length}
              filters={filters}
              onFilterChange={setFilters}
              onResetFilters={handleResetFilters}
              onSelectZone={handleSelectZoneFromBento}
              selectedZoneId={selectedZone?.id ?? null}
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
              reports={reports}
              pickMode={pickMode}
              draftCoords={draftCoords}
              onPickLocation={handlePickLocation}
            />
            <ReportForm
              lang={lang}
              isOpen={reportFormOpen}
              onClose={() => {
                setReportFormOpen(false);
                setPickMode(false);
              }}
              pickMode={pickMode}
              onTogglePickMode={setPickMode}
              selectedCoords={draftCoords}
              reports={reports}
              onReportCreated={handleReportCreated}
            />
          </>
        )}
      </main>
    </div>
  );
}
