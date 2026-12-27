import { REGION_MAP } from './multihazard';
import type { RegionKey, Zone } from '../types';

export type SpeciesMixKey =
  | 'native_mix'
  | 'sidr_olive'
  | 'windbreak_belt'
  | 'shade_street';

export type IrrigationModeKey = 'drip' | 'treated_greywater' | 'surface';

interface SpeciesProfile {
  key: SpeciesMixKey;
  canopyAreaM2: number; // average mature canopy area per tree
  summerLitersPerWeek: number; // drip baseline liters/tree/week in peak summer
  co2KgPerYear: number; // mature annual sequestration kg/tree/year
  coolingMultiplier: number; // relative evapotranspiration/shade efficiency
  dustCaptureScore: number; // 0-100 leaf roughness & windbreak rating
}

const SPECIES_PROFILES: Record<SpeciesMixKey, SpeciesProfile> = {
  native_mix: {
    key: 'native_mix',
    canopyAreaM2: 26,
    summerLitersPerWeek: 75,
    co2KgPerYear: 19,
    coolingMultiplier: 1.0,
    dustCaptureScore: 76,
  },
  sidr_olive: {
    key: 'sidr_olive',
    canopyAreaM2: 22,
    summerLitersPerWeek: 60,
    co2KgPerYear: 17,
    coolingMultiplier: 0.92,
    dustCaptureScore: 72,
  },
  windbreak_belt: {
    key: 'windbreak_belt',
    canopyAreaM2: 32,
    summerLitersPerWeek: 92,
    co2KgPerYear: 23,
    coolingMultiplier: 1.04,
    dustCaptureScore: 92,
  },
  shade_street: {
    key: 'shade_street',
    canopyAreaM2: 30,
    summerLitersPerWeek: 88,
    co2KgPerYear: 21,
    coolingMultiplier: 1.15,
    dustCaptureScore: 68,
  },
};

const IRRIGATION_FACTORS: Record<IrrigationModeKey, number> = {
  drip: 1.0,
  treated_greywater: 0.55, // net potable/freshwater demand factor
  surface: 1.65,
};

export interface ImpactEstimate {
  canopyAreaM2: number;
  canopyCoveragePct: number;
  coolingDeltaC: number;
  freshwaterM3PerWeek: number;
  litersPerDay: number;
  annualCo2Tons: number;
  equivalentCars: number;
  dustCapturePct: number;
}

export function estimatePlantingImpact(params: {
  treeCount: number;
  speciesMix: SpeciesMixKey;
  irrigationMode: IrrigationModeKey;
  region: RegionKey;
  zone: Zone | null;
}): ImpactEstimate {
  const count = Math.max(0, Math.round(params.treeCount));
  const profile = SPECIES_PROFILES[params.speciesMix];
  const waterFactor = IRRIGATION_FACTORS[params.irrigationMode];
  const cellSizeM = REGION_MAP[params.zone?.region ?? params.region].cell_size_m;
  const referenceAreaM2 = Math.max(cellSizeM * cellSizeM, 1);

  const canopyAreaM2 = count * profile.canopyAreaM2;
  const canopyCoveragePct = Math.min(100, (canopyAreaM2 / referenceAreaM2) * 100);

  // Conservative semi-arid urban canopy cooling estimate:
  // Localized corridor/cell surface cooling scales sub-linearly with canopy cover
  // and slightly higher marginal benefit in hotter (>50 °C LST) zones.
  const heatBoost = params.zone && params.zone.lst_c >= 50 ? 1.12 : 1.0;
  const rawCooling =
    Math.min(1, canopyAreaM2 / Math.max(referenceAreaM2 * 0.12, 18000)) *
    3.6 *
    profile.coolingMultiplier *
    heatBoost;
  const coolingDeltaC = Math.min(4.5, Math.max(0.05, Number(rawCooling.toFixed(2))));

  const summerLitersPerWeekTotal =
    count * profile.summerLitersPerWeek * waterFactor;
  const freshwaterM3PerWeek = summerLitersPerWeekTotal / 1000;
  const litersPerDay = summerLitersPerWeekTotal / 7;

  const annualCo2Tons = (count * profile.co2KgPerYear) / 1000;
  const equivalentCars = annualCo2Tons / 4.6; // ~4.6 t CO2/year per typical passenger car

  const dustCoverageScale = Math.min(1, count / 450);
  const dustCapturePct = Math.round(
    profile.dustCaptureScore * (0.45 + 0.55 * dustCoverageScale)
  );

  return {
    canopyAreaM2,
    canopyCoveragePct,
    coolingDeltaC: count === 0 ? 0 : coolingDeltaC,
    freshwaterM3PerWeek,
    litersPerDay,
    annualCo2Tons,
    equivalentCars,
    dustCapturePct: count === 0 ? 0 : dustCapturePct,
  };
}
