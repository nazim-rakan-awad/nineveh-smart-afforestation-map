import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Droplets,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import { isSupabaseConfigured, submitCitizenReport } from '../lib/reports';
import type { CitizenReport, Language, ReportSiteType } from '../types';

interface ReportFormProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  pickMode: boolean;
  onTogglePickMode: (active: boolean) => void;
  selectedCoords: { lat: number; lng: number } | null;
  reports: CitizenReport[];
  onReportCreated: (report: CitizenReport) => void;
}

const SITE_TYPES: ReportSiteType[] = ['street', 'school', 'empty_lot', 'park'];

export function ReportForm({
  lang,
  isOpen,
  onClose,
  pickMode,
  onTogglePickMode,
  selectedCoords,
  reports,
  onReportCreated,
}: ReportFormProps) {
  const [districtName, setDistrictName] = useState('');
  const [siteType, setSiteType] = useState<ReportSiteType>('school');
  const [waterNearby, setWaterNearby] = useState(true);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const supabaseReady = isSupabaseConfigured();

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedCoords) {
      setErrorMsg(t.report.validationCoords);
      return;
    }
    if (districtName.trim().length < 2) {
      setErrorMsg(t.report.validationDistrict);
      return;
    }
    if (description.trim().length < 5) {
      setErrorMsg(t.report.validationDescription);
      return;
    }

    setSubmitting(true);
    try {
      const { report, syncedToSupabase } = await submitCitizenReport({
        district_name: districtName,
        site_type: siteType,
        water_nearby: waterNearby,
        description,
        lat: selectedCoords.lat,
        lng: selectedCoords.lng,
      });
      onReportCreated(report);
      setDistrictName('');
      setDescription('');
      setSuccessMsg(syncedToSupabase ? t.report.successSupabase : t.report.successLocal);
      onTogglePickMode(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside
      aria-label={t.report.title}
      className="pointer-events-auto fixed inset-x-3 bottom-3 top-[68px] z-[1000] flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:end-4 sm:top-[72px] sm:bottom-4 sm:w-[370px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900">{t.report.title}</h2>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
            {t.report.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.report.closeAria}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5">
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          {/* Coordinate Picker */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-slate-500">
                  {t.report.coordsLabel}
                </span>
                {selectedCoords ? (
                  <span
                    className="font-mono-tabular mt-0.5 block text-xs font-bold text-emerald-700"
                    dir="ltr"
                  >
                    {selectedCoords.lat.toFixed(5)}° N, {selectedCoords.lng.toFixed(5)}° E
                  </span>
                ) : (
                  <span className="mt-0.5 block text-xs text-slate-400">
                    {t.report.coordsEmpty}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onTogglePickMode(!pickMode)}
                className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  pickMode
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.report.pickButton}</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              {pickMode ? t.report.pickActive : t.report.pickHint}
            </p>
          </div>

          {/* District / Site Name */}
          <div>
            <label
              htmlFor="report-district"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              {t.report.districtLabel}
            </label>
            <input
              id="report-district"
              type="text"
              value={districtName}
              onChange={(e) => setDistrictName(e.target.value)}
              placeholder={t.report.districtPlaceholder}
              maxLength={120}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          {/* Site Type */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.report.siteTypeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {SITE_TYPES.map((type) => {
                const active = siteType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSiteType(type)}
                    className={`min-h-[34px] cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {t.report.siteTypes[type]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Water Nearby Toggle */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3">
            <input
              type="checkbox"
              checked={waterNearby}
              onChange={(e) => setWaterNearby(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-700"
            />
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Droplets className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                {t.report.waterNearbyLabel}
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                {t.report.waterNearbyHint}
              </span>
            </div>
          </label>

          {/* Description */}
          <div>
            <label
              htmlFor="report-description"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              {t.report.descriptionLabel}
            </label>
            <textarea
              id="report-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.report.descriptionPlaceholder}
              rows={3}
              maxLength={600}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          {/* Validation / Feedback */}
          {errorMsg && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{submitting ? t.report.submittingBtn : t.report.submitBtn}</span>
          </button>

          <p className="text-center text-[11px] text-slate-400">
            {supabaseReady ? t.report.storageNoteSupabase : t.report.storageNoteLocal}
          </p>
        </form>

        {/* Recent Saved Suggestions */}
        <div className="mt-4 border-t border-slate-200/80 pt-3.5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">{t.report.recentTitle}</h3>
            <span className="font-mono-tabular rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {reports.length}
            </span>
          </div>

          {reports.length === 0 ? (
            <p className="py-2 text-xs text-slate-400">{t.report.emptyReports}</p>
          ) : (
            <ul className="space-y-2">
              {reports.slice(0, 6).map((report) => (
                <li
                  key={report.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {report.district_name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {t.report.siteTypes[report.site_type]}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      {t.report.statusLabels[report.status]}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                    {report.description}
                  </p>
                  <p
                    className="font-mono-tabular mt-1.5 flex items-center gap-1 text-[10px] text-slate-400"
                    dir="ltr"
                  >
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {report.lat.toFixed(4)}° N, {report.lng.toFixed(4)}° E
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
