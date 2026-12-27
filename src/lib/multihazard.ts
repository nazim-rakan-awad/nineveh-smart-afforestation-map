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
  csvFile: string;
  geoJsonFile?: string;
}

export const REGIONS: RegionMeta[] = [
  {
    key: 'mosul',
    name_ar: 'الموصل',
    name_en: 'Mosul',
    cell_size_m: 750,
    center: [36.345, 43.145],
    zoom: 12,
    csvFile: '/data/mosul_satellite_grid_750m_2026.csv',
    geoJsonFile: '/data/mosul_priority_grid.geojson',
  },
  {
    key: 'nineveh',
    name_ar: 'نينوى',
    name_en: 'Nineveh',
    cell_size_m: 5000,
    center: [36.2, 42.8],
    zoom: 8,
    csvFile: '/data/nineveh_multihazard_5km_2026.csv',
  },
  {
    key: 'baghdad',
    name_ar: 'بغداد',
    name_en: 'Baghdad',
    cell_size_m: 1250,
    center: [33.315, 44.366],
    zoom: 11,
    csvFile: '/data/baghdad_multihazard_1250m_2026.csv',
  },
  {
    key: 'basra',
    name_ar: 'البصرة',
    name_en: 'Basra',
    cell_size_m: 1250,
    center: [30.508, 47.82],
    zoom: 11,
    csvFile: '/data/basra_multihazard_1250m_2026.csv',
  },
];

export const REGION_MAP: Record<RegionKey, RegionMeta> = Object.fromEntries(
  REGIONS.map((r) => [r.key, r])
) as Record<RegionKey, RegionMeta>;

export interface HazardLayerMeta {
  id: HazardLayer;
  label_ar: string;
  label_en: string;
  legend_title_ar: string;
  legend_title_en: string;
  legend_subtitle_ar: string;
  legend_subtitle_en: string;
  unit: string;
  swatch: string;
  stops: Array<{
    color: string;
    label_ar: string;
    label_en: string;
    range: string;
  }>;
}

export const HAZARD_LAYERS: HazardLayerMeta[] = [
  {
    id: 'priority',
    label_ar: 'الأولوية',
    label_en: 'Priority',
    legend_title_ar: 'مؤشر أولوية التشجير',
    legend_title_en: 'Afforestation Priority Index',
    legend_subtitle_ar: 'مؤشر مركّب · 0 إلى 100',
    legend_subtitle_en: 'Composite Score · 0–100',
    unit: 'pts',
    swatch: '#dc2626',
    stops: [
      { color: '#dc2626', label_ar: 'أولوية قصوى', label_en: 'Critical', range: '70 – 100' },
      { color: '#f59e0b', label_ar: 'أولوية متوسطة', label_en: 'Medium', range: '45 – 69' },
      { color: '#10b981', label_ar: 'أولوية منخفضة', label_en: 'Low', range: '0 – 44' },
    ],
  },
  {
    id: 'heat',
    label_ar: 'الحرارة',
    label_en: 'Heat',
    legend_title_ar: 'حرارة سطح الأرض (LST)',
    legend_title_en: 'Land Surface Temp (LST)',
    legend_subtitle_ar: 'Landsat 8/9 · الوحدة: °C',
    legend_subtitle_en: 'Landsat 8/9 · Unit: °C',
    unit: '°C',
    swatch: '#f97316',
    stops: [
      { color: '#991b1b', label_ar: 'شديدة جداً', label_en: 'Extreme', range: '≥ 55 °C' },
      { color: '#dc2626', label_ar: 'مرتفعة', label_en: 'High', range: '51 – 54.9 °C' },
      { color: '#f97316', label_ar: 'دافئة جداً', label_en: 'Elevated', range: '47 – 50.9 °C' },
      { color: '#fde047', label_ar: 'معتدلة نسبياً', label_en: 'Moderate', range: '< 47 °C' },
    ],
  },
  {
    id: 'dust',
    label_ar: 'الغبار',
    label_en: 'Dust',
    legend_title_ar: 'مؤشر الغبار والتربة العارية',
    legend_title_en: 'Dust & Bare Soil Risk',
    legend_subtitle_ar: 'Sentinel-5P AER_AI + WorldCover',
    legend_subtitle_en: 'Sentinel-5P AER_AI + WorldCover',
    unit: 'AER_AI',
    swatch: '#d97706',
    stops: [
      { color: '#92400e', label_ar: 'خطر حاد', label_en: 'Severe', range: '70 – 100' },
      { color: '#d97706', label_ar: 'خطر مرتفع', label_en: 'High', range: '45 – 69' },
      { color: '#fbbf24', label_ar: 'خطر متوسط', label_en: 'Moderate', range: '25 – 44' },
      { color: '#d1fae5', label_ar: 'منخفض', label_en: 'Low', range: '0 – 24' },
    ],
  },
  {
    id: 'air',
    label_ar: 'الهواء NO₂',
    label_en: 'Air NO₂',
    legend_title_ar: 'تركيز ثاني أكسيد النيتروجين',
    legend_title_en: 'Nitrogen Dioxide (NO₂)',
    legend_subtitle_ar: 'Sentinel-5P · الوحدة: μmol/m²',
    legend_subtitle_en: 'Sentinel-5P · Unit: μmol/m²',
    unit: 'μmol/m²',
    swatch: '#9333ea',
    stops: [
      { color: '#581c87', label_ar: 'مرتفع جداً', label_en: 'Very High', range: '≥ 200 μmol/m²' },
      { color: '#9333ea', label_ar: 'مرتفع', label_en: 'High', range: '120 – 199 μmol/m²' },
      { color: '#c084fc', label_ar: 'متوسط', label_en: 'Moderate', range: '70 – 119 μmol/m²' },
      { color: '#e0e7ff', label_ar: 'منخفض', label_en: 'Low', range: '< 70 μmol/m²' },
    ],
  },
  {
    id: 'water',
    label_ar: 'المياه',
    label_en: 'Water',
    legend_title_ar: 'قابلية الري وتوفر المياه',
    legend_title_en: 'Irrigation & Water Access',
    legend_subtitle_ar: 'Sentinel-2 NDWI + قرب المسطحات',
    legend_subtitle_en: 'Sentinel-2 NDWI + proximity',
    unit: 'NDVI',
    swatch: '#0284c7',
    stops: [
      { color: '#0284c7', label_ar: 'توفر مياه مرتفع', label_en: 'High Access', range: 'High' },
      { color: '#38bdf8', label_ar: 'توفر مياه متوسط', label_en: 'Medium Access', range: 'Medium' },
      { color: '#cbd5e1', label_ar: 'توفر مياه منخفض', label_en: 'Low Access', range: 'Low' },
    ],
  },
];

export const HAZARD_LAYER_MAP: Record<HazardLayer, HazardLayerMeta> = Object.fromEntries(
  HAZARD_LAYERS.map((hl) => [hl.id, hl])
) as Record<HazardLayer, HazardLayerMeta>;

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

export interface SummaryRegionStats {
  key: RegionKey;
  name_ar: string;
  name_en: string;
  cell_size_m: number;
  center: [number, number];
  zoom: number;
  role: string;
  raw_cells: number;
  water_excluded: number;
  valid_cells: number;
  total_pop: number;
  counts: {
    critical: number;
    medium: number;
    low: number;
  };
  hazard_counts: {
    heat: number;
    dust: number;
    air: number;
    vegetation: number;
  };
  avg_lst_c: number;
  avg_ndvi: number;
  avg_no2_umol_m2: number;
  avg_aer_ai: number;
  avg_priority: number;
  max_priority: number;
}

export interface NationalSummary {
  generated_for: string;
  regions: SummaryRegionStats[];
}

export async function loadNationalSummary(): Promise<NationalSummary> {
  const res = await fetch('/data/multihazard/summary.json');
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as NationalSummary;
}

const SPECIES_LOCALIZATION: Record<string, { ar: string; en: string }> = {
  'Albizia lebbeck (ألبيزيا)': {
    ar: 'ألبيزيا (Albizia lebbeck)',
    en: "Woman's Tongue / Albizia (Albizia lebbeck)",
  },
  'Avicennia marina (قرم ساحلي عند الضفاف المالحة)': {
    ar: 'قرم ساحلي عند الضفاف المالحة (Avicennia marina)',
    en: 'Grey Mangrove (Avicennia marina — saline banks)',
  },
  'Ceratonia siliqua (خرنوب)': {
    ar: 'خرنوب (Ceratonia siliqua)',
    en: 'Carob (Ceratonia siliqua)',
  },
  'Citrus aurantium (نارنج)': {
    ar: 'نارنج (Citrus aurantium)',
    en: 'Bitter Orange (Citrus aurantium)',
  },
  'Conocarpus lancifolius (كونوكاربس محدود)': {
    ar: 'كونوكاربس محدود (Conocarpus lancifolius)',
    en: 'Buttonwood / Damas (Conocarpus lancifolius — limited use)',
  },
  'Cupressus sempervirens (سرو)': {
    ar: 'سرو متوسطي (Cupressus sempervirens)',
    en: 'Mediterranean Cypress (Cupressus sempervirens)',
  },
  'Eucalyptus (يوكالبتوس)': {
    ar: 'يوكالبتوس (Eucalyptus spp.)',
    en: 'Eucalyptus (Eucalyptus spp.)',
  },
  'Haloxylon persicum (غضا)': {
    ar: 'غضا (Haloxylon persicum)',
    en: 'White Saxaul (Haloxylon persicum)',
  },
  'Melia azedarach (سبحبح)': {
    ar: 'سبحبح (Melia azedarach)',
    en: 'Chinaberry (Melia azedarach)',
  },
  'Morus alba (توت أبيض)': {
    ar: 'توت أبيض (Morus alba)',
    en: 'White Mulberry (Morus alba)',
  },
  'Morus alba (توت)': {
    ar: 'توت أبيض (Morus alba)',
    en: 'White Mulberry (Morus alba)',
  },
  'Olea europaea (زيتون)': {
    ar: 'زيتون (Olea europaea)',
    en: 'Olive (Olea europaea)',
  },
  'Phoenix dactylifera (نخيل التمر)': {
    ar: 'نخيل التمر (Phoenix dactylifera)',
    en: 'Date Palm (Phoenix dactylifera)',
  },
  'Pistacia vera (فستق)': {
    ar: 'فستق حلبي (Pistacia vera)',
    en: 'Pistachio (Pistacia vera)',
  },
  'Populus euphratica (غرب / حور فراتي)': {
    ar: 'غرب / حور فراتي (Populus euphratica)',
    en: 'Euphrates Poplar (Populus euphratica)',
  },
  'Populus euphratica (غرب)': {
    ar: 'غرب / حور فراتي (Populus euphratica)',
    en: 'Euphrates Poplar (Populus euphratica)',
  },
  'Prosopis cineraria (غاف)': {
    ar: 'غاف (Prosopis cineraria)',
    en: 'Ghaf (Prosopis cineraria)',
  },
  'Salix alba (صفصاف)': {
    ar: 'صفصاف أبيض (Salix alba)',
    en: 'White Willow (Salix alba)',
  },
  'Tamarix (أثل)': {
    ar: 'أثل (Tamarix spp.)',
    en: 'Tamarisk (Tamarix spp.)',
  },
  'Tamarix aphylla (أثل مقاوم للملوحة)': {
    ar: 'أثل مقاوم للملوحة (Tamarix aphylla)',
    en: 'Salt-Tolerant Athel Tamarisk (Tamarix aphylla)',
  },
  'Tamarix aphylla (أثل)': {
    ar: 'أثل (Tamarix aphylla)',
    en: 'Athel Tamarisk (Tamarix aphylla)',
  },
  'Thespesia populnea (ثيسبيزيا)': {
    ar: 'ثيسبيزيا (Thespesia populnea)',
    en: 'Portia Tree (Thespesia populnea)',
  },
  'Ziziphus spina-christi (سدر / نبق)': {
    ar: 'سدر / نبق (Ziziphus spina-christi)',
    en: "Christ's Thorn Jujube / Sidr (Ziziphus spina-christi)",
  },
  'Ziziphus spina-christi (سدر)': {
    ar: 'سدر (Ziziphus spina-christi)',
    en: "Christ's Thorn Jujube / Sidr (Ziziphus spina-christi)",
  },
};

export function localizeSpecies(raw: string, lang: Language): string {
  const mapped = SPECIES_LOCALIZATION[raw];
  if (mapped) {
    return mapped[lang];
  }
  if (lang === 'en') {
    // Defensive fallback: strip parenthetical Arabic script if an unmapped species appears
    return raw.replace(/\s*\([^)]*[\u0600-\u06FF][^)]*\)/g, '').trim() || raw;
  }
  return raw;
}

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
      recommended_species_ar: c.recommended_species.map((s) => localizeSpecies(s, 'ar')),
      recommended_species_en: c.recommended_species.map((s) => localizeSpecies(s, 'en')),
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
