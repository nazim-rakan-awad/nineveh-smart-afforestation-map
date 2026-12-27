import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type L from 'leaflet';
import { ChevronDown, ChevronUp, Crosshair, Layers } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  Rectangle,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { TRANSLATIONS } from '../lib/i18n';
import {
  getLayerColor,
  HAZARD_LAYERS,
  INTERVENTION_LABELS,
  PRIMARY_HAZARD_LABELS,
  REGION_MAP,
  REGIONS,
} from '../lib/multihazard';
import { getPriorityColor, PRIORITY_COLORS, WATER_TEXT_CLASSES } from '../lib/scoring';
import type {
  BasemapId,
  CitizenReport,
  HazardLayer,
  Language,
  PriorityLevel,
  RegionKey,
  Zone,
} from '../types';

interface MapViewProps {
  zones: Zone[];
  lang: Language;
  region: RegionKey;
  onChangeRegion: (region: RegionKey) => void;
  hazardLayer: HazardLayer;
  onChangeHazardLayer: (layer: HazardLayer) => void;
  focusMode: 'top15' | 'all';
  onChangeFocusMode: (mode: 'top15' | 'all') => void;
  hasMockData: boolean;
  selectedZone: Zone | null;
  selectionTick: number;
  onSelectZone: (zone: Zone) => void;
  reports: CitizenReport[];
  pickMode: boolean;
  draftCoords: { lat: number; lng: number } | null;
  onPickLocation: (coords: { lat: number; lng: number }) => void;
}

const MOSUL_CENTER: [number, number] = [36.3489, 43.1577];
const DEFAULT_ZOOM = 12;

interface BasemapConfig {
  id: BasemapId;
  url: string;
  attribution: string;
  maxZoom: number;
  className?: string;
}

const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const BASEMAPS: Record<BasemapId, BasemapConfig> = {
  light: {
    id: 'light',
    url: OSM_URL,
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
  },
  dark: {
    id: 'dark',
    url: OSM_URL,
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
    className: 'map-tiles-dark',
  },
  satellite: {
    id: 'satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
    maxZoom: 18,
  },
};

const PRIORITY_ORDER: PriorityLevel[] = ['critical', 'medium', 'low'];

interface MapFlyControllerProps {
  lang: Language;
  selectedZone: Zone | null;
  selectionTick: number;
  layerRefs: React.RefObject<Record<string, L.Layer | null>>;
}

function MapFlyController({
  lang,
  selectedZone,
  selectionTick,
  layerRefs,
}: MapFlyControllerProps) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [map, lang]);

  useEffect(() => {
    if (!selectedZone || selectionTick === 0) return;

    const targetLatLng: [number, number] = [selectedZone.lat, selectedZone.lng];
    const targetZoom = 14;

    const openTargetPopup = () => {
      const layer = layerRefs.current[selectedZone.id] as (L.Layer & { openPopup?: () => void }) | null;
      if (layer && typeof layer.openPopup === 'function') {
        layer.openPopup();
      }
    };

    const currentCenter = map.getCenter();
    const distance = currentCenter.distanceTo(targetLatLng);

    if (distance < 25 && map.getZoom() >= targetZoom) {
      openTargetPopup();
      return;
    }

    let handled = false;
    const onMoveEnd = () => {
      if (handled) return;
      handled = true;
      openTargetPopup();
    };

    map.once('moveend', onMoveEnd);
    map.flyTo(targetLatLng, targetZoom, { duration: 0.85 });

    const timer = window.setTimeout(() => {
      if (!handled) {
        handled = true;
        openTargetPopup();
      }
    }, 1000);

    return () => {
      map.off('moveend', onMoveEnd);
      window.clearTimeout(timer);
    };
  }, [map, selectedZone, selectionTick, layerRefs]);

  return null;
}

interface MapClickPickerProps {
  pickMode: boolean;
  onPickLocation: (coords: { lat: number; lng: number }) => void;
}

function MapClickPicker({ pickMode, onPickLocation }: MapClickPickerProps) {
  useMapEvents({
    click(e) {
      if (!pickMode) return;
      onPickLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function ZonePopupContent({
  zone,
  lang,
}: {
  zone: Zone;
  lang: Language;
}) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const color = getPriorityColor(zone.priority_level);
  const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
  const species =
    lang === 'ar' ? zone.recommended_species_ar : zone.recommended_species_en;
  const notes = lang === 'ar' ? zone.notes_ar : zone.notes_en;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="text-start text-slate-900">
      {/* Header section */}
      <div className="border-b border-slate-200/80 px-4 pt-3.5 pb-3">
        <div className="pe-6">
          <h2 className="text-sm font-bold leading-snug text-slate-900">
            {zoneName}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{t.sides[zone.side]}</p>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-2.5">
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              {t.popup.priorityScore}
            </span>
            <span
              className="font-mono-tabular inline-block text-xl font-bold text-slate-900"
              dir="ltr"
            >
              {zone.priority_score}
              <span className="text-xs font-normal text-slate-400"> / 100</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <span style={{ color }}>{t.priorityLevels[zone.priority_level]}</span>
          </div>
        </div>
      </div>

      {/* Scientific Metrics Grid */}
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-b border-slate-200/80 bg-slate-50/70 rtl:divide-x-reverse">
        <div className="px-3.5 py-2">
          <span className="block text-[11px] text-slate-500">{t.popup.ndvi}</span>
          <span
            className="font-mono-tabular inline-block text-sm font-semibold text-slate-900"
            dir="ltr"
          >
            {zone.ndvi.toFixed(3)}
          </span>
        </div>
        <div className="px-3.5 py-2">
          <span className="block text-[11px] text-slate-500">{t.popup.lst}</span>
          <span
            className="font-mono-tabular inline-block text-sm font-semibold text-slate-900"
            dir="ltr"
          >
            {zone.lst_c.toFixed(1)} °C
          </span>
        </div>
        <div className="px-3.5 py-2">
          <span className="block text-[11px] text-slate-500">
            {zone.is_mock ? t.popup.popProximity : t.popup.urbanExposure}
          </span>
          <span
            className="font-mono-tabular inline-block text-sm font-semibold text-slate-900"
            dir="ltr"
          >
            {Math.round((zone.built_frac ?? zone.population_proximity) * 100)}%
          </span>
        </div>
        <div className="px-3.5 py-2">
          <span className="block text-[11px] text-slate-500">
            {t.popup.waterAccess}
          </span>
          <span
            className={`text-xs font-semibold ${WATER_TEXT_CLASSES[zone.water_access]}`}
          >
            {t.waterLevels[zone.water_access]}
          </span>
        </div>
      </div>

      {/* Recommended Species & Notes */}
      <div className="space-y-2.5 px-4 py-3">
        {(zone.primary_hazard || zone.intervention) && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-2 text-[11px]">
            {zone.primary_hazard && (
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-emerald-900">
                  {lang === 'ar' ? 'المشكلة الأولى' : 'Primary Hazard'}
                </span>
                <span className="font-bold text-emerald-950">
                  {PRIMARY_HAZARD_LABELS[zone.primary_hazard][lang]}
                </span>
              </div>
            )}
            {zone.intervention && (
              <div className="mt-1 flex items-center justify-between gap-2 border-t border-emerald-200/70 pt-1">
                <span className="font-medium text-emerald-900">
                  {lang === 'ar' ? 'التدخل المقترح' : 'Action'}
                </span>
                <span className="font-bold text-emerald-950">
                  {INTERVENTION_LABELS[zone.intervention][lang]}
                </span>
              </div>
            )}
          </div>
        )}

        {(zone.no2_umol_m2 !== undefined || zone.aer_ai !== undefined || zone.pop_sum !== undefined) && (
          <div className="grid grid-cols-3 gap-1.5 text-center" dir="ltr">
            <div className="rounded-md bg-purple-50 px-1.5 py-1">
              <div className="text-[9px] font-semibold text-purple-700">NO₂</div>
              <div className="font-mono-tabular text-[11px] font-bold text-purple-950">
                {zone.no2_umol_m2?.toFixed(0) ?? '—'}
              </div>
            </div>
            <div className="rounded-md bg-amber-50 px-1.5 py-1">
              <div className="text-[9px] font-semibold text-amber-700">AER_AI</div>
              <div className="font-mono-tabular text-[11px] font-bold text-amber-950">
                {zone.aer_ai?.toFixed(2) ?? '—'}
              </div>
            </div>
            <div className="rounded-md bg-sky-50 px-1.5 py-1">
              <div className="text-[9px] font-semibold text-sky-700">Pop</div>
              <div className="font-mono-tabular text-[11px] font-bold text-sky-950">
                {zone.pop_sum !== undefined ? zone.pop_sum.toLocaleString() : '—'}
              </div>
            </div>
          </div>
        )}

        <div>
          <span className="block text-[11px] font-medium text-slate-500">
            {t.popup.recommendedSpecies}
          </span>
          <p className="mt-1 text-xs font-medium text-slate-800">
            {species.join(' · ')}
          </p>
        </div>

        <div>
          <span className="block text-[11px] font-medium text-slate-500">
            {t.popup.notes}
          </span>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{notes}</p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400">
          <span>{t.popup.coordinates}</span>
          <span className="font-mono-tabular" dir="ltr">
            {zone.lat.toFixed(4)}° N, {zone.lng.toFixed(4)}° E
          </span>
        </div>
      </div>
    </div>
  );
}

function MapRegionFlyController({ region }: { region: RegionKey }) {
  const map = useMap();

  useEffect(() => {
    const meta = REGION_MAP[region];
    map.flyTo(meta.center, meta.zoom, { duration: 0.6 });
  }, [map, region]);

  return null;
}

export function MapView({
  zones,
  lang,
  region,
  onChangeRegion,
  hazardLayer,
  onChangeHazardLayer,
  focusMode,
  onChangeFocusMode,
  hasMockData,
  selectedZone,
  selectionTick,
  onSelectZone,
  reports,
  pickMode,
  draftCoords,
  onPickLocation,
}: MapViewProps) {
  const [basemap, setBasemap] = useState<BasemapId>('light');
  const [legendExpanded, setLegendExpanded] = useState<boolean>(true);
  const layerRefs = useRef<Record<string, L.Layer | null>>({});
  const t = TRANSLATIONS[lang];
  const currentBasemap = BASEMAPS[basemap];
  const isRtl = lang === 'ar';

  const displayedZones =
    focusMode === 'top15'
      ? [...zones].sort((a, b) => b.priority_score - a.priority_score).slice(0, 15)
      : zones;

  return (
    <div
      className={`relative h-full w-full flex-1 overflow-hidden ${
        basemap === 'dark'
          ? 'map-mode-dark'
          : basemap === 'satellite'
            ? 'map-mode-satellite'
            : ''
      } ${pickMode ? 'cursor-crosshair' : ''}`}
    >
      {/* Floating National Region + Multi-Hazard Layer Switcher */}
      <div className="pointer-events-auto absolute top-3 left-1/2 z-[1000] flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/70 bg-white/85 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-1 border-e border-slate-200 pe-2">
          {REGIONS.map((r) => {
            const active = r.key === region;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => onChangeRegion(r.key)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {lang === 'ar' ? r.name_ar : r.name_en}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1 border-e border-slate-200 pe-2">
          {HAZARD_LAYERS.map((hl) => {
            const active = hl.id === hazardLayer;
            return (
              <button
                key={hl.id}
                type="button"
                onClick={() => onChangeHazardLayer(hl.id)}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lang === 'ar' ? hl.label_ar : hl.label_en}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onChangeFocusMode(focusMode === 'top15' ? 'all' : 'top15')}
          className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
            focusMode === 'top15'
              ? 'bg-rose-600 text-white shadow-sm hover:bg-rose-700'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {focusMode === 'top15'
            ? lang === 'ar'
              ? 'أهم 15 موقعاً'
              : 'Top 15 Sites'
            : lang === 'ar'
              ? `الشبكة (${zones.length})`
              : `Full Grid (${zones.length})`}
        </button>
      </div>

      <MapContainer
        center={REGION_MAP[region].center}
        zoom={REGION_MAP[region].zoom}
        zoomControl={false}
        className={`h-full w-full ${pickMode ? '!cursor-crosshair' : ''}`}
      >
        <TileLayer
          key={currentBasemap.id}
          url={currentBasemap.url}
          attribution={currentBasemap.attribution}
          maxZoom={currentBasemap.maxZoom}
          className={currentBasemap.className}
        />

        <ZoomControl key={lang} position={isRtl ? 'topleft' : 'topright'} />

        <MapFlyController
          lang={lang}
          selectedZone={selectedZone}
          selectionTick={selectionTick}
          layerRefs={layerRefs}
        />

        <MapRegionFlyController region={region} />

        <MapClickPicker pickMode={pickMode} onPickLocation={onPickLocation} />

        {/* Real Satellite Grid Cells (<Rectangle>) or legacy <CircleMarker> */}
        {displayedZones.map((zone) => {
          const color = getLayerColor(zone, hazardLayer);
          const isSelected = selectedZone?.id === zone.id;

          if (zone.bounds) {
            return (
              <Rectangle
                key={zone.id}
                ref={(el) => {
                  layerRefs.current[zone.id] = el;
                }}
                bounds={zone.bounds}
                eventHandlers={{
                  click: (e) => {
                    if (pickMode) {
                      onPickLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
                      return;
                    }
                    onSelectZone(zone);
                  },
                }}
                pathOptions={{
                  color: isSelected ? '#0f172a' : color,
                  weight: isSelected ? 2.5 : 0.6,
                  opacity: isSelected ? 1 : 0.7,
                  fillColor: color,
                  fillOpacity: isSelected ? 0.62 : 0.38,
                }}
              >
                {!pickMode && (
                  <Popup>
                    <ZonePopupContent zone={zone} lang={lang} />
                  </Popup>
                )}
              </Rectangle>
            );
          }

          const baseRadius =
            zone.priority_level === 'critical'
              ? 10
              : zone.priority_level === 'medium'
                ? 8.5
                : 7.5;
          const radius = isSelected ? baseRadius + 2.5 : baseRadius;

          return (
            <CircleMarker
              key={zone.id}
              ref={(el) => {
                layerRefs.current[zone.id] = el;
              }}
              center={[zone.lat, zone.lng]}
              radius={radius}
              eventHandlers={{
                click: (e) => {
                  if (pickMode) {
                    onPickLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
                    return;
                  }
                  onSelectZone(zone);
                },
              }}
              pathOptions={{
                color: isSelected ? '#0f172a' : '#ffffff',
                weight: isSelected ? 3 : 2,
                opacity: 0.95,
                fillColor: color,
                fillOpacity: 0.9,
              }}
            >
              {!pickMode && (
                <Popup>
                  <ZonePopupContent zone={zone} lang={lang} />
                </Popup>
              )}
            </CircleMarker>
          );
        })}

        {/* Saved Community Report Pins */}
        {reports.map((report) => (
          <CircleMarker
            key={report.id}
            center={[report.lat, report.lng]}
            radius={7.5}
            pathOptions={{
              color: '#0f172a',
              weight: 2,
              fillColor: '#0284c7',
              fillOpacity: 0.95,
            }}
          >
            <Popup>
              <div dir={isRtl ? 'rtl' : 'ltr'} className="min-w-[210px] space-y-2 p-3 text-start text-slate-900">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                      {t.popup.reportBadge}
                    </span>
                    <h3 className="mt-1 text-xs font-bold text-slate-900">
                      {report.district_name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    {t.report.statusLabels[report.status]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">{report.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span>{t.report.siteTypes[report.site_type]}</span>
                  <span aria-hidden="true">·</span>
                  <span className={report.water_nearby ? 'text-sky-700' : 'text-rose-700'}>
                    {report.water_nearby ? t.popup.reportWaterYes : t.popup.reportWaterNo}
                  </span>
                </div>
                <p className="font-mono-tabular border-t border-slate-100 pt-1.5 text-[10px] text-slate-400" dir="ltr">
                  {report.lat.toFixed(5)}° N, {report.lng.toFixed(5)}° E
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Draft coordinate pin during Phase 3 reporting */}
        {draftCoords && (
          <CircleMarker
            center={[draftCoords.lat, draftCoords.lng]}
            radius={9}
            pathOptions={{
              color: '#065f46',
              weight: 2.5,
              dashArray: '4 3',
              fillColor: '#10b981',
              fillOpacity: 0.75,
            }}
          />
        )}
      </MapContainer>

      {/* Pick Mode Floating Banner */}
      {pickMode && (
        <div className="pointer-events-none absolute top-16 left-1/2 z-20 -translate-x-1/2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
            <Crosshair className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            <span>{t.report.pickActive}</span>
          </div>
        </div>
      )}

      {/* Basemap Switcher Overlay */}
      <div
        className="pointer-events-auto absolute top-4 start-4 z-10 flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 p-1 shadow-sm backdrop-blur-md"
        role="group"
        aria-label={t.basemapLabel}
      >
        <span className="hidden items-center gap-1.5 px-2 text-xs font-medium text-slate-500 sm:inline-flex">
          <Layers className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span className="whitespace-nowrap">{t.basemapLabel}</span>
        </span>
        {(['light', 'dark', 'satellite'] as BasemapId[]).map((id) => {
          const isActive = basemap === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setBasemap(id)}
              aria-pressed={isActive}
              className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.basemaps[id]}
            </button>
          );
        })}
      </div>

      {/* Priority Legend Overlay */}
      <aside
        aria-label={t.legendTitle}
        className="pointer-events-auto absolute bottom-5 start-4 z-10 w-[236px] rounded-xl border border-slate-200/90 bg-white/92 shadow-sm backdrop-blur-md sm:w-[260px]"
      >
        <button
          type="button"
          onClick={() => setLegendExpanded((prev) => !prev)}
          aria-expanded={legendExpanded}
          className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">{t.legendTitle}</p>
            <p className="truncate text-[11px] text-slate-500">{t.legendSubtitle}</p>
          </div>
          {legendExpanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {legendExpanded && (
          <div className="space-y-2 border-t border-slate-200/70 px-3.5 py-2.5">
            {PRIORITY_ORDER.map((level) => (
              <div key={level} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: PRIORITY_COLORS[level] }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700">
                    {t.priorityLevels[level]}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-500" dir="ltr">
                  {t.priorityRanges[level]}
                </span>
              </div>
            ))}

            {hasMockData ? (
              <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 md:hidden">
                {t.mockBadge}
              </p>
            ) : (
              <p className="border-t border-slate-100 pt-2 text-[11px] text-emerald-700 lg:hidden">
                {t.satelliteBadge}
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
