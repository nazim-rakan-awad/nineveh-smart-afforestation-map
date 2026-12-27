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

  return (
    <header className="glass-panel-strong relative z-30 flex shrink-0 items-center justify-between gap-2.5 border-b px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
      {/* Brand & Title */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700"
          aria-hidden="true"
        >
          <Trees className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base lg:text-lg">
            {t.appTitle}
          </h1>
          <p className="truncate text-[11px] text-slate-600 sm:text-xs">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Actions & Quiet Data Source Indicator */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        {hasMockData ? (
          <div
            className="hidden items-center gap-1.5 text-xs font-medium text-slate-600 2xl:flex"
            title={t.mockBadge}
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.mockBadge}</span>
          </div>
        ) : (
          <div
            className="hidden items-center gap-1.5 text-xs font-medium text-slate-600 2xl:flex"
            title={t.satelliteBadge}
          >
            <Satellite className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.satelliteBadge}</span>
          </div>
        )}

        {/* Auth Control */}
        {authReady && (
          user ? (
            <div className="flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 p-1">
              <div
                className="flex items-center gap-2 px-1.5"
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
                  <span className="max-w-[110px] truncate text-[11px] font-semibold leading-tight text-slate-900">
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
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:opacity-60 sm:h-8 sm:w-auto sm:gap-1 sm:px-2"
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
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60 sm:min-h-[40px] sm:px-3"
            >
              <LogIn className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span className="hidden md:inline">
                {authBusy ? t.auth.signingIn : t.auth.signInBtn}
              </span>
            </button>
          )
        )}

        {authReady && isAdmin && (
          <button
            type="button"
            onClick={onOpenAdminPanel}
            aria-pressed={adminPanelOpen}
            aria-label={t.admin.openBtn}
            className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:min-h-[40px] sm:px-3 ${
              adminPanelOpen
                ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                : 'border-amber-300/90 bg-amber-50/90 text-amber-950 hover:bg-amber-100'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{t.admin.openBtn}</span>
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
          className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:min-h-[40px] sm:px-3 ${
            calculatorOpen
              ? 'border-teal-800 bg-teal-800 text-white shadow-xs'
              : 'border-slate-300/90 bg-white text-slate-800 hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-950'
          }`}
        >
          <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">{t.calculator.openBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenReportForm}
          aria-pressed={reportFormOpen}
          aria-label={t.suggestSiteBtn}
          className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:min-h-[40px] sm:px-3.5 ${
            reportFormOpen
              ? 'bg-teal-800 text-white shadow-sm'
              : 'bg-emerald-700 text-white hover:bg-emerald-800'
          }`}
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t.suggestSiteBtn}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={t.langToggleAria}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 transition-colors duration-150 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:min-h-[40px] sm:px-3.5"
        >
          <Globe className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span className="font-mono-tabular">{t.langToggle}</span>
        </button>
      </div>
    </header>
  );
}
