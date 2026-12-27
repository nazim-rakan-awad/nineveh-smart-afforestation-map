import { Calculator, PlusCircle, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language } from '../types';

interface MobileNavBarProps {
  lang: Language;
  isAdmin: boolean;
  pendingReportsCount: number;
  explorerOpen: boolean;
  calculatorOpen: boolean;
  reportFormOpen: boolean;
  adminPanelOpen: boolean;
  onToggleExplorer: () => void;
  onToggleCalculator: () => void;
  onToggleReportForm: () => void;
  onToggleAdminPanel: () => void;
}

export function MobileNavBar({
  lang,
  isAdmin,
  pendingReportsCount,
  explorerOpen,
  calculatorOpen,
  reportFormOpen,
  adminPanelOpen,
  onToggleExplorer,
  onToggleCalculator,
  onToggleReportForm,
  onToggleAdminPanel,
}: MobileNavBarProps) {
  const t = TRANSLATIONS[lang];
  const isAr = lang === 'ar';

  return (
    <nav
      aria-label={isAr ? 'التنقل السريع' : 'Quick navigation'}
      className="glass-panel-strong pb-safe fixed inset-x-0 bottom-0 z-[520] border-t border-slate-200/90 shadow-[0_-4px_20px_-8px_rgba(15,23,42,0.12)] lg:hidden"
    >
      <div
        className={`grid h-[60px] items-stretch ${
          isAdmin ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        <button
          type="button"
          onClick={onToggleExplorer}
          aria-pressed={explorerOpen}
          className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-[0.97] ${
            explorerOpen
              ? 'text-emerald-800'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="truncate text-[11px] font-semibold">
            {isAr ? 'المؤشرات' : 'Insights'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleCalculator}
          aria-pressed={calculatorOpen}
          className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-[0.97] ${
            calculatorOpen
              ? 'text-emerald-800'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calculator className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="truncate text-[11px] font-semibold">
            {isAr ? 'الحاسبة' : 'Impact'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleReportForm}
          aria-pressed={reportFormOpen}
          className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-[0.97] ${
            reportFormOpen
              ? 'text-emerald-800'
              : 'text-emerald-700 hover:text-emerald-900'
          }`}
        >
          <PlusCircle className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="truncate text-[11px] font-bold">
            {isAr ? 'اقترح موقعاً' : 'Suggest'}
          </span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={onToggleAdminPanel}
            aria-pressed={adminPanelOpen}
            className={`relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-[0.97] ${
              adminPanelOpen
                ? 'text-amber-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <div className="relative">
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
              {pendingReportsCount > 0 && (
                <span
                  dir="ltr"
                  className="font-mono-tabular absolute -top-1.5 -end-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-700 px-1 text-[9px] font-bold text-white"
                >
                  {pendingReportsCount}
                </span>
              )}
            </div>
            <span className="truncate text-[11px] font-semibold">
              {t.auth.adminBadge}
            </span>
          </button>
        )}
      </div>
    </nav>
  );
}
