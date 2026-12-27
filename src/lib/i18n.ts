import type { BasemapId, CitySide, Language, PriorityLevel, WaterAccess } from '../types';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  mockBadge: string;
  langToggle: string;
  langToggleAria: string;
  basemapLabel: string;
  basemaps: Record<BasemapId, string>;
  legendTitle: string;
  legendSubtitle: string;
  priorityLevels: Record<PriorityLevel, string>;
  priorityRanges: Record<PriorityLevel, string>;
  sides: Record<CitySide, string>;
  sidesShort: Record<CitySide, string>;
  waterLevels: Record<WaterAccess, string>;
  waterShort: Record<WaterAccess, string>;
  bento: {
    mobileToggleShow: string;
    mobileToggleHide: string;
    statsSummary: string;
    kpiCritical: string;
    kpiCriticalSub: string;
    kpiAvgLst: string;
    kpiAvgLstSub: string;
    kpiAvgNdvi: string;
    kpiAvgNdviSub: string;
    kpiDisplayed: string;
    kpiDisplayedSub: string;
    filtersTitle: string;
    resetFilters: string;
    filterAll: string;
    filterPriorityLabel: string;
    priorityShort: Record<PriorityLevel, string>;
    filterSideLabel: string;
    filterWaterLabel: string;
    topZonesTitle: string;
    topZonesSubtitle: string;
    emptyTitle: string;
    emptyDescription: string;
    flyToHint: string;
  };
  popup: {
    priorityScore: string;
    ndvi: string;
    lst: string;
    popProximity: string;
    waterAccess: string;
    recommendedSpecies: string;
    notes: string;
    coordinates: string;
  };
  states: {
    loading: string;
    errorTitle: string;
    errorDescription: string;
    retry: string;
  };
  attributionNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appTitle: 'خريطة التشجير الذكية لمحافظة نينوى',
    appSubtitle: 'تحليل أولويات التشجير الحضري — مدينة الموصل',
    mockBadge: 'بيانات محاكاة أولية (MVP)',
    langToggle: 'EN',
    langToggleAria: 'Switch language to English',
    basemapLabel: 'خريطة الأساس',
    basemaps: {
      light: 'فاتح',
      dark: 'داكن',
      satellite: 'قمر صناعي',
    },
    legendTitle: 'مؤشر أولوية التشجير',
    legendSubtitle: 'نموذج NDVI + حرارة السطح + الكثافة',
    priorityLevels: {
      critical: 'أولوية قصوى',
      medium: 'أولوية متوسطة',
      low: 'أولوية منخفضة',
    },
    priorityRanges: {
      critical: '70 – 100',
      medium: '45 – 69',
      low: '0 – 44',
    },
    sides: {
      east: 'الجانب الأيسر (شرق دجلة)',
      west: 'الجانب الأيمن (غرب دجلة)',
    },
    sidesShort: {
      east: 'الجانب الأيسر',
      west: 'الجانب الأيمن',
    },
    waterLevels: {
      high: 'توفر مياه مرتفع',
      medium: 'توفر مياه متوسط',
      low: 'توفر مياه منخفض',
    },
    waterShort: {
      high: 'مرتفع',
      medium: 'متوسط',
      low: 'منخفض',
    },
    bento: {
      mobileToggleShow: 'الإحصائيات والفلاتر',
      mobileToggleHide: 'إخفاء اللوحة',
      statsSummary: 'معروض',
      kpiCritical: 'المناطق الحرجة',
      kpiCriticalSub: 'أولوية قصوى (70+)',
      kpiAvgLst: 'متوسط حرارة السطح',
      kpiAvgLstSub: 'الذروة الصيفية',
      kpiAvgNdvi: 'متوسط الغطاء النباتي',
      kpiAvgNdviSub: 'مؤشر NDVI (0–0.55)',
      kpiDisplayed: 'المواقع المعروضة',
      kpiDisplayedSub: 'من إجمالي',
      filtersTitle: 'تصفية المواقع',
      resetFilters: 'إعادة ضبط',
      filterAll: 'الكل',
      filterPriorityLabel: 'مستوى الأولوية',
      priorityShort: {
        critical: 'قصوى',
        medium: 'متوسطة',
        low: 'منخفضة',
      },
      filterSideLabel: 'جانب المدينة',
      filterWaterLabel: 'توفر المياه والري',
      topZonesTitle: 'أعلى 3 مناطق أولوية',
      topZonesSubtitle: 'انقر للانتقال إلى الموقع وفتح تفاصيله',
      emptyTitle: 'لا توجد مناطق مطابقة للفلاتر الحالية',
      emptyDescription: 'جرّب تغيير معايير التصفية أو إعادة ضبط الفلاتر لعرض جميع المواقع.',
      flyToHint: 'انتقال',
    },
    popup: {
      priorityScore: 'درجة الأولوية',
      ndvi: 'مؤشر الغطاء النباتي (NDVI)',
      lst: 'حرارة السطح الصيفية',
      popProximity: 'القرب السكاني والمرافق',
      waterAccess: 'قابلية الري والمياه',
      recommendedSpecies: 'الأشجار المحلية المقترحة',
      notes: 'الملاحظة الميدانية',
      coordinates: 'الإحداثيات',
    },
    states: {
      loading: 'جارٍ تحميل بيانات مناطق الأولوية في الموصل...',
      errorTitle: 'تعذّر تحميل بيانات الخريطة',
      errorDescription: 'يرجى التحقق من توفر ملف البيانات ثم المحاولة مجدداً.',
      retry: 'إعادة المحاولة',
    },
    attributionNote: 'مشروع مشارك في مسابقة The Earth Prize',
  },
  en: {
    appTitle: 'Nineveh Smart Afforestation Map',
    appSubtitle: 'Urban Afforestation Priority Model — Mosul',
    mockBadge: 'Preliminary Simulated Data (MVP)',
    langToggle: 'AR',
    langToggleAria: 'التبديل إلى اللغة العربية',
    basemapLabel: 'Basemap',
    basemaps: {
      light: 'Light',
      dark: 'Dark',
      satellite: 'Satellite',
    },
    legendTitle: 'Afforestation Priority Index',
    legendSubtitle: 'NDVI + Surface Heat + Proximity Model',
    priorityLevels: {
      critical: 'Critical Priority',
      medium: 'Medium Priority',
      low: 'Low Priority',
    },
    priorityRanges: {
      critical: '70 – 100',
      medium: '45 – 69',
      low: '0 – 44',
    },
    sides: {
      east: 'East Bank (Left Side)',
      west: 'West Bank (Right Side)',
    },
    sidesShort: {
      east: 'East Bank',
      west: 'West Bank',
    },
    waterLevels: {
      high: 'High Water Access',
      medium: 'Medium Water Access',
      low: 'Low Water Access',
    },
    waterShort: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    bento: {
      mobileToggleShow: 'Stats & Filters',
      mobileToggleHide: 'Hide Panel',
      statsSummary: 'shown',
      kpiCritical: 'Critical Zones',
      kpiCriticalSub: 'Score 70+ priority',
      kpiAvgLst: 'Avg Surface Temp',
      kpiAvgLstSub: 'Summer thermal mean',
      kpiAvgNdvi: 'Avg Vegetation',
      kpiAvgNdviSub: 'NDVI index (0–0.55)',
      kpiDisplayed: 'Displayed Sites',
      kpiDisplayedSub: 'out of',
      filtersTitle: 'Filter Zones',
      resetFilters: 'Reset',
      filterAll: 'All',
      filterPriorityLabel: 'Priority Level',
      priorityShort: {
        critical: 'Critical',
        medium: 'Medium',
        low: 'Low',
      },
      filterSideLabel: 'Mosul Bank',
      filterWaterLabel: 'Water Availability',
      topZonesTitle: 'Top 3 Priority Zones',
      topZonesSubtitle: 'Click any zone to fly to location and inspect',
      emptyTitle: 'No zones match the active filters',
      emptyDescription: 'Adjust your filter combination or reset filters to view all zones.',
      flyToHint: 'Locate',
    },
    popup: {
      priorityScore: 'Priority Score',
      ndvi: 'Vegetation Index (NDVI)',
      lst: 'Summer Surface Temp',
      popProximity: 'Population Proximity',
      waterAccess: 'Irrigation Feasibility',
      recommendedSpecies: 'Recommended Native Species',
      notes: 'Site Assessment',
      coordinates: 'Coordinates',
    },
    states: {
      loading: 'Loading Mosul priority afforestation zones...',
      errorTitle: 'Unable to load zone dataset',
      errorDescription: 'Please verify the data file is accessible and try again.',
      retry: 'Retry',
    },
    attributionNote: 'The Earth Prize Entry',
  },
};
