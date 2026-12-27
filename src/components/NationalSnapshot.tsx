import type { Language, RegionKey } from '../types';

interface NationalSnapshotProps {
  lang: Language;
  activeRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
}

const SNAPSHOT_ITEMS: {
  key: RegionKey;
  ar: string;
  en: string;
  lst: string;
  no2: string;
  aer: string;
  tag_ar: string;
  tag_en: string;
}[] = [
  { key: 'mosul', ar: 'الموصل', en: 'Mosul', lst: '51.1°C', no2: '87', aer: '1.07', tag_ar: 'الدراسة الأساسية', tag_en: 'Pilot 750m' },
  { key: 'nineveh', ar: 'نينوى', en: 'Nineveh', lst: '54.5°C', no2: '35', aer: '0.92', tag_ar: 'الأعلى حرارة', tag_en: 'Peak Heat' },
  { key: 'baghdad', ar: 'بغداد', en: 'Baghdad', lst: '52.4°C', no2: '208', aer: '1.04', tag_ar: 'الأعلى NO₂', tag_en: 'Peak NO₂' },
  { key: 'basra', ar: 'البصرة', en: 'Basra', lst: '54.2°C', no2: '80', aer: '1.49', tag_ar: 'الأعلى غباراً', tag_en: 'Peak Dust' },
];

export function NationalSnapshot({ lang, activeRegion, onSelectRegion }: NationalSnapshotProps) {
  return (
    <div
      className="flex w-full gap-2 overflow-x-auto border-b border-slate-200/80 bg-white/85 px-3 py-2 backdrop-blur-md"
      aria-label={lang === 'ar' ? 'المقارنة الوطنية السريعة' : 'National Snapshot Comparison'}
    >
      {SNAPSHOT_ITEMS.map((item) => {
        const active = item.key === activeRegion;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectRegion(item.key)}
            className={`flex min-w-[165px] shrink-0 cursor-pointer flex-col rounded-xl border px-3 py-1.5 text-start transition-all ${
              active
                ? 'border-emerald-600 bg-emerald-50/90 shadow-sm'
                : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className={`text-xs font-bold ${active ? 'text-emerald-900' : 'text-slate-900'}`}>
                {lang === 'ar' ? item.ar : item.en}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                  active ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {lang === 'ar' ? item.tag_ar : item.tag_en}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[10px] font-medium text-slate-600" dir="ltr">
              <span>{item.lst}</span>
              <span className="text-purple-700">NO₂ {item.no2}</span>
              <span className="text-amber-700">AER {item.aer}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
