import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Droplets,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { TRANSLATIONS } from '../lib/i18n';
import { REGION_MAP, REGIONS } from '../lib/multihazard';
import { deleteCitizenReport, moderateCitizenReport } from '../lib/reports';
import type { CitizenReport, Language, RegionKey, ReportStatus } from '../types';

interface AdminPanelProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  reports: CitizenReport[];
  onLocateReport: (report: CitizenReport) => void;
  onNotify: (message: string) => void;
}

type StatusFilter = ReportStatus | 'all';

const STATUS_TEXT_CLASSES: Record<ReportStatus, string> = {
  pending: 'text-amber-800',
  approved: 'text-emerald-800',
  rejected: 'text-rose-800',
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function AdminPanel({
  lang,
  isOpen,
  onClose,
  reports,
  onLocateReport,
  onNotify,
}: AdminPanelProps) {
  const { isAdmin } = useFirebase();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [regionFilter, setRegionFilter] = useState<RegionKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyReportId, setBusyReportId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteId) {
          setConfirmDeleteId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, confirmDeleteId, onClose]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const report of reports) {
      if (report.status === 'pending') pending += 1;
      else if (report.status === 'approved') approved += 1;
      else if (report.status === 'rejected') rejected += 1;
    }
    return { total: reports.length, pending, approved, rejected };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (statusFilter !== 'all' && report.status !== statusFilter) {
        return false;
      }
      if (regionFilter !== 'all' && report.region !== regionFilter) {
        return false;
      }
      if (query.length > 0) {
        const haystack = `${report.districtName} ${report.description} ${report.authorName}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [reports, statusFilter, regionFilter, searchQuery]);

  if (!isOpen) return null;

  const handleModerate = async (reportId: string, nextStatus: ReportStatus) => {
    setBusyReportId(reportId);
    setConfirmDeleteId(null);
    setErrorMsg(null);
    try {
      await moderateCitizenReport(reportId, nextStatus);
      if (nextStatus === 'approved') {
        onNotify(t.admin.approvedToast);
      } else if (nextStatus === 'rejected') {
        onNotify(t.admin.rejectedToast);
      } else {
        onNotify(t.admin.reopenedToast);
      }
    } catch {
      setErrorMsg(t.admin.actionError);
    } finally {
      setBusyReportId(null);
    }
  };

  const handleDelete = async (reportId: string) => {
    setBusyReportId(reportId);
    setErrorMsg(null);
    try {
      await deleteCitizenReport(reportId);
      setConfirmDeleteId(null);
      onNotify(t.admin.deletedToast);
    } catch {
      setErrorMsg(t.admin.actionError);
    } finally {
      setBusyReportId(null);
    }
  };

  const statusTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: 'pending', label: t.report.statusLabels.pending, count: counts.pending },
    { key: 'approved', label: t.report.statusLabels.approved, count: counts.approved },
    { key: 'rejected', label: t.report.statusLabels.rejected, count: counts.rejected },
    { key: 'all', label: t.admin.filterAll, count: counts.total },
  ];

  return (
    <>
      {/* Backdrop scrim */}
      <div
        className="fixed inset-0 z-[1010] bg-slate-900/35 backdrop-blur-[2px]"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Centered moderation workspace / Mobile bottom sheet */}
      <section
        role="dialog"
        aria-modal="true"
        aria-label={t.admin.title}
        className="animate-sheet-in glass-sheet-surface pb-safe fixed inset-x-0 bottom-0 z-[1020] flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border border-white/80 sm:animate-drawer-in sm:inset-6 sm:max-h-none sm:rounded-2xl lg:inset-x-auto lg:inset-y-8 lg:left-1/2 lg:w-[min(920px,calc(100vw-3rem))] lg:-translate-x-1/2"
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-4 pt-3 pb-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"
              aria-hidden="true"
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {t.admin.title}
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-slate-500">
                {t.admin.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.admin.closeAria}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!isAdmin ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-700">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              {t.admin.accessDeniedTitle}
            </h3>
            <p className="max-w-sm text-xs leading-relaxed text-slate-600">
              {t.admin.accessDeniedDesc}
            </p>
          </div>
        ) : (
          <>
            {/* Frosted Summary KPI Grid */}
            <div className="grid grid-cols-2 gap-2.5 border-b border-slate-200/60 px-4 py-3.5 sm:grid-cols-4 sm:gap-3 sm:px-5">
              <div className="glass-kpi rounded-2xl px-3.5 py-3">
                <span className="block text-[11px] font-semibold text-amber-800">
                  {t.admin.kpiPending}
                </span>
                <span
                  className="font-mono-tabular mt-1 block text-[26px] font-bold leading-none tracking-[-0.03em] text-amber-900"
                  dir="ltr"
                >
                  {counts.pending}
                </span>
              </div>
              <div className="glass-kpi rounded-2xl px-3.5 py-3">
                <span className="block text-[11px] font-semibold text-emerald-800">
                  {t.admin.kpiApproved}
                </span>
                <span
                  className="font-mono-tabular mt-1 block text-[26px] font-bold leading-none tracking-[-0.03em] text-emerald-900"
                  dir="ltr"
                >
                  {counts.approved}
                </span>
              </div>
              <div className="glass-kpi rounded-2xl px-3.5 py-3">
                <span className="block text-[11px] font-semibold text-rose-800">
                  {t.admin.kpiRejected}
                </span>
                <span
                  className="font-mono-tabular mt-1 block text-[26px] font-bold leading-none tracking-[-0.03em] text-rose-900"
                  dir="ltr"
                >
                  {counts.rejected}
                </span>
              </div>
              <div className="glass-kpi rounded-2xl px-3.5 py-3">
                <span className="block text-[11px] font-semibold text-slate-600">
                  {t.admin.kpiTotal}
                </span>
                <span
                  className="font-mono-tabular mt-1 block text-[26px] font-bold leading-none tracking-[-0.03em] text-slate-900"
                  dir="ltr"
                >
                  {counts.total}
                </span>
              </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col gap-2.5 border-b border-slate-200/80 px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.admin.title}>
                {statusTabs.map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        dir="ltr"
                        className={`font-mono-tabular text-[11px] font-bold ${
                          active ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.admin.searchPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white ps-9 pe-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[38px]"
                  />
                </div>

                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as RegionKey | 'all')}
                  aria-label={t.regionsGroupAria}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[38px] sm:w-[170px]"
                >
                  <option value="all">{t.admin.allRegions}</option>
                  {REGIONS.map((region) => (
                    <option key={region.key} value={region.key}>
                      {lang === 'ar' ? region.name_ar : region.name_en}
                    </option>
                  ))}
                </select>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
                >
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Scrollable Report Queue */}
            <div className="flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
              {filteredReports.length === 0 ? (
                <div className="glass-kpi flex flex-col items-center justify-center gap-2 rounded-2xl border-dashed border-slate-300/80 px-6 py-12 text-center">
                  <Clock className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  <p className="text-xs font-semibold text-slate-700">
                    {statusFilter === 'pending' && counts.pending === 0
                      ? t.admin.emptyPending
                      : t.admin.emptyFiltered}
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {filteredReports.map((report) => {
                    const isBusy = busyReportId === report.id;
                    const confirmingDelete = confirmDeleteId === report.id;
                    const regionMeta = REGION_MAP[report.region];

                    return (
                      <li
                        key={report.id}
                        className="glass-list-item rounded-2xl p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-[14.5px] font-bold leading-snug tracking-[-0.01em] text-slate-900">
                              {report.districtName}
                            </h3>

                            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-slate-500">
                              <span className={`font-semibold ${STATUS_TEXT_CLASSES[report.status]}`}>
                                {t.report.statusLabels[report.status]}
                              </span>
                              <span className="text-slate-300" aria-hidden="true">·</span>
                              <span className="text-slate-600">
                                {regionMeta
                                  ? lang === 'ar'
                                    ? regionMeta.name_ar
                                    : regionMeta.name_en
                                  : report.region}
                              </span>
                              <span className="text-slate-300" aria-hidden="true">·</span>
                              <span>{t.report.siteTypes[report.siteType]}</span>
                              <span className="text-slate-300" aria-hidden="true">·</span>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  report.waterNearby ? 'text-sky-700' : 'text-rose-700'
                                }`}
                              >
                                <Droplets className="h-3 w-3" aria-hidden="true" />
                                {report.waterNearby ? t.admin.waterYes : t.admin.waterNo}
                              </span>
                            </p>
                          </div>

                          <span
                            dir="ltr"
                            className="font-mono-tabular shrink-0 text-[11px] font-medium text-slate-400"
                          >
                            {formatDateTime(report.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">
                          {report.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/55 pt-2.5 text-[11px] text-slate-500">
                          <span
                            dir="ltr"
                            className="font-mono-tabular inline-flex items-center gap-1 font-medium text-slate-600"
                          >
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            {report.lat.toFixed(5)}° N, {report.lng.toFixed(5)}° E
                          </span>

                          {report.authorName && (
                            <span>
                              {t.admin.submittedBy}:{' '}
                              <span className="font-semibold text-slate-800">
                                {report.authorName}
                              </span>
                            </span>
                          )}
                        </div>

                        {/* Moderation Actions */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {report.status !== 'approved' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleModerate(report.id, 'approved')}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_6px_14px_-8px_rgba(4,120,87,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:opacity-50 sm:min-h-[36px]"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.admin.approve}</span>
                              </button>
                            )}

                            {report.status !== 'rejected' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleModerate(report.id, 'rejected')}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50/85 px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-700 disabled:opacity-50 sm:min-h-[36px]"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.admin.reject}</span>
                              </button>
                            )}

                            {report.status !== 'pending' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleModerate(report.id, 'pending')}
                                className="glass-btn-subtle inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:opacity-50 sm:min-h-[36px]"
                              >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.admin.reopenPending}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onLocateReport(report)}
                              className="glass-btn-subtle inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[36px]"
                            >
                              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.admin.locate}</span>
                            </button>
                          </div>

                          {/* Two-step inline delete confirmation (no window.confirm) */}
                          {confirmingDelete ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(report.id)}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-rose-800 disabled:opacity-50 sm:min-h-[36px]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.admin.confirmDelete}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[36px]"
                              >
                                {t.admin.cancel}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(report.id)}
                              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-700 disabled:opacity-50 sm:min-h-[36px]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.admin.delete}</span>
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer note */}
            <div className="border-t border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-center text-[11px] text-slate-500 sm:px-5">
              {t.admin.firestoreNote}
            </div>
          </>
        )}
      </section>
    </>
  );
}
