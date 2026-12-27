import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Flame,
  MapPin,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Wind,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import { REGION_MAP, type NationalSummary } from '../lib/multihazard';
import { getPriorityColor } from '../lib/scoring';
import type {
  CitySide,
  HazardLayer,
  Language,
  PriorityLevel,
  RegionKey,
  WaterAccess,
  Zone,
  ZoneFilters,
} from '../types';

interface StatsBentoProps {
  lang: Language;
  region: RegionKey;
  onJumpToRegionLayer: (region: RegionKey, layer: HazardLayer) => void;
  nationalSummary: NationalSummary | null;
  filteredZones: Zone[];
  totalZonesCount: number;
  filters: ZoneFilters;
  onFilterChange: (next: ZoneFilters) => void;
  onResetFilters: () => void;
  onSelectZone: (zone: Zone) => void;
  selectedZoneId: string | null;
}

export function StatsBento({
  lang,
  region,
  onJumpToRegionLayer,
  nationalSummary,
  filteredZones,
  totalZonesCount,
  filters,
  onFilterChange,
  onResetFilters,
  onSelectZone,
  selectedZoneId,
}: StatsBentoProps) {
  const [mobileExpanded, setMobileExpanded] = useState<boolean>(false);
  const t = TRANSLATIONS[lang];
  const regionMeta = REGION_MAP[region];

  const stats = useMemo(() => {
    const count = filteredZones.length;
    if (count === 0) {
      return {
        criticalCount: 0,
        avgLst: null as number | null,
        avgNdvi: null as number | null,
        displayedCount: 0,
      };
    }

    let criticalCount = 0;
    let lstSum = 0;
    let ndviSum = 0;

    for (const zone of filteredZones) {
      if (zone.priority_level === 'critical') {
        criticalCount += 1;
      }
      lstSum += zone.lst_c;
      ndviSum += zone.ndvi;
    }

    return {
      criticalCount,
      avgLst: lstSum / count,
      avgNdvi: ndviSum / count,
      displayedCount: count,
    };
  }, [filteredZones]);

  const nationalLeaders = useMemo(() => {
    if (!nationalSummary || nationalSummary.regions.length === 0) return null;
    const list = nationalSummary.regions;
    const hottest = list.reduce((a, b) => (b.avg_lst_c > a.avg_lst_c ? b : a));
    const highestNo2 = list.reduce((a, b) =>
      b.avg_no2_umol_m2 > a.avg_no2_umol_m2 ? b : a
    );
    const dustiest = list.reduce((a, b) => (b.avg_aer_ai > a.avg_aer_ai ? b : a));
    return { hottest, highestNo2, dustiest };
  }, [nationalSummary]);

  const topThreeZones = useMemo(() => {
    return [...filteredZones]
      .sort((a, b) => {
        if (b.priority_score !== a.priority_score) {
          return b.priority_score - a.priority_score;
        }
        return b.lst_c - a.lst_c;
      })
      .slice(0, 3);
  }, [filteredZones]);

  const hasActiveFilters =
    filters.priority !== 'all' || filters.side !== 'all' || filters.water !== 'all';

  const handleZoneClick = (zone: Zone) => {
    onSelectZone(zone);
    setMobileExpanded(false);
  };

  const handleNationalClick = (targetRegion: RegionKey, layer: HazardLayer) => {
    onJumpToRegionLayer(targetRegion, layer);
    setMobileExpanded(false);
  };

  const priorityOptions: Array<{ value: PriorityLevel | 'all'; label: string }> = [
    { value: 'all', label: t.bento.filterAll },
    { value: 'critical', label: t.bento.priorityShort.critical },
    { value: 'medium', label: t.bento.priorityShort.medium },
    { value: 'low', label: t.bento.priorityShort.low },
  ];

  const sideOptions: Array<{ value: CitySide | 'all'; label: string }> = [
    { value: 'all', label: t.bento.filterAll },
    { value: 'east', label: t.sidesShort.east },
    { value: 'west', label: t.sidesShort.west },
  ];

  const waterOptions: Array<{ value: WaterAccess | 'all'; label: string }> = [
    { value: 'all', label: t.bento.filterAll },
    { value: 'high', label: t.waterShort.high },
    { value: 'medium', label: t.waterShort.medium },
    { value: 'low', label: t.waterShort.low },
  ];

  const resolutionLabel =
    regionMeta.cell_size_m >= 1000
      ? `${(regionMeta.cell_size_m / 1000).toFixed(regionMeta.cell_size_m % 1000 === 0 ? 0 : 2)} km`
      : `${regionMeta.cell_size_m} m`;

  return (
    <>
      {/* Mobile Compact Collapsible Bar (< lg) */}
      <div className="glass-panel-strong relative z-20 flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2 lg:hidden">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-700">
          <SlidersHorizontal
            className="h-3.5 w-3.5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span className="font-mono-tabular font-bold text-slate-900" dir="ltr">
            {stats.displayedCount}/{totalZonesCount}
          </span>
          <span className="truncate">{t.bento.statsSummary}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono-tabular shrink-0 font-bold text-red-700">
            {stats.criticalCount} {t.bento.priorityShort.critical}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-emerald-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <span>
            {mobileExpanded ? t.bento.mobileToggleHide : t.bento.mobileToggleShow}
          </span>
          {mobileExpanded ? (
            <ChevronUp className="h-4 w-4 text-slate-600" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-600" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Bento Grid Sidebar (Desktop) / Collapsible Drawer (Mobile) */}
      <aside
        aria-label={t.bento.mobileToggleShow}
        className={`${
          mobileExpanded
            ? 'absolute inset-x-0 top-[61px] z-[500] max-h-[calc(100%-61px)] overflow-y-auto border-b border-slate-300/80 bg-slate-50/95 shadow-2xl backdrop-blur-xl'
            : 'hidden'
        } lg:static lg:z-10 lg:block lg:h-full lg:w-[392px] lg:shrink-0 lg:overflow-y-auto lg:border-e lg:border-b-0 lg:border-slate-200/90 lg:bg-slate-50/95 lg:shadow-none xl:w-[416px]`}
      >
        <div className="space-y-3 p-4">
          {/* National Snapshot (Real summary.json comparison) */}
          {nationalLeaders && (
            <section
              aria-label={t.national.title}
              className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white/95 to-teal-50/80 p-3.5 backdrop-blur-md"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-xs font-bold text-emerald-950">
                  {t.national.title}
                </h2>
                <span className="text-[10px] font-medium text-emerald-800">
                  {t.national.subtitle}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.highestNo2.key, 'air')
                  }
                  title={t.national.jumpHint}
                  className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-xl border p-2 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                    region === nationalLeaders.highestNo2.key
                      ? 'border-purple-300 bg-purple-50/90'
                      : 'border-slate-200/80 bg-white/85 hover:border-purple-200 hover:bg-purple-50/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-purple-800">
                    <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.national.highestAir}</span>
                  </span>
                  <span className="mt-1 truncate text-xs font-bold text-slate-900">
                    {lang === 'ar'
                      ? nationalLeaders.highestNo2.name_ar
                      : nationalLeaders.highestNo2.name_en}
                  </span>
                  <span
                    className="font-mono-tabular mt-0.5 text-[10px] font-semibold text-purple-900"
                    dir="ltr"
                  >
                    {nationalLeaders.highestNo2.avg_no2_umol_m2.toFixed(1)} μmol/m²
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.dustiest.key, 'dust')
                  }
                  title={t.national.jumpHint}
                  className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-xl border p-2 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                    region === nationalLeaders.dustiest.key
                      ? 'border-amber-300 bg-amber-50/90'
                      : 'border-slate-200/80 bg-white/85 hover:border-amber-200 hover:bg-amber-50/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800">
                    <Wind className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.national.highestDust}</span>
                  </span>
                  <span className="mt-1 truncate text-xs font-bold text-slate-900">
                    {lang === 'ar'
                      ? nationalLeaders.dustiest.name_ar
                      : nationalLeaders.dustiest.name_en}
                  </span>
                  <span
                    className="font-mono-tabular mt-0.5 text-[10px] font-semibold text-amber-900"
                    dir="ltr"
                  >
                    {nationalLeaders.dustiest.avg_aer_ai.toFixed(2)} AER_AI
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.hottest.key, 'heat')
                  }
                  title={t.national.jumpHint}
                  className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-xl border p-2 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                    region === nationalLeaders.hottest.key
                      ? 'border-red-300 bg-red-50/90'
                      : 'border-slate-200/80 bg-white/85 hover:border-red-200 hover:bg-red-50/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700">
                    <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.national.highestHeat}</span>
                  </span>
                  <span className="mt-1 truncate text-xs font-bold text-slate-900">
                    {lang === 'ar'
                      ? nationalLeaders.hottest.name_ar.replace('محافظة ', '')
                      : nationalLeaders.hottest.name_en.replace(' Governorate', '')}
                  </span>
                  <span
                    className="font-mono-tabular mt-0.5 text-[10px] font-semibold text-red-800"
                    dir="ltr"
                  >
                    {nationalLeaders.hottest.avg_lst_c.toFixed(1)} °C
                  </span>
                </button>
              </div>
            </section>
          )}

          {/* 4-Card KPI Bento Grid */}
          <section
            aria-label={t.bento.mobileToggleShow}
            className="grid grid-cols-2 gap-2.5"
          >
            <div className="glass-panel rounded-2xl border p-3.5">
              <p className="text-xs font-medium text-slate-600">{t.bento.kpiCritical}</p>
              <div className="mt-1 flex items-baseline gap-1.5" dir="ltr">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-red-700">
                  {stats.criticalCount}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{t.bento.kpiCriticalSub}</p>
            </div>

            <div className="glass-panel rounded-2xl border p-3.5">
              <p className="text-xs font-medium text-slate-600">{t.bento.kpiAvgLst}</p>
              <div className="mt-1 flex items-baseline gap-1" dir="ltr">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
                  {stats.avgLst !== null ? stats.avgLst.toFixed(1) : '—'}
                </span>
                {stats.avgLst !== null && (
                  <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                    °C
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{t.bento.kpiAvgLstSub}</p>
            </div>

            <div className="glass-panel rounded-2xl border p-3.5">
              <p className="text-xs font-medium text-slate-600">{t.bento.kpiAvgNdvi}</p>
              <div className="mt-1 flex items-baseline gap-1.5" dir="ltr">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-emerald-700">
                  {stats.avgNdvi !== null ? stats.avgNdvi.toFixed(2) : '—'}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{t.bento.kpiAvgNdviSub}</p>
            </div>

            <div className="glass-panel rounded-2xl border p-3.5">
              <p className="text-xs font-medium text-slate-600">{t.bento.kpiDisplayed}</p>
              <div className="mt-1 flex items-baseline gap-1" dir="ltr">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
                  {stats.displayedCount}
                </span>
                <span className="font-mono-tabular text-xs font-medium text-slate-500">
                  / {totalZonesCount}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {t.bento.kpiDisplayedSub}{' '}
                <span className="font-mono-tabular">{totalZonesCount}</span>
              </p>
            </div>
          </section>

          {/* Interactive Filters Bento Block */}
          <section className="glass-panel rounded-2xl border p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
              <h2 className="text-xs font-bold text-slate-900">{t.bento.filtersTitle}</h2>
              <button
                type="button"
                onClick={onResetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.bento.resetFilters}</span>
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {/* Filter 1: Priority */}
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
                  {t.bento.filterPriorityLabel}
                </p>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-200/60 p-1">
                  {priorityOptions.map((opt) => {
                    const active = filters.priority === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onFilterChange({ ...filters, priority: opt.value })
                        }
                        className={`min-h-[40px] cursor-pointer truncate whitespace-nowrap rounded-lg px-1.5 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                          active
                            ? 'bg-white text-emerald-900 shadow-xs'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filter 2: City Side */}
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
                  {t.bento.filterSideLabel}
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/60 p-1">
                  {sideOptions.map((opt) => {
                    const active = filters.side === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onFilterChange({ ...filters, side: opt.value })
                        }
                        className={`min-h-[40px] cursor-pointer truncate whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                          active
                            ? 'bg-white text-emerald-900 shadow-xs'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filter 3: Water Access */}
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
                  {t.bento.filterWaterLabel}
                </p>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-200/60 p-1">
                  {waterOptions.map((opt) => {
                    const active = filters.water === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onFilterChange({ ...filters, water: opt.value })
                        }
                        className={`min-h-[40px] cursor-pointer truncate whitespace-nowrap rounded-lg px-1.5 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                          active
                            ? 'bg-white text-emerald-900 shadow-xs'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Top 3 Priority Cells Bento Block */}
          <section className="glass-panel rounded-2xl border p-4">
            <div className="border-b border-slate-200/70 pb-2.5">
              <h2 className="text-xs font-bold text-slate-900">
                {t.bento.topZonesTitle}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {t.bento.topZonesSubtitle}
              </p>
            </div>

            {topThreeZones.length === 0 ? (
              <div className="py-5 text-center">
                <p className="text-xs font-bold text-slate-800">{t.bento.emptyTitle}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  {t.bento.emptyDescription}
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.bento.resetFilters}</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/60">
                {topThreeZones.map((zone, idx) => {
                  const isSelected = selectedZoneId === zone.id;
                  const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
                  const color = getPriorityColor(zone.priority_level);

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleZoneClick(zone)}
                      className={`group -mx-2 flex min-h-[44px] w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-start transition-colors duration-150 first:mt-1 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                        isSelected
                          ? 'bg-emerald-50/90'
                          : 'hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="font-mono-tabular mt-0.5 text-xs font-bold text-slate-400">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                            {zoneName}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                            <span>{t.sidesShort[zone.side]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular" dir="ltr">
                              NDVI {zone.ndvi.toFixed(2)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular" dir="ltr">
                              {zone.lst_c.toFixed(1)} °C
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="text-end">
                          <span
                            className="font-mono-tabular block text-sm font-bold"
                            style={{ color }}
                            dir="ltr"
                          >
                            {zone.priority_score}
                          </span>
                          <span className="block text-[10px] font-medium text-slate-500">
                            {t.bento.priorityShort[zone.priority_level]}
                          </span>
                        </div>
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-emerald-700"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Open Data Downloads for Judges */}
          <section className="glass-panel rounded-2xl border p-3.5">
            <h2 className="text-xs font-bold text-slate-900">{t.bento.downloadsTitle}</h2>
            <p className="mt-0.5 text-[11px] text-slate-600" dir="ltr">
              {t.bento.downloadsSubtitle} · {resolutionLabel}
            </p>
            <div
              className={`mt-2.5 grid gap-2 ${
                regionMeta.geoJsonFile ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {regionMeta.geoJsonFile && (
                <a
                  href={regionMeta.geoJsonFile}
                  download
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>{t.bento.downloadGeoJson}</span>
                </a>
              )}
              <a
                href={regionMeta.csvFile}
                download
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
              >
                <Download className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>{t.bento.downloadCsv}</span>
              </a>
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
