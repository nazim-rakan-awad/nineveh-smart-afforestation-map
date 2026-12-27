import type {
  HazardLayer,
  InterventionType,
  Language,
  PrimaryHazard,
  PriorityLevel,
  RegionKey,
  WaterAccess,
  Zone,
  ZoneHazards,
} from '../types';

export interface RegionMeta {
  key: RegionKey;
  name_ar: string;
  name_en: string;
  cell_size_m: number;
  center: [number, number];
  zoom: number;
}

export const REGIONS: RegionMeta[] = [
  { key: 'mosul', name_ar: 'الموصل', name_en: 'Mosul', cell_size_m: 750, center: [36.345, 43.145], zoom: 12 },
  { key: 'nineveh', name_ar: 'نينوى', name_en: 'Nineveh', cell_size_m: 5000, center: [36.2, 42.8], zoom: 8 },
  { key: 'baghdad', name_ar: 'بغداد', name_en: 'Baghdad', cell_size_m: 1250, center: [33.315, 44.366], zoom: 11 },
  { key: 'basra', name_ar: 'البصرة', name_en: 'Basra', cell_size_m: 1250, center: [30.508, 47.82], zoom: 11 },
];

export const REGION_MAP: Record<RegionKey, RegionMeta> = Object.fromEntries(
  REGIONS.map((r) => [r.key, r])
) as Record<RegionKey, RegionMeta>;

export const HAZARD_LAYERS: { id: HazardLayer; label_ar: string; label_en: string }[] = [
  { id: 'priority', label_ar: 'الأولوية', label_en: 'Priority' },
  { id: 'heat', label_ar: 'الحرارة', label_en: 'Heat' },
  { id: 'dust', label_ar: 'الغبار', label_en: 'Dust' },
  { id: 'air', label_ar: 'الهواء NO₂', label_en: 'Air NO₂' },
  { id: 'water', label_ar: 'المياه', label_en: 'Water' },
];

export const PRIMARY_HAZARD_LABELS: Record<PrimaryHazard, { ar: string; en: string }> = {
  heat: { ar: 'جزيرة حرارية شديدة', en: 'Severe Heat Island' },
  dust: { ar: 'بؤرة غبار وتربة عارية', en: 'Dust & Bare Soil Hotspot' },
  air: { ar: 'تلوث هواء (NO₂)', en: 'Air Pollution (NO₂)' },
  vegetation: { ar: 'فقر غطاء نباتي', en: 'Vegetation Deficit' },
};

export const INTERVENTION_LABELS: Record<InterventionType, { ar: string; en: string }> = {
  windbreak_belt: { ar: 'حزام أخضر مصدّ للغبار', en: 'Green Belt Windbreak' },
  air_corridor: { ar: 'ممر نباتي لتنقية الهواء', en: 'Air-Purifying Corridor' },
  urban_shade: { ar: 'تشجير شوارع ومدارس للتظليل', en: 'Urban Shade Trees' },
  pocket_park: { ar: 'حديقة جيبية محلية', en: 'Community Pocket Park' },
  riparian_buffer: { ar: 'تشجير ضفاف مائية', en: 'Riparian Buffer' },
};

interface RawCell {
  id: string;
  region: RegionKey;
  lat: number;
  lng: number;
  bounds: [[number, number], [number, number]];
  ndvi: number;
  ndwi: number;
  lst_c: number;
  no2_umol_m2: number;
  aer_ai: number;
  pop_sum: number;
  water_frac: number;
  bare_frac: number;
  crop_frac: number;
  grass_frac: number;
  built_frac: number;
  tree_frac: number;
  water_access: WaterAccess;
  priority_score: number;
  category: PriorityLevel;
  hazards: ZoneHazards;
  primary_hazard: PrimaryHazard;
  intervention: InterventionType;
  recommended_species: string[];
}

interface RawDataset {
  region: RegionKey;
  name_ar: string;
  name_en: string;
  cell_size_m: number;
  cells: RawCell[];
}

export async function loadRegionZones(region: RegionKey): Promise<Zone[]> {
  const res = await fetch(`/data/multihazard/${region}.json`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const dataset: RawDataset = await res.json();
  const meta = REGION_MAP[region];

  return dataset.cells.map((c) => {
    const isEast = c.lng >= meta.center[1];
    return {
      id: c.id,
      region,
      name_ar: `${dataset.name_ar} · ${c.id.split('-').slice(-2).join('-')}`,
      name_en: `${dataset.name_en} · ${c.id.split('-').slice(-2).join('-')}`,
      side: isEast ? 'east' : 'west',
      lat: c.lat,
      lng: c.lng,
      bounds: c.bounds,
      ndvi: c.ndvi,
      ndwi: c.ndwi,
      lst_c: c.lst_c,
      no2_umol_m2: c.no2_umol_m2,
      aer_ai: c.aer_ai,
      pop_sum: c.pop_sum,
      population_proximity: Math.min(100, Math.round(c.built_frac * 100)),
      built_frac: c.built_frac,
      bare_frac: c.bare_frac,
      crop_frac: c.crop_frac,
      grass_frac: c.grass_frac,
      tree_frac: c.tree_frac,
      water_frac: c.water_frac,
      water_access: c.water_access,
      priority_score: c.priority_score,
      priority_level: c.category,
      hazards: c.hazards,
      primary_hazard: c.primary_hazard,
      intervention: c.intervention,
      recommended_species_ar: c.recommended_species,
      recommended_species_en: c.recommended_species,
      notes_ar: INTERVENTION_LABELS[c.intervention].ar,
      notes_en: INTERVENTION_LABELS[c.intervention].en,
      is_mock: false,
    };
  });
}

export function getLayerColor(zone: Zone, layer: HazardLayer): string {
  if (layer === 'priority') {
    if (zone.priority_score >= 70) return '#dc2626';
    if (zone.priority_score >= 45) return '#f59e0b';
    return '#10b981';
  }
  if (layer === 'heat') {
    const t = zone.lst_c;
    if (t >= 55) return '#991b1b';
    if (t >= 51) return '#dc2626';
    if (t >= 47) return '#f97316';
    return '#fde047';
  }
  if (layer === 'dust') {
    const d = zone.hazards?.dust ?? 0;
    if (d >= 70) return '#92400e';
    if (d >= 45) return '#d97706';
    if (d >= 25) return '#fbbf24';
    return '#d1fae5';
  }
  if (layer === 'air') {
    const n = zone.no2_umol_m2 ?? 0;
    if (n >= 200) return '#581c87';
    if (n >= 120) return '#9333ea';
    if (n >= 70) return '#c084fc';
    return '#e0e7ff';
  }
  // water access / moisture
  if (zone.water_access === 'high') return '#0284c7';
  if (zone.water_access === 'medium') return '#38bdf8';
  return '#cbd5e1';
}

export function getRegionLabel(key: RegionKey, lang: Language): string {
  return lang === 'ar' ? REGION_MAP[key].name_ar : REGION_MAP[key].name_en;
}
