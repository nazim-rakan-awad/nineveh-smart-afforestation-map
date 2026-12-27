import { Globe, Info, Trees } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language } from '../types';

interface HeaderProps {
  lang: Language;
  onToggleLanguage: () => void;
  hasMockData: boolean;
}

export function Header({ lang, onToggleLanguage, hasMockData }: HeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="relative z-20 flex items-center justify-between gap-4 border-b border-slate-200/90 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
      {/* Brand & Title */}
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-700"
          aria-hidden="true"
        >
          <Trees className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {t.appTitle}
          </h1>
          <p className="truncate text-xs text-slate-500">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Right / End Controls */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        {hasMockData && (
          <div
            className="hidden items-center gap-1.5 text-xs text-slate-500 md:flex"
            title={t.mockBadge}
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.mockBadge}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={t.langToggleAria}
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Globe className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span className="font-mono-tabular">{t.langToggle}</span>
        </button>
      </div>
    </header>
  );
}
