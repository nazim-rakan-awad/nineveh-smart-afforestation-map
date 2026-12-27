export type Language = 'ar' | 'en';

export type CitySide = 'east' | 'west';

export type PriorityLevel = 'critical' | 'medium' | 'low';

export type WaterAccess = 'high' | 'medium' | 'low';

export type BasemapId = 'light' | 'dark' | 'satellite';

export interface Zone {
  id: string;
  name_ar: string;
  name_en: string;
  side: CitySide;
  lat: number;
  lng: number;
  ndvi: number;
  lst_c: number;
  population_proximity: number;
  water_access: WaterAccess;
  priority_score: number;
  priority_level: PriorityLevel;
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
  district_name: string;
  site_type: ReportSiteType;
  water_nearby: boolean;
  description: string;
  lat: number;
  lng: number;
  status: ReportStatus;
  created_at: string;
}

export interface ZoneFilters {
  priority: PriorityLevel | 'all';
  side: CitySide | 'all';
  water: WaterAccess | 'all';
}

