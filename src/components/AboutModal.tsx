import { useState } from 'react';
import { Info, Leaf, X } from 'lucide-react';
import type { Language } from '../types';

export function AboutModal({ lang }: { lang: Language }) {
  const [open, setOpen] = useState(false);
  const isAr = lang === 'ar';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 start-4 z-[1050] inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-3.5 py-2 text-xs font-bold text-emerald-900 shadow-lg backdrop-blur-md transition-colors hover:bg-emerald-50"
        aria-label={isAr ? 'عن المبادرة والمشروع' : 'About the Initiative'}
      >
        <Info className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        <span>{isAr ? 'عن المبادرة' : 'About'}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Leaf className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isAr
                      ? 'خريطة التشجير الذكية — نينوى والعراق'
                      : 'Nineveh Smart Afforestation Map'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isAr
                      ? 'الإعدادية الشرقية · الموصل، العراق · مسابقة The Earth Prize'
                      : 'Al-Sharqiya Preparatory School · Mosul, Iraq · The Earth Prize'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
              <p>
                {isAr
                  ? 'مبادرة طلابية مفتوحة المصدر تحوّل بيانات الأقمار الصناعية المجانية (صيف 2026) إلى خطة عمل ذكية لمواجهة 4 أزمات بيئية مترابطة في العراق: الجزر الحرارية، العواصف الترابية، تلوث الهواء (NO₂)، وندرة المياه.'
                  : 'An open-source student initiative turning free Summer 2026 satellite data into an actionable plan addressing four interconnected crises in Iraq: urban heat islands, dust storms, air pollution (NO₂), and water scarcity.'}
              </p>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                <p className="font-bold">
                  {isAr ? 'مصادر البيانات المفتوحة (Google Earth Engine):' : 'Open Data Sources (Google Earth Engine):'}
                </p>
                <p className="mt-1 leading-relaxed" dir="ltr">
                  Sentinel-2 (NDVI, NDWI) · Landsat 8/9 (LST °C) · Sentinel-5P TROPOMI (NO₂, AER_AI) · ESA WorldCover v200 (10m) · WorldPop (100m Iraq)
                </p>
              </div>

              <p className="text-xs text-slate-500">
                {isAr
                  ? 'ملاحظة علمية: تعمل الشبكة كأداة فرز ذكية لتحديد أولويات الفحص الميداني، وتتكامل مع مقترحات المجتمع والطلاب لاختيار المواقع الأنسب للتشجير بأشجار عراقية مقاومة للجفاف.'
                  : 'Scientific note: The grid acts as a screening tool to prioritize field inspection, complemented by community site suggestions using native drought-tolerant Iraqi species.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
