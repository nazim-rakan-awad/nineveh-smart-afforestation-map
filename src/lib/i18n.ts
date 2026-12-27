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
  regionsGroupAria: string;
  layersGroupAria: string;
  focusTop15: string;
  focusAllPrefix: string;
  national: {
    title: string;
    subtitle: string;
    highestHeat: string;
    highestAir: string;
    highestDust: string;
    highestPriority: string;
    jumpHint: string;
  };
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
    primaryHazard: string;
    intervention: string;
    ndvi: string;
    lst: string;
    no2: string;
    aerAi: string;
    popSum: string;
    popProximity: string;
    urbanExposure: string;
    waterAccess: string;
    recommendedSpecies: string;
    notes: string;
    coordinates: string;
    simulateImpactBtn: string;
    reportBadge: string;
    reportWaterYes: string;
    reportWaterNo: string;
  };
  auth: {
    signInBtn: string;
    signOutBtn: string;
    signingIn: string;
    adminBadge: string;
    popupBlocked: string;
    signInFailed: string;
    signOutFailed: string;
    signInToSubmitTitle: string;
    signInToSubmitDesc: string;
    verifyEmailNotice: string;
  };
  admin: {
    openBtn: string;
    title: string;
    subtitle: string;
    closeAria: string;
    kpiTotal: string;
    kpiPending: string;
    kpiApproved: string;
    kpiRejected: string;
    searchPlaceholder: string;
    allRegions: string;
    filterAll: string;
    emptyPending: string;
    emptyFiltered: string;
    accessDeniedTitle: string;
    accessDeniedDesc: string;
    waterYes: string;
    waterNo: string;
    submittedBy: string;
    approve: string;
    reject: string;
    reopenPending: string;
    locate: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    approvedToast: string;
    rejectedToast: string;
    reopenedToast: string;
    deletedToast: string;
    actionError: string;
    firestoreNote: string;
  };
  calculator: {
    openBtn: string;
    title: string;
    subtitle: string;
    closeAria: string;
    linkedZone: string;
    customSite: string;
    treeCountLabel: string;
    speciesMixLabel: string;
    irrigationLabel: string;
    speciesMixes: Record<'native_mix' | 'sidr_olive' | 'windbreak_belt' | 'shade_street', string>;
    irrigationModes: Record<'drip' | 'treated_greywater' | 'surface', string>;
    kpiCooling: string;
    kpiCoolingSub: string;
    kpiWater: string;
    kpiWaterSub: string;
    kpiCo2: string;
    kpiCo2Sub: string;
    kpiCanopy: string;
    kpiCanopySub: string;
    waterFitHigh: string;
    waterFitMedium: string;
    waterFitLow: string;
    dustReduction: string;
    carsOffset: string;
    recommendedNote: string;
    estimateBadgeTitle: string;
    estimateBadgeBody: string;
    methodologyNote: string;
    resetZoneBtn: string;
  };
  report: {
    title: string;
    subtitle: string;
    closeAria: string;
    pickHint: string;
    pickActive: string;
    pickButton: string;
    cancelPick: string;
    regionLabel: string;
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
    validationBounds: string;
    validationDistrict: string;
    validationDescription: string;
    successSaved: string;
    successUpdated: string;
    successModerated: string;
    successDeleted: string;
    actionFailed: string;
    storageNoteFirestore: string;
    recentTitle: string;
    emptyReports: string;
    byAuthor: string;
    editBtn: string;
    editingBanner: string;
    saveChangesBtn: string;
    cancelEditBtn: string;
    approveBtn: string;
    rejectBtn: string;
    deleteBtn: string;
    statusLabels: Record<ReportStatus, string>;
    dismissToastAria: string;
  };
  states: {
    loading: string;
    switchingRegion: string;
    errorTitle: string;
    errorDescription: string;
    retry: string;
  };
  attributionNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appTitle: 'خريطة التشجير الذكية لمحافظة نينوى',
    appSubtitle: 'تحليل المخاطر المناخية وأولويات التشجير — العراق',
    mockBadge: 'بيانات محاكاة أولية (MVP)',
    satelliteBadge: 'أقمار صناعية حقيقية · صيف 2026',
    langToggle: 'EN',
    langToggleAria: 'Switch language to English',
    suggestSiteBtn: 'اقترح موقعاً',
    basemapLabel: 'الخلفية',
    basemaps: {
      light: 'فاتح',
      dark: 'داكن',
      satellite: 'قمر صناعي',
    },
    regionsGroupAria: 'اختيار المدينة أو المحافظة',
    layersGroupAria: 'اختيار الطبقة البيئية',
    focusTop15: 'أهم 15 موقعاً',
    focusAllPrefix: 'الشبكة الكاملة',
    national: {
      title: 'لقطة المقارنة الوطنية',
      subtitle: 'بيانات فعلية · انقر للانتقال إلى المنطقة',
      highestHeat: 'أعلى حرارة',
      highestAir: 'أعلى NO₂',
      highestDust: 'أعلى غبار',
      highestPriority: 'أعلى أولوية',
      jumpHint: 'عرض على الخريطة',
    },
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
      east: 'الشرق / الجانب الأيسر',
      west: 'الغرب / الجانب الأيمن',
    },
    sidesShort: {
      east: 'الشرق / الأيسر',
      west: 'الغرب / الأيمن',
    },
    waterLevels: {
      high: 'مرتفع',
      medium: 'متوسط',
      low: 'منخفض',
    },
    waterShort: {
      high: 'مرتفع',
      medium: 'متوسط',
      low: 'منخفض',
    },
    bento: {
      mobileToggleShow: 'الإحصائيات والفلاتر',
      mobileToggleHide: 'إخفاء اللوحة',
      statsSummary: 'خلية معروضة',
      kpiCritical: 'الخلايا الحرجة',
      kpiCriticalSub: 'أولوية قصوى (70+)',
      kpiAvgLst: 'متوسط حرارة السطح',
      kpiAvgLstSub: 'الذروة الصيفية',
      kpiAvgNdvi: 'متوسط الغطاء النباتي',
      kpiAvgNdviSub: 'مؤشر NDVI',
      kpiDisplayed: 'الخلايا المعروضة',
      kpiDisplayedSub: 'من إجمالي',
      filtersTitle: 'تصفية الخلايا',
      resetFilters: 'إعادة ضبط',
      filterAll: 'الكل',
      filterPriorityLabel: 'مستوى الأولوية',
      priorityShort: {
        critical: 'قصوى',
        medium: 'متوسطة',
        low: 'منخفضة',
      },
      filterSideLabel: 'النطاق الجغرافي',
      filterWaterLabel: 'توفر المياه والري',
      topZonesTitle: 'أعلى 3 خلايا أولوية',
      topZonesSubtitle: 'انقر للانتقال إلى الموقع وفتح بطاقة القرار',
      emptyTitle: 'لا توجد خلايا مطابقة للفلاتر الحالية',
      emptyDescription: 'عدّل معايير التصفية أو أعد ضبط الفلاتر لعرض جميع الخلايا.',
      flyToHint: 'انتقال',
      downloadsTitle: 'بيانات مفتوحة للتحكيم',
      downloadsSubtitle: 'Sentinel-2 · Landsat 8/9 · Sentinel-5P',
      downloadGeoJson: 'GeoJSON',
      downloadCsv: 'تحميل CSV',
    },
    popup: {
      priorityScore: 'درجة الأولوية',
      primaryHazard: 'المشكلة الأولى',
      intervention: 'التدخل المقترح',
      ndvi: 'NDVI',
      lst: 'LST',
      no2: 'NO₂',
      aerAi: 'AER_AI',
      popSum: 'السكان',
      popProximity: 'القرب السكاني',
      urbanExposure: 'التعرض العمراني',
      waterAccess: 'توفر المياه',
      recommendedSpecies: 'الأشجار العراقية المقاومة للجفاف',
      notes: 'ملاحظة التدخل',
      coordinates: 'الإحداثيات',
      simulateImpactBtn: 'احسب أثر التشجير هنا',
      reportBadge: 'مقترح مجتمعي',
      reportWaterYes: 'يتوفر مصدر ري قريب',
      reportWaterNo: 'لا يتوفر مصدر ري قريب',
    },
    auth: {
      signInBtn: 'دخول بحساب Google',
      signOutBtn: 'خروج',
      signingIn: 'جارٍ الدخول...',
      adminBadge: 'مشرف',
      popupBlocked: 'تم حظر نافذة تسجيل الدخول من المتصفح. يرجى السماح بالنوافذ المنبثقة والمحاولة مجدداً.',
      signInFailed: 'تعذّر تسجيل الدخول بحساب Google. يرجى المحاولة مرة أخرى.',
      signOutFailed: 'تعذّر تسجيل الخروج. يرجى المحاولة مرة أخرى.',
      signInToSubmitTitle: 'سجّل الدخول لإرسال مقترح جديد',
      signInToSubmitDesc: 'نستخدم حساب Google لحفظ مقترحاتك ومتابعة حالتها وإظهارها للمشرفين بأمان.',
      verifyEmailNotice: 'يجب التحقق من البريد الإلكتروني لحسابك قبل إرسال المقترحات.',
    },
    admin: {
      openBtn: 'لوحة المشرف',
      title: 'مراجعة مقترحات المواطنين',
      subtitle: 'اعتماد أو رفض أو حذف مواقع التشجير المرسلة إلى Firestore',
      closeAria: 'إغلاق لوحة المشرف',
      kpiTotal: 'الإجمالي',
      kpiPending: 'بانتظار المراجعة',
      kpiApproved: 'معتمد',
      kpiRejected: 'مرفوض',
      searchPlaceholder: 'بحث باسم الحي أو الوصف أو المرسل...',
      allRegions: 'كل المناطق',
      filterAll: 'الكل',
      emptyPending: 'لا توجد مقترحات قيد المراجعة حالياً.',
      emptyFiltered: 'لا توجد مقترحات مطابقة لخيارات البحث والتصفية.',
      accessDeniedTitle: 'وصول مقيد للمشرفين فقط',
      accessDeniedDesc: 'هذه اللوحة متاحة فقط لحسابات المشرفين الموثّقين.',
      waterYes: 'ري قريب متوفر',
      waterNo: 'لا يتوفر ري قريب',
      submittedBy: 'المرسل',
      approve: 'اعتماد',
      reject: 'رفض',
      reopenPending: 'إرجاع للمراجعة',
      locate: 'عرض على الخريطة',
      delete: 'حذف',
      confirmDelete: 'تأكيد الحذف',
      cancel: 'إلغاء',
      approvedToast: 'تم اعتماد المقترح وأصبح ظاهراً للجميع على الخريطة.',
      rejectedToast: 'تم رفض المقترح.',
      reopenedToast: 'تمت إعادة المقترح إلى حالة "قيد المراجعة".',
      deletedToast: 'تم حذف المقترح من قاعدة البيانات.',
      actionError: 'تعذّر تحديث حالة المقترح. يرجى التحقق من الصلاحيات والمحاولة مجدداً.',
      firestoreNote: 'متزامن لحظياً مع مجموعة citizen_reports في Firebase Firestore.',
    },
    calculator: {
      openBtn: 'حاسبة الأثر',
      title: 'حاسبة أثر التشجير والمياه والتبريد',
      subtitle: 'تقديرات تخطيطية واقعية لمناخ العراق شبه الجاف والأشجار المحلية',
      closeAria: 'إغلاق حاسبة الأثر',
      linkedZone: 'الموقع المرتبط',
      customSite: 'تقدير عام للمنطقة',
      treeCountLabel: 'عدد الأشجار المخطط زراعتها',
      speciesMixLabel: 'نوع التركيبة الشجرية',
      irrigationLabel: 'نظام الري المقترح',
      speciesMixes: {
        native_mix: 'مزيج عراقي مقاوم للجفاف',
        sidr_olive: 'سدر وزيتون للتظليل',
        windbreak_belt: 'حزام مصدّ للغبار (أثل وكالبتوس)',
        shade_street: 'أشجار شوارع ومدارس (نيم وألبيزيا)',
      },
      irrigationModes: {
        drip: 'ري بالتنقيط (الأكثر كفاءة)',
        treated_greywater: 'مياه رمادية معالجة + تنقيط',
        surface: 'ري سطحي تقليدي',
      },
      kpiCooling: 'التبريد المتوقع',
      kpiCoolingSub: 'انخفاض تقريبي (Δ°C)',
      kpiWater: 'الري الصيفي',
      kpiWaterSub: 'م³ / أسبوع (الذروة)',
      kpiCo2: 'امتصاص CO₂',
      kpiCo2Sub: 'طن / سنة عند البلوغ',
      kpiCanopy: 'مساحة الظل',
      kpiCanopySub: 'م² عند نضج التاج',
      waterFitHigh: 'المياه في هذه الخلية مرتفعة — مناسبة جداً للبدء الفوري.',
      waterFitMedium: 'المياه متوسطة — يُنصح بالري بالتنقيط ومواد حفظ الرطوبة.',
      waterFitLow: 'المياه منخفضة — اختر السدر والأثل مع خطة مياه رمادية أو صهاريج.',
      dustReduction: 'القدرة النسبية على صد الغبار',
      carsOffset: 'يعادل انبعاثات سيارات/سنة تقريباً',
      recommendedNote: 'الأشجار الموصى بها للموقع:',
      estimateBadgeTitle: 'تقديرات نموذجية · بانتظار المعايرة الميدانية',
      estimateBadgeBody: 'جميع القيم محسوبة من متوسطات الغابات الحضرية في المناخ شبه الجاف، وتُستخدم للفرز التخطيطي الأولي فقط ريثما تتوفر قياسات ميدانية محلية لمعدلات البقاء واستهلاك المياه.',
      methodologyNote: 'مؤشرات تخطيطية تقريبية لمساعدة الفرق الطلابية والبلدية على مقارنة سيناريوهات التشجير قبل النزول الميداني.',
      resetZoneBtn: 'تقدير عام',
    },
    report: {
      title: 'اقتراح موقع تشجير جديد',
      subtitle: 'حدّد الموقع بالنقر على الخريطة ثم أرسل التفاصيل للمراجعة',
      closeAria: 'إغلاق نموذج الاقتراح',
      pickHint: 'اضغط "تحديد على الخريطة" ثم انقر على الموقع المطلوب',
      pickActive: 'وضع التقاط الموقع نشط — انقر الآن على الخريطة',
      pickButton: 'تحديد على الخريطة',
      cancelPick: 'إلغاء',
      regionLabel: 'المنطقة المستهدفة',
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
      waterNearbyHint: 'يساعد في تحديد خطة الري الأولي والصيانة',
      descriptionLabel: 'وصف مختصر للموقع',
      descriptionPlaceholder: 'مثال: مساحة مكشوفة تتعرض للشمس طوال النهار ومناسبة لـ 15 شجرة سدر...',
      submitBtn: 'إرسال المقترح',
      submittingBtn: 'جارٍ الحفظ...',
      validationCoords: 'يرجى النقر على الخريطة لتحديد إحداثيات الموقع أولاً.',
      validationBounds: 'يجب أن يقع الموقع المختار داخل حدود العراق الجغرافية.',
      validationDistrict: 'يرجى إدخال اسم الحي أو الموقع (حرفان على الأقل).',
      validationDescription: 'يرجى كتابة وصف مختصر لا يقل عن 5 أحرف.',
      successSaved: 'تم حفظ المقترح في قاعدة البيانات السحابية بحالة "قيد المراجعة".',
      successUpdated: 'تم تحديث بيانات مقترحك قيد المراجعة بنجاح.',
      successModerated: 'تم تحديث حالة المقترح بنجاح.',
      successDeleted: 'تم حذف المقترح بنجاح.',
      actionFailed: 'تعذّر تنفيذ العملية في قاعدة البيانات. يرجى المحاولة لاحقاً.',
      storageNoteFirestore: 'محفوظ بشكل فوري وآمن في Firebase Firestore.',
      recentTitle: 'المقترحات المجتمعية',
      emptyReports: 'لا توجد مقترحات مرئية حالياً.',
      byAuthor: 'بواسطة',
      editBtn: 'تعديل',
      editingBanner: 'أنت تعدّل مقترحاً قيد المراجعة — التغييرات تحفظ مباشرة على نفس السجل.',
      saveChangesBtn: 'حفظ التعديلات',
      cancelEditBtn: 'إلغاء التعديل',
      approveBtn: 'اعتماد',
      rejectBtn: 'رفض',
      deleteBtn: 'حذف',
      statusLabels: {
        pending: 'قيد المراجعة',
        approved: 'معتمد',
        rejected: 'مرفوض',
      },
      dismissToastAria: 'إخفاء الإشعار',
    },
    states: {
      loading: 'جارٍ تحميل بيانات الأقمار الصناعية...',
      switchingRegion: 'جارٍ تحميل بيانات المنطقة...',
      errorTitle: 'تعذّر تحميل بيانات الخريطة',
      errorDescription: 'يرجى التحقق من توفر ملف البيانات ثم المحاولة مجدداً.',
      retry: 'إعادة المحاولة',
    },
    attributionNote: 'مشروع مشارك في مسابقة The Earth Prize',
  },
  en: {
    appTitle: 'Nineveh Smart Afforestation Map',
    appSubtitle: 'Multi-Hazard Climate & Afforestation Priority — Iraq',
    mockBadge: 'Preliminary Simulated Data (MVP)',
    satelliteBadge: 'Real Satellite Data · Summer 2026',
    langToggle: 'AR',
    langToggleAria: 'التبديل إلى اللغة العربية',
    suggestSiteBtn: 'Suggest Site',
    basemapLabel: 'Map',
    basemaps: {
      light: 'Light',
      dark: 'Dark',
      satellite: 'Satellite',
    },
    regionsGroupAria: 'Select city or governorate',
    layersGroupAria: 'Select environmental hazard layer',
    focusTop15: 'Top 15 Sites',
    focusAllPrefix: 'Full Grid',
    national: {
      title: 'National Snapshot',
      subtitle: 'Observed satellite averages · click to jump',
      highestHeat: 'Highest Heat',
      highestAir: 'Highest NO₂',
      highestDust: 'Highest Dust',
      highestPriority: 'Top Priority',
      jumpHint: 'View on map',
    },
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
      east: 'East Sector / Left Bank',
      west: 'West Sector / Right Bank',
    },
    sidesShort: {
      east: 'East Sector',
      west: 'West Sector',
    },
    waterLevels: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    waterShort: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    bento: {
      mobileToggleShow: 'Stats & Filters',
      mobileToggleHide: 'Hide Panel',
      statsSummary: 'cells shown',
      kpiCritical: 'Critical Cells',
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
      filterSideLabel: 'Sector',
      filterWaterLabel: 'Water Availability',
      topZonesTitle: 'Top 3 Priority Cells',
      topZonesSubtitle: 'Click any cell to fly to location and inspect',
      emptyTitle: 'No cells match the active filters',
      emptyDescription: 'Adjust your filter combination or reset filters to view all cells.',
      flyToHint: 'Locate',
      downloadsTitle: 'Open Data for Judges',
      downloadsSubtitle: 'Sentinel-2 · Landsat 8/9 · Sentinel-5P',
      downloadGeoJson: 'GeoJSON',
      downloadCsv: 'Download CSV',
    },
    popup: {
      priorityScore: 'Priority Score',
      primaryHazard: 'Primary Hazard',
      intervention: 'Recommended Action',
      ndvi: 'NDVI',
      lst: 'LST',
      no2: 'NO₂',
      aerAi: 'AER_AI',
      popSum: 'Pop',
      popProximity: 'Population Proximity',
      urbanExposure: 'Urban Exposure',
      waterAccess: 'Water Access',
      recommendedSpecies: 'Drought-Resistant Iraqi Species',
      notes: 'Action Note',
      coordinates: 'Coordinates',
      simulateImpactBtn: 'Estimate Planting Impact',
      reportBadge: 'Community Suggestion',
      reportWaterYes: 'Nearby irrigation available',
      reportWaterNo: 'No nearby water source',
    },
    auth: {
      signInBtn: 'Sign in with Google',
      signOutBtn: 'Sign out',
      signingIn: 'Signing in...',
      adminBadge: 'Admin',
      popupBlocked: 'Sign-in popup was blocked by your browser. Please allow popups and try again.',
      signInFailed: 'Unable to sign in with Google. Please try again.',
      signOutFailed: 'Unable to sign out right now. Please try again.',
      signInToSubmitTitle: 'Sign in to submit a site',
      signInToSubmitDesc: 'We use Google Sign-In so you can track your pending reports and keep moderation secure.',
      verifyEmailNotice: 'A verified Google email address is required before submitting reports.',
    },
    admin: {
      openBtn: 'Admin Panel',
      title: 'Citizen Reports Moderation',
      subtitle: 'Review, approve, reject, or delete community submissions stored in Firestore',
      closeAria: 'Close admin panel',
      kpiTotal: 'Total',
      kpiPending: 'Pending',
      kpiApproved: 'Approved',
      kpiRejected: 'Rejected',
      searchPlaceholder: 'Search by district, description, or author...',
      allRegions: 'All regions',
      filterAll: 'All',
      emptyPending: 'No pending reports awaiting review right now.',
      emptyFiltered: 'No reports match the current filters or search query.',
      accessDeniedTitle: 'Administrator Access Required',
      accessDeniedDesc: 'This moderation panel is restricted to verified administrator accounts.',
      waterYes: 'Nearby water available',
      waterNo: 'No nearby water source',
      submittedBy: 'Submitted by',
      approve: 'Approve',
      reject: 'Reject',
      reopenPending: 'Move to Pending',
      locate: 'Locate on Map',
      delete: 'Delete',
      confirmDelete: 'Confirm Delete',
      cancel: 'Cancel',
      approvedToast: 'Report approved and now publicly visible on the map.',
      rejectedToast: 'Report rejected.',
      reopenedToast: 'Report moved back to pending review.',
      deletedToast: 'Report deleted from Firestore.',
      actionError: 'Could not update the report. Please verify permissions and try again.',
      firestoreNote: 'Synced in real time with the citizen_reports collection in Firebase Firestore.',
    },
    calculator: {
      openBtn: 'Impact Calc',
      title: 'Planting, Water & Cooling Calculator',
      subtitle: 'Planning estimates calibrated for Iraq semi-arid urban forestry',
      closeAria: 'Close impact calculator',
      linkedZone: 'Linked Zone',
      customSite: 'Region-wide estimate',
      treeCountLabel: 'Number of Trees Planned',
      speciesMixLabel: 'Species Profile',
      irrigationLabel: 'Irrigation Method',
      speciesMixes: {
        native_mix: 'Drought-Resistant Native Mix',
        sidr_olive: 'Sidr & Olive Shade Canopy',
        windbreak_belt: 'Dust Windbreak Belt (Tamarisk/Eucalyptus)',
        shade_street: 'Street & School Shade (Neem/Albizia)',
      },
      irrigationModes: {
        drip: 'Drip Irrigation (Most Efficient)',
        treated_greywater: 'Treated Greywater + Drip',
        surface: 'Traditional Surface Irrigation',
      },
      kpiCooling: 'Cooling Est.',
      kpiCoolingSub: 'Approx. temp delta (Δ°C)',
      kpiWater: 'Summer Water',
      kpiWaterSub: 'm³ / week (peak)',
      kpiCo2: 'CO₂ Capture',
      kpiCo2Sub: 'tons / year at maturity',
      kpiCanopy: 'Canopy Shade',
      kpiCanopySub: 'm² at full canopy',
      waterFitHigh: 'High water access — well suited for immediate planting.',
      waterFitMedium: 'Medium water access — use drip irrigation and mulching.',
      waterFitLow: 'Low water access — prioritize Sidr/Tamarisk with greywater or scheduled tankers.',
      dustReduction: 'Relative Dust Capture Index',
      carsOffset: 'Approx. passenger cars offset / yr',
      recommendedNote: 'Recommended species for site:',
      estimateBadgeTitle: 'Modeled estimates · Pending field validation',
      estimateBadgeBody: 'Figures are derived from semi-arid urban forestry planning assumptions for early screening only, pending local ground-truth calibration of sapling survival and summer water demand.',
      methodologyNote: 'Use these estimates to compare planting scenarios before conducting field inspection and irrigation engineering checks.',
      resetZoneBtn: 'Clear Zone',
    },
    report: {
      title: 'Suggest a Planting Site',
      subtitle: 'Pick coordinates on the map and submit details for review',
      closeAria: 'Close report form',
      pickHint: 'Click "Pick on Map" then tap anywhere on the map',
      pickActive: 'Pick mode active — click on the map now',
      pickButton: 'Pick on Map',
      cancelPick: 'Cancel',
      regionLabel: 'Target Region',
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
      validationBounds: 'The selected location must lie within Iraq geographic bounds.',
      validationDistrict: 'Please enter a district or site name (at least 2 characters).',
      validationDescription: 'Please provide a brief description (at least 5 characters).',
      successSaved: 'Saved to Firebase Firestore with status "pending".',
      successUpdated: 'Your pending report was updated successfully.',
      successModerated: 'Report status updated successfully.',
      successDeleted: 'Report deleted successfully.',
      actionFailed: 'Database operation failed. Please try again.',
      storageNoteFirestore: 'Synced in real time with Firebase Firestore.',
      recentTitle: 'Community Suggestions',
      emptyReports: 'No visible community suggestions yet.',
      byAuthor: 'by',
      editBtn: 'Edit',
      editingBanner: 'Editing a pending report — changes update the existing record.',
      saveChangesBtn: 'Save Changes',
      cancelEditBtn: 'Cancel Edit',
      approveBtn: 'Approve',
      rejectBtn: 'Reject',
      deleteBtn: 'Delete',
      statusLabels: {
        pending: 'Pending',
        approved: 'Approved',
        rejected: 'Rejected',
      },
      dismissToastAria: 'Dismiss notification',
    },
    states: {
      loading: 'Loading satellite multi-hazard grid...',
      switchingRegion: 'Updating region dataset...',
      errorTitle: 'Unable to load zone dataset',
      errorDescription: 'Please verify the data file is accessible and try again.',
      retry: 'Retry',
    },
    attributionNote: 'The Earth Prize Entry',
  },
};
