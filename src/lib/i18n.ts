import type {
  BasemapId,
  CitySide,
  Language,
  PriorityLevel,
  ReportSiteType,
  ReportStatus,
  WaterAccess,
} from '../types';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  mockBadge: string;
  satelliteBadge: string;
  langToggle: string;
  langToggleAria: string;
  suggestSiteBtn: string;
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
    downloadsTitle: string;
    downloadsSubtitle: string;
    downloadGeoJson: string;
    downloadCsv: string;
  };
  popup: {
    priorityScore: string;
    ndvi: string;
    lst: string;
    popProximity: string;
    urbanExposure: string;
    waterAccess: string;
    recommendedSpecies: string;
    notes: string;
    coordinates: string;
    reportBadge: string;
    reportWaterYes: string;
    reportWaterNo: string;
  };
  report: {
    title: string;
    subtitle: string;
    closeAria: string;
    pickHint: string;
    pickActive: string;
    pickButton: string;
    coordsLabel: string;
    coordsEmpty: string;
    districtLabel: string;
    districtPlaceholder: string;
    siteTypeLabel: string;
    siteTypes: Record<ReportSiteType, string>;
    waterNearbyLabel: string;
    waterNearbyHint: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    validationCoords: string;
    validationDistrict: string;
    validationDescription: string;
    successLocal: string;
    successSupabase: string;
    storageNoteLocal: string;
    storageNoteSupabase: string;
    recentTitle: string;
    emptyReports: string;
    statusLabels: Record<ReportStatus, string>;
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
    satelliteBadge: 'بيانات أقمار صناعية حقيقية · صيف 2026',
    langToggle: 'EN',
    langToggleAria: 'Switch language to English',
    suggestSiteBtn: 'اقترح موقعاً',
    basemapLabel: 'خريطة الأساس',
    basemaps: {
      light: 'فاتح',
      dark: 'داكن',
      satellite: 'قمر صناعي',
    },
    legendTitle: 'مؤشر أولوية التشجير',
    legendSubtitle: 'NDVI + حرارة السطح + الكثافة العمرانية',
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
      kpiAvgNdviSub: 'مؤشر NDVI',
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
      downloadsTitle: 'بيانات مفتوحة للتحكيم',
      downloadsSubtitle: 'Sentinel-2 · Landsat 8/9 · ESA WorldCover (750m)',
      downloadGeoJson: 'تحميل GeoJSON',
      downloadCsv: 'تحميل CSV',
    },
    popup: {
      priorityScore: 'درجة الأولوية',
      ndvi: 'مؤشر الغطاء النباتي (NDVI)',
      lst: 'حرارة السطح الصيفية',
      popProximity: 'القرب السكاني والمرافق',
      urbanExposure: 'التعرض العمراني',
      waterAccess: 'قابلية الري والمياه',
      recommendedSpecies: 'الأشجار المحلية المقترحة',
      notes: 'الملاحظة الميدانية',
      coordinates: 'الإحداثيات',
      reportBadge: 'مقترح مجتمعي',
      reportWaterYes: 'يتوفر مصدر ري قريب',
      reportWaterNo: 'لا يتوفر مصدر ري قريب',
    },
    report: {
      title: 'اقتراح موقع تشجير جديد',
      subtitle: 'انقر على الخريطة لتحديد الإحداثيات ثم أرسل تفاصيل الموقع',
      closeAria: 'إغلاق نموذج الاقتراح',
      pickHint: 'اضغط على أي مكان في الخريطة لتحديد الموقع المقترح',
      pickActive: 'وضع الالتقاط نشط — انقر الآن على الخريطة',
      pickButton: 'تحديد على الخريطة',
      coordsLabel: 'الإحداثيات المختارة',
      coordsEmpty: 'لم يتم اختيار موقع بعد',
      districtLabel: 'اسم الحي أو المدرسة',
      districtPlaceholder: 'مثال: حي المثنى / الإعدادية الشرقية',
      siteTypeLabel: 'نوع الموقع',
      siteTypes: {
        street: 'رصيف / شارع',
        school: 'مدرسة',
        empty_lot: 'أرض فارغة',
        park: 'حديقة / متنزه',
      },
      waterNearbyLabel: 'يتوفر مصدر مياه أو ري قريب',
      waterNearbyHint: 'يساعد في تحديد أولوية الصيانة والري الأولي',
      descriptionLabel: 'وصف مختصر للموقع',
      descriptionPlaceholder: 'مثال: مساحة مكشوفة تتعرض للشمس طوال النهار ومناسبة لـ 15 شجرة سدر...',
      submitBtn: 'إرسال المقترح',
      submittingBtn: 'جارٍ الحفظ...',
      validationCoords: 'يرجى النقر على الخريطة لتحديد إحداثيات الموقع أولاً.',
      validationDistrict: 'يرجى إدخال اسم الحي أو الموقع (حرفان على الأقل).',
      validationDescription: 'يرجى كتابة وصف مختصر لا يقل عن 5 أحرف.',
      successLocal: 'تم حفظ المقترح محلياً في المتصفح بحالة "قيد المراجعة".',
      successSupabase: 'تم إرسال المقترح وحفظه بنجاح بحالة "قيد المراجعة".',
      storageNoteLocal: 'وضع الحفظ المحلي (localStorage) — يمكن ربط Supabase لاحقاً.',
      storageNoteSupabase: 'متصل بقاعدة بيانات Supabase (سياسات RLS مفعّلة).',
      recentTitle: 'المقترحات المحفوظة',
      emptyReports: 'لا توجد مقترحات مجتمعية مضافة بعد.',
      statusLabels: {
        pending: 'قيد المراجعة',
        approved: 'معتمد',
        rejected: 'مرفوض',
      },
    },
    states: {
      loading: 'جارٍ تحميل بيانات شبكة الأقمار الصناعية للموصل...',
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
    satelliteBadge: 'Real Satellite Data · Summer 2026',
    langToggle: 'AR',
    langToggleAria: 'التبديل إلى اللغة العربية',
    suggestSiteBtn: 'Suggest Site',
    basemapLabel: 'Basemap',
    basemaps: {
      light: 'Light',
      dark: 'Dark',
      satellite: 'Satellite',
    },
    legendTitle: 'Afforestation Priority Index',
    legendSubtitle: 'NDVI + Surface Heat + Urban Exposure',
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
      kpiAvgNdviSub: 'NDVI index',
      kpiDisplayed: 'Displayed Cells',
      kpiDisplayedSub: 'out of',
      filtersTitle: 'Filter Cells',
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
      topZonesTitle: 'Top 3 Priority Cells',
      topZonesSubtitle: 'Click any cell to fly to location and inspect',
      emptyTitle: 'No cells match the active filters',
      emptyDescription: 'Adjust your filter combination or reset filters to view all cells.',
      flyToHint: 'Locate',
      downloadsTitle: 'Open Data for Judges',
      downloadsSubtitle: 'Sentinel-2 · Landsat 8/9 · ESA WorldCover (750m)',
      downloadGeoJson: 'Download GeoJSON',
      downloadCsv: 'Download CSV',
    },
    popup: {
      priorityScore: 'Priority Score',
      ndvi: 'Vegetation Index (NDVI)',
      lst: 'Summer Surface Temp',
      popProximity: 'Population Proximity',
      urbanExposure: 'Urban Exposure',
      waterAccess: 'Irrigation Feasibility',
      recommendedSpecies: 'Recommended Native Species',
      notes: 'Site Assessment',
      coordinates: 'Coordinates',
      reportBadge: 'Community Suggestion',
      reportWaterYes: 'Nearby irrigation available',
      reportWaterNo: 'No nearby water source',
    },
    report: {
      title: 'Suggest a Planting Site',
      subtitle: 'Click on the map to pick coordinates and submit site details',
      closeAria: 'Close report form',
      pickHint: 'Click anywhere on the map to capture coordinates',
      pickActive: 'Pick mode active — click on the map now',
      pickButton: 'Pick on Map',
      coordsLabel: 'Selected Coordinates',
      coordsEmpty: 'No location selected yet',
      districtLabel: 'District or School Name',
      districtPlaceholder: 'e.g. Al-Muthanna / Al-Sharqiya School',
      siteTypeLabel: 'Site Type',
      siteTypes: {
        street: 'Street / Sidewalk',
        school: 'School',
        empty_lot: 'Empty Lot',
        park: 'Park / Plaza',
      },
      waterNearbyLabel: 'Water / irrigation source nearby',
      waterNearbyHint: 'Helps prioritize planting and early irrigation care',
      descriptionLabel: 'Short Site Description',
      descriptionPlaceholder: 'e.g. Open sun-exposed courtyard suitable for 15 native Sidr trees...',
      submitBtn: 'Submit Suggestion',
      submittingBtn: 'Saving...',
      validationCoords: 'Please click on the map to pick site coordinates first.',
      validationDistrict: 'Please enter a district or site name (at least 2 characters).',
      validationDescription: 'Please provide a brief description (at least 5 characters).',
      successLocal: 'Saved locally in your browser with status "pending".',
      successSupabase: 'Submitted and saved to Supabase with status "pending".',
      storageNoteLocal: 'Using localStorage fallback — optional Supabase ready.',
      storageNoteSupabase: 'Connected to Supabase (RLS enabled, pending moderation).',
      recentTitle: 'Saved Suggestions',
      emptyReports: 'No community suggestions submitted yet.',
      statusLabels: {
        pending: 'Pending',
        approved: 'Approved',
        rejected: 'Rejected',
      },
    },
    states: {
      loading: 'Loading Mosul satellite priority grid...',
      errorTitle: 'Unable to load zone dataset',
      errorDescription: 'Please verify the data file is accessible and try again.',
      retry: 'Retry',
    },
    attributionNote: 'The Earth Prize Entry',
  },
};
