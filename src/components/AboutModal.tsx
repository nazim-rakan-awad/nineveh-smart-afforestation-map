import { useEffect } from 'react';
import { Leaf, X } from 'lucide-react';
import type { Language } from '../types';

interface AboutModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ lang, isOpen, onClose }: AboutModalProps) {
  const isAr = lang === 'ar';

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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center bg-slate-900/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'عن المبادرة والمشروع' : 'About the Initiative'}
      onClick={onClose}
    >
      <div
        className="animate-sheet-in w-full max-w-lg rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 pt-4 pb-3.5 sm:pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-snug text-slate-900">
                {isAr
                  ? 'خريطة التشجير الذكية — نينوى والعراق'
                  : 'Nineveh Smart Afforestation Map'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {isAr
                  ? 'الإعدادية الشرقية · الموصل · The Earth Prize'
                  : 'Al-Sharqiya Preparatory School · Mosul · The Earth Prize'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5 text-sm leading-relaxed text-slate-700">
          <p>
            {isAr
              ? 'مبادرة طلابية مفتوحة المصدر تحوّل بيانات الأقمار الصناعية المجانية (صيف 2026) إلى خطة عمل عملية لمواجهة أربع أزمات بيئية مترابطة في العراق: الجزر الحرارية، العواصف الترابية، تلوث الهواء (NO₂)، وندرة المياه.'
              : 'An open-source student initiative turning free Summer 2026 satellite data into an actionable plan addressing four interconnected crises in Iraq: urban heat islands, dust storms, air pollution (NO₂), and water scarcity.'}
          </p>

          <div className="border-y border-slate-200/80 py-3.5 text-xs">
            <p className="font-bold text-slate-900">
              {isAr ? 'مصادر البيانات المفتوحة (Google Earth Engine)' : 'Open Data Sources (Google Earth Engine)'}
            </p>
            <p className="font-mono-tabular mt-1.5 leading-relaxed text-slate-600" dir="ltr">
              Sentinel-2 (NDVI, NDWI) · Landsat 8/9 (LST °C) · Sentinel-5P TROPOMI (NO₂, AER_AI) · ESA WorldCover v200 (10m) · WorldPop (100m Iraq)
            </p>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            {isAr
              ? 'ملاحظة علمية: تعمل الشبكة كأداة فرز ذكية لتحديد أولويات الفحص الميداني، وتتكامل مع مقترحات المجتمع والطلاب لاختيار المواقع الأنسب للتشجير بأشجار عراقية مقاومة للجفاف.'
              : 'Scientific note: The grid acts as a screening tool to prioritize field inspection, complemented by community site suggestions using native drought-tolerant Iraqi species.'}
          </p>
        </div>
      </div>
    </div>
  );
}
