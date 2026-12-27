import {
  Calculator,
  Globe,
  Info,
  LogIn,
  LogOut,
  PlusCircle,
  Satellite,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language } from '../types';

interface HeaderProps {
  lang: Language;
  onToggleLanguage: () => void;
  hasMockData: boolean;
  onOpenAbout: () => void;
  onOpenReportForm: () => void;
  reportFormOpen: boolean;
  onOpenAdminPanel: () => void;
  adminPanelOpen: boolean;
  pendingReportsCount: number;
  onOpenCalculator: () => void;
  calculatorOpen: boolean;
}

function getUserInitials(displayName: string | null, email: string | null): string {
  const source = (displayName ?? email ?? 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Header({
  lang,
  onToggleLanguage,
  hasMockData,
  onOpenAbout,
  onOpenReportForm,
  reportFormOpen,
  onOpenAdminPanel,
  adminPanelOpen,
  pendingReportsCount,
  onOpenCalculator,
  calculatorOpen,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];
  const { user, authReady, isAdmin, authBusy, signInWithGoogle, signOutUser } =
    useFirebase();
  const isAr = lang === 'ar';

  return (
    <header className="relative z-30 flex h-[56px] shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-3 backdrop-blur-md sm:px-5 lg:h-[64px]">
      {/* Brand & Title */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          <Trees className="h-[18px] w-[18px] lg:h-5 lg:w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[13px] font-bold leading-tight tracking-tight text-slate-900 sm:text-base lg:text-[17px]">
            {t.appTitle}
          </h1>
          <p className="hidden truncate text-[11px] leading-tight text-slate-500 sm:mt-0.5 sm:block sm:text-xs">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* Quiet data source note on ultra-wide screens */}
        {hasMockData ? (
          <div
            className="hidden items-center gap-1.5 pe-2 text-[11px] font-medium text-slate-500 2xl:flex"
            title={t.mockBadge}
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.mockBadge}</span>
          </div>
        ) : (
          <div
            className="hidden items-center gap-1.5 pe-2 text-[11px] font-medium text-slate-500 2xl:flex"
            title={t.satelliteBadge}
          >
            <Satellite className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.satelliteBadge}</span>
          </div>
        )}

        {/* Quiet About / Initiative Info button */}
        <button
          type="button"
          onClick={onOpenAbout}
          aria-label={isAr ? 'عن المبادرة ومصادر البيانات' : 'About initiative & data'}
          title={isAr ? 'عن المبادرة ومصادر البيانات' : 'About initiative & data'}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:h-9 lg:w-9"
        >
          <Info className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>

        {/* Auth Control */}
        {authReady && (
          user ? (
            <div className="flex items-center gap-0.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-0.5">
              <div
                className="flex items-center gap-2 px-1"
                title={user.displayName ?? user.email ?? ''}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-[11px] font-bold text-emerald-900"
                    aria-hidden="true"
                  >
                    {getUserInitials(user.displayName, user.email)}
                  </span>
                )}
                <div className="hidden min-w-0 flex-col md:flex">
                  <span className="max-w-[100px] truncate text-[11px] font-semibold leading-tight text-slate-900">
                    {user.displayName ?? user.email?.split('@')[0]}
                  </span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold leading-tight text-emerald-800">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {t.auth.adminBadge}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                aria-label={t.auth.signOutBtn}
                title={t.auth.signOutBtn}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:opacity-60 lg:w-auto lg:gap-1 lg:px-2"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden text-[11px] font-semibold lg:inline">
                  {t.auth.signOutBtn}
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              aria-label={t.auth.signInBtn}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200/90 bg-white text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60 md:h-9 md:w-auto md:px-3"
            >
              <LogIn className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span className="hidden md:inline">
                {authBusy ? t.auth.signingIn : t.auth.signInBtn}
              </span>
            </button>
          )
        )}

        {/* Desktop-only navigation buttons (mobile uses MobileNavBar) */}
        <span className="hidden h-5 w-px bg-slate-200 lg:block" aria-hidden="true" />

        {authReady && isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminPanel}
            aria-pressed={adminPanelOpen}
            aria-label={t.admin.openBtn}
            className={`hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:inline-flex ${
              adminPanelOpen
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-amber-300/90 bg-amber-50/80 text-amber-950 hover:bg-amber-100'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.admin.openBtn}</span>
            {pendingReportsCount > 0 && (
              <span
                dir="ltr"
                className={`font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded-md px-1 text-[11px] font-bold ${
                  adminPanelOpen
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-amber-700 text-white'
                }`}
              >
                {pendingReportsCount}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCalculator}
          aria-pressed={calculatorOpen}
          aria-label={t.calculator.openBtn}
          className={`hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:inline-flex ${
            calculatorOpen
              ? 'border-teal-800 bg-teal-800 text-white'
              : 'border-slate-200/90 bg-white text-slate-800 hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-950'
          }`}
        >
          <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.calculator.openBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenReportForm}
          aria-pressed={reportFormOpen}
          aria-label={t.suggestSiteBtn}
          className={`hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:inline-flex ${
            reportFormOpen
              ? 'bg-teal-800 text-white'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
          }`}
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.suggestSiteBtn}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={t.langToggleAria}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-slate-200/90 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:h-9 lg:px-3"
        >
          <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span className="font-mono-tabular">{t.langToggle}</span>
        </button>
      </div>
    </header>
  );
}
