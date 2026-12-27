import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import { getPriorityColor } from '../lib/scoring';
import type {
  CitySide,
  Language,
  PriorityLevel,
  WaterAccess,
  Zone,
  ZoneFilters,
} from '../types';

interface StatsBentoProps {
  lang: Language;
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

  return (
    <>
      {/* Mobile Compact Collapsible Bar (< lg) */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/90 px-4 py-2 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span className="font-mono-tabular font-semibold text-slate-900">
            {stats.displayedCount} / {totalZonesCount}
          </span>
          <span className="truncate">{t.bento.statsSummary}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="font-mono-tabular shrink-0 font-semibold text-red-600">
            {stats.criticalCount} {t.bento.priorityShort.critical}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <span>
            {mobileExpanded ? t.bento.mobileToggleHide : t.bento.mobileToggleShow}
          </span>
          {mobileExpanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Bento Grid Panel: Drawer overlay on mobile when open; static sidebar on desktop (lg+) */}
      <aside
        aria-label={t.bento.mobileToggleShow}
        className={`${
          mobileExpanded
            ? 'absolute inset-x-0 top-[53px] z-30 max-h-[calc(100%-53px)] overflow-y-auto border-b border-slate-200/90 bg-slate-50/92 shadow-lg backdrop-blur-xl'
            : 'hidden'
        } lg:static lg:z-10 lg:block lg:h-full lg:w-[390px] lg:shrink-0 lg:overflow-y-auto lg:border-e lg:border-b-0 lg:border-slate-200/90 lg:bg-slate-50/90 lg:shadow-none xl:w-[420px]`}
      >
        <div className="space-y-3 p-4">
          {/* 4-Card KPI Bento Grid */}
          <section aria-label={t.bento.mobileToggleShow} className="grid grid-cols-2 gap-2.5">
            {/* KPI 1: Critical Zones */}
            <div className="rounded-xl border border-slate-200/90 bg-white/85 p-3.5 backdrop-blur-md">
              <p className="text-xs font-medium text-slate-500">{t.bento.kpiCritical}</p>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-red-600">
                  {stats.criticalCount}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{t.bento.kpiCriticalSub}</p>
            </div>

            {/* KPI 2: Average LST */}
            <div className="rounded-xl border border-slate-200/90 bg-white/85 p-3.5 backdrop-blur-md">
              <p className="text-xs font-medium text-slate-500">{t.bento.kpiAvgLst}</p>
              <div className="mt-1.5 flex items-baseline gap-1" dir="ltr">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
                  {stats.avgLst !== null ? stats.avgLst.toFixed(1) : '—'}
                </span>
                {stats.avgLst !== null && (
                  <span className="font-mono-tabular text-xs font-medium text-slate-400">
                    °C
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{t.bento.kpiAvgLstSub}</p>
            </div>

            {/* KPI 3: Average NDVI */}
            <div className="rounded-xl border border-slate-200/90 bg-white/85 p-3.5 backdrop-blur-md">
              <p className="text-xs font-medium text-slate-500">{t.bento.kpiAvgNdvi}</p>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-emerald-700">
                  {stats.avgNdvi !== null ? stats.avgNdvi.toFixed(2) : '—'}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{t.bento.kpiAvgNdviSub}</p>
            </div>

            {/* KPI 4: Displayed Locations */}
            <div className="rounded-xl border border-slate-200/90 bg-white/85 p-3.5 backdrop-blur-md">
              <p className="text-xs font-medium text-slate-500">{t.bento.kpiDisplayed}</p>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
                  {stats.displayedCount}
                </span>
                <span className="font-mono-tabular text-xs text-slate-400">
                  / {totalZonesCount}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {t.bento.kpiDisplayedSub}{' '}
                <span className="font-mono-tabular">{totalZonesCount}</span>
              </p>
            </div>
          </section>

          {/* Interactive Filters Bento Block */}
          <section className="rounded-xl border border-slate-200/90 bg-white/85 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <h2 className="text-xs font-bold text-slate-900">{t.bento.filtersTitle}</h2>
              <button
                type="button"
                onClick={onResetFilters}
                disabled={!hasActiveFilters}
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.bento.resetFilters}</span>
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {/* Filter 1: Priority */}
              <div>
                <p className="mb-1.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterPriorityLabel}
                </p>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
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
                        className={`min-h-[34px] cursor-pointer truncate whitespace-nowrap rounded-md px-1.5 py-1 text-xs font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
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
                <p className="mb-1.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterSideLabel}
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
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
                        className={`min-h-[34px] cursor-pointer truncate whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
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
                <p className="mb-1.5 text-[11px] font-medium text-slate-500">
                  {t.bento.filterWaterLabel}
                </p>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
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
                        className={`min-h-[34px] cursor-pointer truncate whitespace-nowrap rounded-md px-1.5 py-1 text-xs font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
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

          {/* Top 3 Priority Zones Bento Block */}
          <section className="rounded-xl border border-slate-200/90 bg-white/85 p-4 backdrop-blur-md">
            <div className="border-b border-slate-100 pb-2.5">
              <h2 className="text-xs font-bold text-slate-900">{t.bento.topZonesTitle}</h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {t.bento.topZonesSubtitle}
              </p>
            </div>

            {topThreeZones.length === 0 ? (
              <div className="py-5 text-center">
                <p className="text-xs font-semibold text-slate-800">
                  {t.bento.emptyTitle}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {t.bento.emptyDescription}
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-3 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.bento.resetFilters}</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {topThreeZones.map((zone, idx) => {
                  const isSelected = selectedZoneId === zone.id;
                  const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
                  const color = getPriorityColor(zone.priority_level);

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleZoneClick(zone)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-start transition-colors duration-150 first:pt-2.5 last:pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                        isSelected
                          ? 'bg-emerald-50/60 px-2 -mx-2 rounded-lg'
                          : 'hover:bg-slate-50/80 px-2 -mx-2 rounded-lg'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-slate-400">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                            {zoneName}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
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
                          >
                            {zone.priority_score}
                          </span>
                          <span className="block text-[10px] font-medium text-slate-400">
                            {t.bento.priorityShort[zone.priority_level]}
                          </span>
                        </div>
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 group-hover:text-emerald-700"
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
          <section className="rounded-xl border border-slate-200/90 bg-white/85 p-3.5 backdrop-blur-md">
            <h2 className="text-xs font-bold text-slate-900">{t.bento.downloadsTitle}</h2>
            <p className="mt-0.5 text-[11px] text-slate-500" dir="ltr">
              {t.bento.downloadsSubtitle}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <a
                href="/data/mosul_priority_grid.geojson"
                download="mosul_priority_grid.geojson"
                className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <Download className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>{t.bento.downloadGeoJson}</span>
              </a>
              <a
                href="/data/mosul_satellite_grid_750m_2026.csv"
                download="mosul_satellite_grid_750m_2026.csv"
                className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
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
