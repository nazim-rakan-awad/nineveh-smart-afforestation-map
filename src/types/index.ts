export type Language = 'ar' | 'en';

export type CitySide = 'east' | 'west';

export type PriorityLevel = 'critical' | 'medium' | 'low';

export type WaterAccess = 'high' | 'medium' | 'low';

export type BasemapId = 'light' | 'dark' | 'satellite';

export type RegionKey = 'mosul' | 'nineveh' | 'baghdad' | 'basra';

export type HazardLayer = 'priority' | 'heat' | 'dust' | 'air' | 'water';

export type PrimaryHazard = 'heat' | 'dust' | 'air' | 'vegetation';

export type InterventionType =
  | 'windbreak_belt'
  | 'air_corridor'
  | 'urban_shade'
  | 'pocket_park'
  | 'riparian_buffer';

export interface ZoneHazards {
  heat: number;
  dust: number;
  air: number;
  vegetation: number;
}

export interface Zone {
  id: string;
  region?: RegionKey;
  name_ar: string;
  name_en: string;
  side: CitySide;
  lat: number;
  lng: number;
  bounds?: [[number, number], [number, number]];
  ndvi: number;
  ndwi?: number;
  lst_c: number;
  no2_umol_m2?: number;
  aer_ai?: number;
  pop_sum?: number;
  population_proximity: number;
  built_frac?: number;
  bare_frac?: number;
  crop_frac?: number;
  grass_frac?: number;
  tree_frac?: number;
  water_frac?: number;
  water_access: WaterAccess;
  priority_score: number;
  priority_level: PriorityLevel;
  hazards?: ZoneHazards;
  primary_hazard?: PrimaryHazard;
  intervention?: InterventionType;
  recommended_species_ar: string[];
  recommended_species_en: string[];
  notes_ar: string;
  notes_en: string;
  is_mock: boolean;
}

export type ReportSiteType = 'street' | 'school' | 'empty_lot' | 'park';

export type ReportStatus = 'pending' | 'approved' | 'rejected';

export interface CitizenReport {
  id: string;
  ownerId: string;
  authorName: string;
  region: RegionKey;
  districtName: string;
  siteType: ReportSiteType;
  waterNearby: boolean;
  description: string;
  lat: number;
  lng: number;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CitizenReportInput {
  region: RegionKey;
  districtName: string;
  siteType: ReportSiteType;
  waterNearby: boolean;
  description: string;
  lat: number;
  lng: number;
}

export interface ZoneFilters {
  priority: PriorityLevel | 'all';
  side: CitySide | 'all';
  water: WaterAccess | 'all';
}
