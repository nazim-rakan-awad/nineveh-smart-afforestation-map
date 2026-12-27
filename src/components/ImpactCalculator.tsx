import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Droplets,
  Info,
  Leaf,
  ThermometerSnowflake,
  Trees,
  Wind,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import {
  estimatePlantingImpact,
  type IrrigationModeKey,
  type SpeciesMixKey,
} from '../lib/impact';
import { REGION_MAP } from '../lib/multihazard';
import type { Language, RegionKey, Zone } from '../types';

interface ImpactCalculatorProps {
  lang: Language;
  region: RegionKey;
  zone: Zone | null;
  isOpen: boolean;
  onClose: () => void;
  onClearZone: () => void;
}

const SPECIES_KEYS: SpeciesMixKey[] = [
  'native_mix',
  'sidr_olive',
  'windbreak_belt',
  'shade_street',
];

const IRRIGATION_KEYS: IrrigationModeKey[] = [
  'drip',
  'treated_greywater',
  'surface',
];

const TREE_PRESETS = [50, 150, 500, 1000];

export function ImpactCalculator({
  lang,
  region,
  zone,
  isOpen,
  onClose,
  onClearZone,
}: ImpactCalculatorProps) {
  const [treeCount, setTreeCount] = useState<number>(250);
  const [speciesMix, setSpeciesMix] = useState<SpeciesMixKey>('native_mix');
  const [irrigationMode, setIrrigationMode] = useState<IrrigationModeKey>('drip');

  const t = TRANSLATIONS[lang];

  // Auto-suggest a matching species profile when opening on a specific zone hazard
  useEffect(() => {
    if (!zone) return;
    if (zone.primary_hazard === 'dust') {
      setSpeciesMix('windbreak_belt');
    } else if (zone.primary_hazard === 'heat') {
      setSpeciesMix('shade_street');
    } else if (zone.water_access === 'low') {
      setSpeciesMix('sidr_olive');
    } else {
      setSpeciesMix('native_mix');
    }
  }, [zone]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const estimate = useMemo(
    () =>
      estimatePlantingImpact({
        treeCount,
        speciesMix,
        irrigationMode,
        region,
        zone,
      }),
    [treeCount, speciesMix, irrigationMode, region, zone]
  );

  if (!isOpen) return null;

  const regionMeta = REGION_MAP[zone?.region ?? region];
  const waterFitMessage =
    zone?.water_access === 'high'
      ? t.calculator.waterFitHigh
      : zone?.water_access === 'medium'
        ? t.calculator.waterFitMedium
        : zone?.water_access === 'low'
          ? t.calculator.waterFitLow
          : null;

  const waterFitClass =
    zone?.water_access === 'high'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : zone?.water_access === 'medium'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-rose-200 bg-rose-50 text-rose-900';

  return (
    <>
      <div
        className="fixed inset-0 z-[1010] bg-slate-900/30 backdrop-blur-[2px]"
        aria-hidden="true"
        onClick={onClose}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={t.calculator.title}
        className="animate-sheet-in glass-sheet-surface pb-safe fixed inset-x-0 bottom-0 z-[1020] flex max-h-[90dvh] flex-col overflow-hidden rounded-t-3xl border border-white/80 sm:animate-drawer-in sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100vh-4rem)] sm:w-[min(660px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-4 pt-3 pb-3.5 sm:px-5 sm:pt-4">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"
              aria-hidden="true"
            >
              <Calculator className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                {t.calculator.title}
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-slate-500">
                {t.calculator.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.calculator.closeAria}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {/* Linked Zone / Region Banner */}
          <div className="glass-list-item flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs">
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500">
                {t.calculator.linkedZone}
              </span>
              <span className="text-[13.5px] font-bold tracking-[-0.01em] text-slate-900">
                {zone
                  ? lang === 'ar'
                    ? zone.name_ar
                    : zone.name_en
                  : `${t.calculator.customSite} — ${lang === 'ar' ? regionMeta.name_ar : regionMeta.name_en}`}
              </span>
              {zone && (
                <span
                  dir="ltr"
                  className="font-mono-tabular ms-2 text-[11px] font-medium text-slate-500"
                >
                  LST {zone.lst_c.toFixed(1)} °C · NDVI {zone.ndvi.toFixed(3)}
                </span>
              )}
            </div>
            {zone && (
              <button
                type="button"
                onClick={onClearZone}
                className="glass-btn-subtle cursor-pointer rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:text-emerald-900"
              >
                {t.calculator.resetZoneBtn}
              </button>
            )}
          </div>

          {/* Reactive Frosted Output KPI Tiles */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="glass-kpi rounded-2xl p-3.5">
              <div className="flex items-start gap-1.5 text-[11px] font-semibold leading-tight text-sky-800">
                <ThermometerSnowflake className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{t.calculator.kpiCooling}</span>
              </div>
              <p
                dir="ltr"
                className="font-mono-tabular mt-2.5 text-[22px] font-bold leading-none tracking-[-0.03em] text-slate-900 sm:text-[23px]"
              >
                -{estimate.coolingDeltaC.toFixed(2)} °C
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                {t.calculator.kpiCoolingSub}
              </p>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <div className="flex items-start gap-1.5 text-[11px] font-semibold leading-tight text-cyan-800">
                <Droplets className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{t.calculator.kpiWater}</span>
              </div>
              <p
                dir="ltr"
                className="font-mono-tabular mt-2.5 text-[22px] font-bold leading-none tracking-[-0.03em] text-slate-900 sm:text-[23px]"
              >
                {estimate.freshwaterM3PerWeek.toFixed(1)} m³
              </p>
              <p className="font-mono-tabular mt-1.5 text-[11px] leading-snug text-slate-500" dir="ltr">
                {Math.round(estimate.litersPerDay).toLocaleString()} L/day
              </p>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <div className="flex items-start gap-1.5 text-[11px] font-semibold leading-tight text-emerald-800">
                <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{t.calculator.kpiCo2}</span>
              </div>
              <p
                dir="ltr"
                className="font-mono-tabular mt-2.5 text-[22px] font-bold leading-none tracking-[-0.03em] text-slate-900 sm:text-[23px]"
              >
                {estimate.annualCo2Tons.toFixed(1)} t
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                ≈ {estimate.equivalentCars.toFixed(1)} {t.calculator.carsOffset}
              </p>
            </div>

            <div className="glass-kpi rounded-2xl p-3.5">
              <div className="flex items-start gap-1.5 text-[11px] font-semibold leading-tight text-teal-800">
                <Trees className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{t.calculator.kpiCanopy}</span>
              </div>
              <p
                dir="ltr"
                className="font-mono-tabular mt-2.5 text-[22px] font-bold leading-none tracking-[-0.03em] text-slate-900 sm:text-[23px]"
              >
                {estimate.canopyAreaM2.toLocaleString()} m²
              </p>
              <p className="font-mono-tabular mt-1.5 text-[11px] leading-snug text-slate-500" dir="ltr">
                {estimate.canopyCoveragePct.toFixed(1)}% cell
              </p>
            </div>
          </div>

          {/* Honest Modeled Estimate Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/75 px-3.5 py-2.5 text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0 text-[11px] leading-relaxed">
              <p className="font-bold text-amber-950">{t.calculator.estimateBadgeTitle}</p>
              <p className="mt-0.5 text-amber-900/90">{t.calculator.estimateBadgeBody}</p>
            </div>
          </div>

          {/* Dust Capture Progress Strip */}
          <div className="border-b border-slate-200/75 pb-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Wind className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                {t.calculator.dustReduction}
              </span>
              <span className="font-mono-tabular font-bold text-slate-900" dir="ltr">
                {estimate.dustCapturePct} / 100
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-amber-600 transition-all duration-200"
                style={{ width: `${estimate.dustCapturePct}%` }}
              />
            </div>
          </div>

          {/* Tree Count Slider + Presets */}
          <div className="space-y-2 rounded-xl border border-slate-200/90 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="impact-tree-count"
                className="text-xs font-bold text-slate-900"
              >
                {t.calculator.treeCountLabel}
              </label>
              <input
                id="impact-tree-count"
                type="number"
                min={10}
                max={2500}
                step={10}
                value={treeCount}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (Number.isFinite(next)) {
                    setTreeCount(Math.min(2500, Math.max(10, Math.round(next))));
                  }
                }}
                dir="ltr"
                className="font-mono-tabular min-h-[36px] w-[88px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-center text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <input
              type="range"
              min={10}
              max={2500}
              step={10}
              value={treeCount}
              onChange={(e) => setTreeCount(Number(e.target.value))}
              aria-label={t.calculator.treeCountLabel}
              className="w-full cursor-pointer accent-emerald-700"
            />

            <div className="flex flex-wrap gap-1.5 pt-1">
              {TREE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTreeCount(preset)}
                  className={`font-mono-tabular min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                    treeCount === preset
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Species Profile Selector */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-slate-900">
              {t.calculator.speciesMixLabel}
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SPECIES_KEYS.map((key) => {
                const active = speciesMix === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSpeciesMix(key)}
                    className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-start text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                      active
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t.calculator.speciesMixes[key]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Irrigation Mode Selector */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-slate-900">
              {t.calculator.irrigationLabel}
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {IRRIGATION_KEYS.map((key) => {
                const active = irrigationMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setIrrigationMode(key)}
                    className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                      active
                        ? 'border-sky-700 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t.calculator.irrigationModes[key]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone-specific Water Suitability Advice */}
          {waterFitMessage && (
            <p className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${waterFitClass}`}>
              {waterFitMessage}
            </p>
          )}

          {zone && (
            <p className="text-[11px] text-slate-600">
              <span className="font-semibold text-slate-800">
                {t.calculator.recommendedNote}
              </span>{' '}
              {(lang === 'ar'
                ? zone.recommended_species_ar
                : zone.recommended_species_en
              ).join(' · ')}
            </p>
          )}

          <p className="border-t border-slate-200/70 pt-3 text-center text-[11px] leading-relaxed text-slate-500">
            {t.calculator.methodologyNote}
          </p>
        </div>
      </section>
    </>
  );
}
