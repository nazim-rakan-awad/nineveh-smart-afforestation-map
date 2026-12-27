import type { PriorityLevel, WaterAccess } from '../types';

export const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  critical: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

export const PRIORITY_BADGE_CLASSES: Record<PriorityLevel, string> = {
  critical: 'text-red-700 bg-red-50 border-red-200/80',
  medium: 'text-amber-700 bg-amber-50 border-amber-200/80',
  low: 'text-emerald-700 bg-emerald-50 border-emerald-200/80',
};

export const WATER_TEXT_CLASSES: Record<WaterAccess, string> = {
  high: 'text-sky-700',
  medium: 'text-amber-700',
  low: 'text-rose-700',
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function minMaxNormalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

/**
 * Scientific Priority Score Formula for Mosul:
 * Low_NDVI      = 1 - Norm(NDVI)            [0.00, 0.55]
 * High_LST      = Norm(LST_C)               [34°C, 52°C]
 * Pop_Proximity = Norm(Population_Proximity)[0.00, 1.00]
 * Priority_Score = round(100 * (0.40 * Low_NDVI + 0.35 * High_LST + 0.25 * Pop_Proximity))
 */
export function calculatePriorityScore(
  ndvi: number,
  lstC: number,
  populationProximity: number
): number {
  const lowNdvi = 1 - minMaxNormalize(ndvi, 0.0, 0.55);
  const highLst = minMaxNormalize(lstC, 34.0, 52.0);
  const popProx = minMaxNormalize(populationProximity, 0.0, 1.0);

  return Math.round(100 * (0.4 * lowNdvi + 0.35 * highLst + 0.25 * popProx));
}

export function classifyPriorityLevel(score: number): PriorityLevel {
  if (score >= 70) return 'critical';
  if (score >= 45) return 'medium';
  return 'low';
}

export function getPriorityColor(level: PriorityLevel): string {
  return PRIORITY_COLORS[level];
}
