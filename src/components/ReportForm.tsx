import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Crosshair,
  Droplets,
  LogIn,
  MapPin,
  Pencil,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { TRANSLATIONS } from '../lib/i18n';
import { REGION_MAP } from '../lib/multihazard';
import {
  createCitizenReport,
  deleteCitizenReport,
  isWithinIraqBounds,
  moderateCitizenReport,
  REPORT_LIMITS,
  updatePendingCitizenReport,
} from '../lib/reports';
import type {
  CitizenReport,
  Language,
  RegionKey,
  ReportSiteType,
  ReportStatus,
} from '../types';

interface ReportFormProps {
  lang: Language;
  region: RegionKey;
  isOpen: boolean;
  onClose: () => void;
  pickMode: boolean;
  onTogglePickMode: (active: boolean) => void;
  selectedCoords: { lat: number; lng: number } | null;
  onSetDraftCoords: (coords: { lat: number; lng: number } | null) => void;
  reports: CitizenReport[];
  onNotify: (message: string) => void;
  onReportSubmitted: () => void;
}

const SITE_TYPES: ReportSiteType[] = ['street', 'school', 'empty_lot', 'park'];

const STATUS_TEXT_CLASSES: Record<ReportStatus, string> = {
  pending: 'text-amber-800',
  approved: 'text-emerald-800',
  rejected: 'text-rose-800',
};

export function ReportForm({
  lang,
  region,
  isOpen,
  onClose,
  pickMode,
  onTogglePickMode,
  selectedCoords,
  onSetDraftCoords,
  reports,
  onNotify,
  onReportSubmitted,
}: ReportFormProps) {
  const [editingReport, setEditingReport] = useState<CitizenReport | null>(null);
  const [districtName, setDistrictName] = useState('');
  const [siteType, setSiteType] = useState<ReportSiteType>('school');
  const [waterNearby, setWaterNearby] = useState(true);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyReportId, setBusyReportId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { user, isAdmin, authBusy, signInWithGoogle } = useFirebase();
  const t = TRANSLATIONS[lang];
  const effectiveRegion = editingReport?.region ?? region;
  const regionMeta = REGION_MAP[effectiveRegion];

  // Clear edit state if drawer closes
  useEffect(() => {
    if (!isOpen && editingReport) {
      setEditingReport(null);
      setDistrictName('');
      setDescription('');
      setErrorMsg(null);
    }
  }, [isOpen, editingReport]);

  // Allow closing drawer with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickMode) {
          onTogglePickMode(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, pickMode, onTogglePickMode, onClose]);

  if (!isOpen) return null;

  const handleStartEdit = (report: CitizenReport) => {
    setEditingReport(report);
    setDistrictName(report.districtName);
    setSiteType(report.siteType);
    setWaterNearby(report.waterNearby);
    setDescription(report.description);
    onSetDraftCoords({ lat: report.lat, lng: report.lng });
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleCancelEdit = () => {
    setEditingReport(null);
    setDistrictName('');
    setDescription('');
    setSiteType('school');
    setWaterNearby(true);
    onSetDraftCoords(null);
    onTogglePickMode(false);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!user) {
      setErrorMsg(t.auth.signInToSubmitTitle);
      return;
    }
    if (!user.emailVerified) {
      setErrorMsg(t.auth.verifyEmailNotice);
      return;
    }
    if (!selectedCoords) {
      setErrorMsg(t.report.validationCoords);
      return;
    }
    if (!isWithinIraqBounds(selectedCoords.lat, selectedCoords.lng)) {
      setErrorMsg(t.report.validationBounds);
      return;
    }
    if (districtName.trim().length < REPORT_LIMITS.districtNameMin) {
      setErrorMsg(t.report.validationDistrict);
      return;
    }
    if (description.trim().length < REPORT_LIMITS.descriptionMin) {
      setErrorMsg(t.report.validationDescription);
      return;
    }

    setSubmitting(true);
    try {
      if (editingReport) {
        await updatePendingCitizenReport(editingReport.id, {
          region: editingReport.region,
          districtName,
          siteType,
          waterNearby,
          description,
          lat: selectedCoords.lat,
          lng: selectedCoords.lng,
        });
        setEditingReport(null);
        setDistrictName('');
        setDescription('');
        setSuccessMsg(t.report.successUpdated);
        onReportSubmitted();
        onTogglePickMode(false);
        onNotify(t.report.successUpdated);
      } else {
        await createCitizenReport(user, {
          region,
          districtName,
          siteType,
          waterNearby,
          description,
          lat: selectedCoords.lat,
          lng: selectedCoords.lng,
        });
        setDistrictName('');
        setDescription('');
        setSuccessMsg(t.report.successSaved);
        onReportSubmitted();
        onTogglePickMode(false);
        onNotify(t.report.successSaved);
      }
    } catch {
      setErrorMsg(t.report.actionFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (reportId: string, nextStatus: ReportStatus) => {
    setBusyReportId(reportId);
    setErrorMsg(null);
    try {
      await moderateCitizenReport(reportId, nextStatus);
      onNotify(t.report.successModerated);
    } catch {
      setErrorMsg(t.report.actionFailed);
    } finally {
      setBusyReportId(null);
    }
  };

  const handleDelete = async (reportId: string) => {
    setBusyReportId(reportId);
    setErrorMsg(null);
    try {
      await deleteCitizenReport(reportId);
      if (editingReport?.id === reportId) {
        handleCancelEdit();
      }
      onNotify(t.report.successDeleted);
    } catch {
      setErrorMsg(t.report.actionFailed);
    } finally {
      setBusyReportId(null);
    }
  };

  return (
    <>
      {/* Subtle scrim only on mobile when NOT actively picking from map */}
      {!pickMode && (
        <div
          className="fixed inset-0 z-[990] bg-slate-900/25 backdrop-blur-[2px] sm:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      {/* Smooth Slide-In Drawer / Mobile Bottom Sheet */}
      <aside
        role="dialog"
        aria-modal="false"
        aria-label={t.report.title}
        className={`glass-sheet-surface pb-safe pointer-events-auto fixed z-[1000] flex flex-col overflow-hidden border border-white/80 transition-opacity duration-200 ${
          pickMode
            ? 'animate-sheet-in inset-x-0 bottom-0 max-h-[46vh] rounded-t-3xl sm:animate-drawer-in sm:inset-x-auto sm:end-4 sm:top-[76px] sm:bottom-auto sm:max-h-[calc(100vh-92px)] sm:w-[396px] sm:rounded-2xl'
            : 'animate-sheet-in inset-x-0 bottom-0 max-h-[88dvh] rounded-t-3xl sm:animate-drawer-in sm:inset-x-auto sm:end-4 sm:top-[76px] sm:bottom-4 sm:max-h-none sm:w-[396px] sm:rounded-2xl'
        }`}
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-4 pt-3 pb-3.5 sm:pt-3.5">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900">{t.report.title}</h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500">
              {t.report.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.report.closeAria}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {!user ? (
            <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/75 p-4 text-center">
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-xs">
                <LogIn className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-xs font-bold text-slate-900">
                {t.auth.signInToSubmitTitle}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                {t.auth.signInToSubmitDesc}
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="mt-3.5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{authBusy ? t.auth.signingIn : t.auth.signInBtn}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {/* Editing Pending Report Banner */}
              {editingReport && (
                <div className="flex items-start justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs text-amber-950">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-bold">
                      <Pencil className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                      <span>{editingReport.districtName}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-900">
                      {t.report.editingBanner}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="shrink-0 cursor-pointer rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    {t.report.cancelEditBtn}
                  </button>
                </div>
              )}

              {/* Target Region summary */}
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 text-xs">
                <span className="font-medium text-slate-500">{t.report.regionLabel}</span>
                <span className="font-bold text-emerald-900">
                  {lang === 'ar' ? regionMeta.name_ar : regionMeta.name_en}
                </span>
              </div>

              {/* Coordinate Picker */}
              <div
                className={`rounded-xl border p-3 transition-colors ${
                  pickMode
                    ? 'border-emerald-400 bg-emerald-50/85'
                    : 'border-slate-200/90 bg-slate-50/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      {t.report.coordsLabel}
                    </span>
                    {selectedCoords ? (
                      <span
                        className="font-mono-tabular mt-0.5 block text-xs font-bold text-emerald-800"
                        dir="ltr"
                      >
                        {selectedCoords.lat.toFixed(5)}° N, {selectedCoords.lng.toFixed(5)}° E
                      </span>
                    ) : (
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {t.report.coordsEmpty}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePickMode(!pickMode)}
                    className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[38px] ${
                      pickMode
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'border border-slate-300 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/60'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pickMode ? t.report.cancelPick : t.report.pickButton}</span>
                  </button>
                </div>
                <p className="mt-2 text-[11px] font-medium text-slate-600">
                  {pickMode ? t.report.pickActive : t.report.pickHint}
                </p>
              </div>

              {/* District / Site Name */}
              <div>
                <label
                  htmlFor="report-district"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  {t.report.districtLabel}
                </label>
                <input
                  id="report-district"
                  type="text"
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder={t.report.districtPlaceholder}
                  maxLength={REPORT_LIMITS.districtNameMax}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[40px]"
                />
              </div>

              {/* Site Type */}
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-800">
                  {t.report.siteTypeLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {SITE_TYPES.map((type) => {
                    const active = siteType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSiteType(type)}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[38px] ${
                          active
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                        }`}
                      >
                        {t.report.siteTypes[type]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Water Nearby Toggle */}
              <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 transition-colors hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={waterNearby}
                  onChange={(e) => setWaterNearby(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-700"
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <Droplets className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                    {t.report.waterNearbyLabel}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-600">
                    {t.report.waterNearbyHint}
                  </span>
                </div>
              </label>

              {/* Description */}
              <div>
                <label
                  htmlFor="report-description"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  {t.report.descriptionLabel}
                </label>
                <textarea
                  id="report-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.report.descriptionPlaceholder}
                  rows={3}
                  maxLength={REPORT_LIMITS.descriptionMax}
                  className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              {/* Inline Validation / Success Feedback */}
              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-800"
                >
                  {errorMsg}
                </p>
              )}
              {successMsg && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-900"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>{successMsg}</span>
                </p>
              )}

              {/* Submit / Save Changes Button */}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {editingReport ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? t.report.submittingBtn
                    : editingReport
                      ? t.report.saveChangesBtn
                      : t.report.submitBtn}
                </span>
              </button>

              <p className="text-center text-[11px] text-slate-500">
                {t.report.storageNoteFirestore}
              </p>
            </form>
          )}

          {/* Community Suggestions List */}
          <div className="mt-5 border-t border-slate-200/65 pt-4">
            <div className="mb-3 flex items-baseline justify-between px-0.5">
              <h3 className="text-[13px] font-bold tracking-[-0.01em] text-slate-900">
                {t.report.recentTitle}
              </h3>
              <span className="font-mono-tabular text-[11px] font-semibold text-slate-500">
                {reports.length}
              </span>
            </div>

            {reports.length === 0 ? (
              <p className="glass-kpi rounded-2xl px-4 py-5 text-center text-xs text-slate-500">
                {t.report.emptyReports}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {reports.slice(0, 15).map((report) => {
                  const isOwner = Boolean(user && report.ownerId === user.uid);
                  const canEdit = isOwner && report.status === 'pending';
                  const canDelete = isAdmin || (isOwner && report.status === 'pending');
                  const isBusy = busyReportId === report.id;
                  const reportRegion = REGION_MAP[report.region];

                  return (
                    <li
                      key={report.id}
                      className="glass-list-item rounded-2xl p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold leading-snug tracking-[-0.01em] text-slate-900">
                            {report.districtName}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                            {reportRegion
                              ? `${lang === 'ar' ? reportRegion.name_ar : reportRegion.name_en}`
                              : ''}
                            {reportRegion && (
                              <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                            )}
                            <span>{t.report.siteTypes[report.siteType]}</span>
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                            <span className={`font-semibold ${STATUS_TEXT_CLASSES[report.status]}`}>
                              {t.report.statusLabels[report.status]}
                            </span>
                          </p>
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {report.description}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/55 pt-2 text-[11px] text-slate-500">
                        <span className="font-mono-tabular flex items-center gap-1 font-medium text-slate-600" dir="ltr">
                          <MapPin
                            className="h-3 w-3 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          {report.lat.toFixed(4)}° N, {report.lng.toFixed(4)}° E
                        </span>
                        {report.authorName && (
                          <span className="truncate font-medium text-slate-600">{report.authorName}</span>
                        )}
                      </div>

                      {/* Owner Edit / Delete & Admin Moderation Controls */}
                      {(isAdmin || canEdit || canDelete) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {canEdit && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStartEdit(report)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-sky-200/90 bg-sky-50/85 px-2.5 py-1 text-[11px] font-semibold text-sky-900 transition-all duration-150 hover:-translate-y-0.5 hover:bg-sky-100 disabled:opacity-50"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.report.editBtn}</span>
                            </button>
                          )}
                          {isAdmin && report.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleModerate(report.id, 'approved')}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-emerald-200/90 bg-emerald-50/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 transition-all duration-150 hover:-translate-y-0.5 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.report.approveBtn}</span>
                            </button>
                          )}
                          {isAdmin && report.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleModerate(report.id, 'rejected')}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-amber-200/90 bg-amber-50/85 px-2.5 py-1 text-[11px] font-semibold text-amber-900 transition-all duration-150 hover:-translate-y-0.5 hover:bg-amber-100 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.report.rejectBtn}</span>
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDelete(report.id)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-rose-200/90 bg-rose-50/85 px-2.5 py-1 text-[11px] font-semibold text-rose-800 transition-all duration-150 hover:-translate-y-0.5 hover:bg-rose-100 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.report.deleteBtn}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
