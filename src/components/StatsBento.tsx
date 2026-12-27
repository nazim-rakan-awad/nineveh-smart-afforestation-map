import { useMemo } from 'react';
import {
  ArrowUpRight,
  Download,
  Flame,
  RotateCcw,
  ShieldAlert,
  Wind,
  X,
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
  mobileOpen: boolean;
  onCloseMobile: () => void;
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
  mobileOpen,
  onCloseMobile,
}: StatsBentoProps) {
  const t = TRANSLATIONS[lang];
  const isAr = lang === 'ar';
  const regionMeta = REGION_MAP[region];

  const stats = useMemo(() => {
    const count = filteredZones.length;
    if (count === 0) {
      return {
        criticalCount: 0,
        criticalPct: 0,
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
      criticalPct: Math.round((criticalCount / count) * 100),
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
    onCloseMobile();
  };

  const handleNationalClick = (targetRegion: RegionKey, layer: HazardLayer) => {
    onJumpToRegionLayer(targetRegion, layer);
    onCloseMobile();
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

  // Calibrated visual gauges for hero KPIs (purely visual proportion)
  const thermalGaugePct =
    stats.avgLst !== null
      ? Math.min(100, Math.max(8, Math.round(((stats.avgLst - 32) / 28) * 100)))
      : 0;
  const ndviGaugePct =
    stats.avgNdvi !== null
      ? Math.min(100, Math.max(4, Math.round((stats.avgNdvi / 0.5) * 100)))
      : 0;
  const displayedGaugePct =
    totalZonesCount > 0
      ? Math.min(100, Math.round((stats.displayedCount / totalZonesCount) * 100))
      : 0;

  return (
    <>
      {/* Mobile Bottom-Sheet Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[540] bg-slate-900/35 backdrop-blur-[2px] lg:hidden"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      {/* Luminous Glass Atlas Sidebar (Desktop) / Smooth Frosted Sheet (Mobile) */}
      <aside
        aria-label={t.bento.mobileToggleShow}
        className={`${
          mobileOpen
            ? 'animate-sheet-in glass-sheet-surface fixed inset-x-0 bottom-0 z-[560] flex max-h-[82dvh] flex-col rounded-t-3xl border-t border-white/80 shadow-2xl'
            : 'hidden glass-atlas-shell'
        } lg:static lg:z-10 lg:flex lg:h-full lg:w-[376px] lg:shrink-0 lg:flex-col lg:rounded-none lg:border-t-0 lg:border-e lg:border-slate-200/75 lg:shadow-[1px_0_24px_-12px_rgba(15,23,42,0.08)] xl:w-[404px]`}
      >
        {/* Mobile grab handle & dismiss header */}
        <div className="shrink-0 lg:hidden">
          <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-slate-300/90" aria-hidden="true" />
          <div className="flex items-center justify-between border-b border-slate-200/60 px-5 pt-3 pb-3">
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.015em] text-slate-900">
                {lang === 'ar' ? regionMeta.name_ar : regionMeta.name_en}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                <span className="font-mono-tabular font-medium" dir="ltr">
                  {resolutionLabel}
                </span>{' '}
                <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-tabular font-medium" dir="ltr">
                  {stats.displayedCount}/{totalZonesCount}
                </span>{' '}
                {t.bento.statsSummary}
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={isAr ? 'إغلاق اللوحة' : 'Close insights'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Frosted Atlas Body */}
        <div className="pb-safe flex-1 overflow-y-auto px-4 py-4 lg:px-5 lg:py-5 space-y-5">
          {/* Desktop Region Context Header */}
          <div className="hidden lg:block px-0.5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[21px] font-bold leading-tight tracking-[-0.025em] text-slate-900">
                {lang === 'ar' ? regionMeta.name_ar : regionMeta.name_en}
              </h2>
              <span
                className="font-mono-tabular shrink-0 text-[11px] font-medium text-slate-500"
                dir="ltr"
              >
                {resolutionLabel} · {totalZonesCount}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {t.satelliteBadge}
            </p>
          </div>

          {/* Luminous Frosted 2×2 KPI Tiles */}
          <section
            aria-label={t.bento.mobileToggleShow}
            className="grid grid-cols-2 gap-2.5"
          >
            <div className="glass-kpi rounded-2xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">
                {t.bento.kpiCritical}
              </p>
              <div className="mt-2 flex items-baseline gap-1.5" dir="ltr">
                <span className="font-mono-tabular text-[28px] font-bold leading-none tracking-[-0.035em] text-red-700">
                  {stats.criticalCount}
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-slate-500">
                  {stats.criticalPct}%
                </span>
              </div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 to-rose-600 transition-transform duration-300"
                  style={{ width: `${stats.criticalPct}%` }}
                />
              </div>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">
                {t.bento.kpiAvgLst}
              </p>
              <div className="mt-2 flex items-baseline gap-1" dir="ltr">
                <span className="font-mono-tabular text-[28px] font-bold leading-none tracking-[-0.035em] text-slate-900">
                  {stats.avgLst !== null ? stats.avgLst.toFixed(1) : '—'}
                </span>
                {stats.avgLst !== null && (
                  <span className="font-mono-tabular text-xs font-medium text-slate-500">
                    °C
                  </span>
                )}
              </div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-600 transition-transform duration-300"
                  style={{ width: `${thermalGaugePct}%` }}
                />
              </div>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">
                {t.bento.kpiAvgNdvi}
              </p>
              <div className="mt-2 flex items-baseline gap-1.5" dir="ltr">
                <span className="font-mono-tabular text-[28px] font-bold leading-none tracking-[-0.035em] text-emerald-700">
                  {stats.avgNdvi !== null ? stats.avgNdvi.toFixed(2) : '—'}
                </span>
              </div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-600 transition-transform duration-300"
                  style={{ width: `${ndviGaugePct}%` }}
                />
              </div>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <p className="text-[11px] font-semibold text-slate-500">
                {t.bento.kpiDisplayed}
              </p>
              <div className="mt-2 flex items-baseline gap-1" dir="ltr">
                <span className="font-mono-tabular text-[28px] font-bold leading-none tracking-[-0.035em] text-slate-900">
                  {stats.displayedCount}
                </span>
                <span className="font-mono-tabular text-xs font-medium text-slate-500">
                  / {totalZonesCount}
                </span>
              </div>
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-slate-500 to-slate-800 transition-transform duration-300"
                  style={{ width: `${displayedGaugePct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Top 3 Priority Zone Cards (Frosted Interactive Cards with Smooth Hover Lift) */}
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2 px-0.5">
              <h3 className="text-[13px] font-bold tracking-[-0.01em] text-slate-900">
                {t.bento.topZonesTitle}
              </h3>
              <span className="text-[11px] font-medium text-slate-500">
                {t.bento.flyToHint}
              </span>
            </div>

            {topThreeZones.length === 0 ? (
              <div className="glass-kpi rounded-2xl px-4 py-6 text-center">
                <p className="text-[13px] font-bold text-slate-800">{t.bento.emptyTitle}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {t.bento.emptyDescription}
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-3.5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.bento.resetFilters}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {topThreeZones.map((zone, idx) => {
                  const isSelected = selectedZoneId === zone.id;
                  const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
                  const color = getPriorityColor(zone.priority_level);

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleZoneClick(zone)}
                      className={`glass-card group flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                        isSelected ? 'glass-card-active' : ''
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span
                          dir="ltr"
                          className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold transition-colors duration-200 ${
                            isSelected
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-slate-900/[0.05] text-slate-600 group-hover:bg-emerald-700/10 group-hover:text-emerald-800'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-bold leading-snug tracking-[-0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-800">
                            {zoneName}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                            <span>{t.sidesShort[zone.side]}</span>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-slate-600" dir="ltr">
                              {zone.lst_c.toFixed(1)} °C
                            </span>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-slate-600" dir="ltr">
                              NDVI {zone.ndvi.toFixed(2)}
                            </span>
                          </p>
                          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.max(0, zone.priority_score))}%`,
                                backgroundColor: color,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end justify-between gap-1.5 self-stretch">
                        <div className="flex items-baseline gap-0.5" dir="ltr">
                          <span
                            className="font-mono-tabular text-[19px] font-bold leading-none tracking-[-0.025em]"
                            style={{ color }}
                          >
                            {zone.priority_score}
                          </span>
                          <span className="font-mono-tabular text-[10px] font-medium text-slate-400">
                            /100
                          </span>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 text-slate-400 transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-700 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Frosted Segmented Filters */}
          <section className="border-t border-slate-200/65 pt-4 space-y-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="text-[13px] font-bold tracking-[-0.01em] text-slate-900">
                {t.bento.filtersTitle}
              </h3>
              <button
                type="button"
                onClick={onResetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-white/80 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.bento.resetFilters}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <p className="mb-1.5 px-0.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterPriorityLabel}
                </p>
                <div className="glass-seg-track grid grid-cols-4 gap-0.5 rounded-xl p-0.5">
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
                        className={`min-h-[38px] cursor-pointer truncate whitespace-nowrap rounded-[10px] px-1.5 text-xs font-semibold transition-all duration-150 sm:min-h-[32px] ${
                          active
                            ? 'bg-white text-slate-900 shadow-[0_1px_4px_rgba(15,23,42,0.1)]'
                            : 'text-slate-600 hover:bg-white/40 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 px-0.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterSideLabel}
                </p>
                <div className="glass-seg-track grid grid-cols-3 gap-0.5 rounded-xl p-0.5">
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
                        className={`min-h-[38px] cursor-pointer truncate whitespace-nowrap rounded-[10px] px-2 text-xs font-semibold transition-all duration-150 sm:min-h-[32px] ${
                          active
                            ? 'bg-white text-slate-900 shadow-[0_1px_4px_rgba(15,23,42,0.1)]'
                            : 'text-slate-600 hover:bg-white/40 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 px-0.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterWaterLabel}
                </p>
                <div className="glass-seg-track grid grid-cols-4 gap-0.5 rounded-xl p-0.5">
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
                        className={`min-h-[38px] cursor-pointer truncate whitespace-nowrap rounded-[10px] px-1.5 text-xs font-semibold transition-all duration-150 sm:min-h-[32px] ${
                          active
                            ? 'bg-white text-slate-900 shadow-[0_1px_4px_rgba(15,23,42,0.1)]'
                            : 'text-slate-600 hover:bg-white/40 hover:text-slate-900'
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

          {/* National Snapshot Leaderboard (Refined Frosted List Items) */}
          {nationalLeaders && (
            <section
              aria-label={t.national.title}
              className="border-t border-slate-200/65 pt-4 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-2 px-0.5">
                <h3 className="text-[13px] font-bold tracking-[-0.01em] text-slate-900">
                  {t.national.title}
                </h3>
                <span className="text-[11px] font-medium text-slate-500">
                  {t.national.jumpHint}
                </span>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.highestNo2.key, 'air')
                  }
                  className="glass-list-item group flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-start"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700 transition-colors group-hover:bg-purple-100">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-slate-900">
                        {lang === 'ar'
                          ? nationalLeaders.highestNo2.name_ar
                          : nationalLeaders.highestNo2.name_en}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t.national.highestAir}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className="font-mono-tabular text-xs font-bold text-purple-900"
                      dir="ltr"
                    >
                      {nationalLeaders.highestNo2.avg_no2_umol_m2.toFixed(1)}
                      <span className="ms-0.5 text-[10px] font-medium text-purple-700/80">
                        μmol/m²
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-purple-700 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.dustiest.key, 'dust')
                  }
                  className="glass-list-item group flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-start"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition-colors group-hover:bg-amber-100">
                      <Wind className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-slate-900">
                        {lang === 'ar'
                          ? nationalLeaders.dustiest.name_ar
                          : nationalLeaders.dustiest.name_en}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t.national.highestDust}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className="font-mono-tabular text-xs font-bold text-amber-900"
                      dir="ltr"
                    >
                      {nationalLeaders.dustiest.avg_aer_ai.toFixed(2)}
                      <span className="ms-0.5 text-[10px] font-medium text-amber-700/80">
                        AI
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-700 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleNationalClick(nationalLeaders.hottest.key, 'heat')
                  }
                  className="glass-list-item group flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-start"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700 transition-colors group-hover:bg-red-100">
                      <Flame className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-slate-900">
                        {lang === 'ar'
                          ? nationalLeaders.hottest.name_ar.replace('محافظة ', '')
                          : nationalLeaders.hottest.name_en.replace(' Governorate', '')}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t.national.highestHeat}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className="font-mono-tabular text-xs font-bold text-red-800"
                      dir="ltr"
                    >
                      {nationalLeaders.hottest.avg_lst_c.toFixed(1)} °C
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-red-700 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </div>
            </section>
          )}

          {/* Open Data Downloads */}
          <section className="border-t border-slate-200/65 pt-4 pb-1">
            <h3 className="px-0.5 text-[13px] font-bold tracking-[-0.01em] text-slate-900">
              {t.bento.downloadsTitle}
            </h3>
            <p className="mt-0.5 px-0.5 text-[11px] font-medium text-slate-500" dir="ltr">
              {t.bento.downloadsSubtitle} · {resolutionLabel}
            </p>
            <div className="mt-3 flex items-center gap-2">
              {regionMeta.geoJsonFile && (
                <a
                  href={regionMeta.geoJsonFile}
                  download
                  className="glass-btn-subtle inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 hover:text-emerald-900"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>{t.bento.downloadGeoJson}</span>
                </a>
              )}
              <a
                href={regionMeta.csvFile}
                download
                className="glass-btn-subtle inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 hover:text-emerald-900"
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
