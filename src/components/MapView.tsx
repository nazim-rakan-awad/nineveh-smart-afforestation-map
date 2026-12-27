import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type L from 'leaflet';
import {
  Calculator,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Droplets,
  Flame,
  Layers,
  MapPin,
  ShieldAlert,
  Sprout,
  Wind,
  X,
} from 'lucide-react';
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
  HAZARD_LAYER_MAP,
  HAZARD_LAYERS,
  INTERVENTION_LABELS,
  PRIMARY_HAZARD_LABELS,
  REGION_MAP,
  REGIONS,
} from '../lib/multihazard';
import { getPriorityColor, WATER_TEXT_CLASSES } from '../lib/scoring';
import type {
  BasemapId,
  CitizenReport,
  HazardLayer,
  Language,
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
  onSimulateImpact: (zone: Zone) => void;
  reports: CitizenReport[];
  reportFocusTarget?: { id: string; lat: number; lng: number; tick: number } | null;
  pickMode: boolean;
  onCancelPickMode: () => void;
  draftCoords: { lat: number; lng: number } | null;
  onPickLocation: (coords: { lat: number; lng: number }) => void;
}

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

function safeFlyTo(
  map: L.Map,
  center: [number, number],
  zoom: number,
  duration: number
): void {
  const [lat, lng] = center;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(zoom)) {
    return;
  }

  let size = map.getSize();
  if (size.x <= 0 || size.y <= 0) {
    map.invalidateSize({ animate: false });
    size = map.getSize();
  }

  if (size.x <= 0 || size.y <= 0) {
    map.setView([lat, lng], zoom, { animate: false });
    return;
  }

  const currentCenter = map.getCenter();
  const currentZoom = map.getZoom();
  const latDiff = Math.abs(currentCenter.lat - lat);
  const lngDiff = Math.abs(currentCenter.lng - lng);
  const zoomDiff = Math.abs(currentZoom - zoom);

  if (
    !Number.isFinite(currentCenter.lat) ||
    !Number.isFinite(currentCenter.lng) ||
    !Number.isFinite(currentZoom)
  ) {
    map.setView([lat, lng], zoom, { animate: false });
    return;
  }

  // Already at target — avoid Leaflet flyTo division-by-zero edge cases
  if (latDiff < 1e-5 && lngDiff < 1e-5 && zoomDiff < 0.05) {
    return;
  }

  try {
    map.stop();
    map.flyTo([lat, lng], zoom, { duration });
  } catch {
    map.setView([lat, lng], zoom, { animate: false });
  }
}

function MapFlyController({
  lang,
  selectedZone,
  selectionTick,
  layerRefs,
}: {
  lang: Language;
  selectedZone: Zone | null;
  selectionTick: number;
  layerRefs: React.RefObject<Record<string, L.Layer | null>>;
}) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [map, lang]);

  useEffect(() => {
    if (!selectedZone || selectionTick === 0) return;

    const targetLatLng: [number, number] = [selectedZone.lat, selectedZone.lng];
    const targetZoom = selectedZone.region === 'nineveh' ? 10 : 14;

    const openTargetPopup = () => {
      const layer = layerRefs.current[selectedZone.id] as
        | (L.Layer & { openPopup?: () => void })
        | null;
      if (layer && typeof layer.openPopup === 'function') {
        layer.openPopup();
      }
    };

    const currentCenter = map.getCenter();
    const distance =
      Number.isFinite(currentCenter.lat) && Number.isFinite(currentCenter.lng)
        ? currentCenter.distanceTo(targetLatLng)
        : Infinity;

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
    safeFlyTo(map, targetLatLng, targetZoom, 0.75);

    const timer = window.setTimeout(() => {
      if (!handled) {
        handled = true;
        openTargetPopup();
      }
    }, 950);

    return () => {
      map.off('moveend', onMoveEnd);
      window.clearTimeout(timer);
    };
  }, [map, selectedZone, selectionTick, layerRefs]);

  return null;
}

function MapRegionFlyController({ region }: { region: RegionKey }) {
  const map = useMap();
  const prevRegionRef = useRef<RegionKey>(region);

  useEffect(() => {
    if (prevRegionRef.current === region) {
      return;
    }
    prevRegionRef.current = region;
    const meta = REGION_MAP[region];
    safeFlyTo(map, meta.center, meta.zoom, 0.65);
  }, [map, region]);

  useEffect(() => {
    return () => {
      try {
        map.stop();
      } catch {
        // Ignore if map was already torn down
      }
    };
  }, [map]);

  return null;
}

function MapReportFlyController({
  target,
  reportLayerRefs,
}: {
  target?: { id: string; lat: number; lng: number; tick: number } | null;
  reportLayerRefs: React.RefObject<Record<string, L.Layer | null>>;
}) {
  const map = useMap();

  useEffect(() => {
    if (!target || target.tick === 0) return;

    const openPopup = () => {
      const layer = reportLayerRefs.current[target.id] as
        | (L.Layer & { openPopup?: () => void })
        | null;
      if (layer && typeof layer.openPopup === 'function') {
        layer.openPopup();
      }
    };

    const coords: [number, number] = [target.lat, target.lng];
    const currentCenter = map.getCenter();
    const distance =
      Number.isFinite(currentCenter.lat) && Number.isFinite(currentCenter.lng)
        ? currentCenter.distanceTo(coords)
        : Infinity;

    if (distance < 30 && map.getZoom() >= 14) {
      openPopup();
      return;
    }

    let handled = false;
    const onMoveEnd = () => {
      if (handled) return;
      handled = true;
      openPopup();
    };

    map.once('moveend', onMoveEnd);
    safeFlyTo(map, coords, 15, 0.7);

    const timer = window.setTimeout(() => {
      if (!handled) {
        handled = true;
        openPopup();
      }
    }, 950);

    return () => {
      map.off('moveend', onMoveEnd);
      window.clearTimeout(timer);
    };
  }, [map, target, reportLayerRefs]);

  return null;
}

function MapClickPicker({
  pickMode,
  onPickLocation,
}: {
  pickMode: boolean;
  onPickLocation: (coords: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      if (!pickMode) return;
      onPickLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function getLayerIcon(layer: HazardLayer) {
  switch (layer) {
    case 'heat':
      return <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'dust':
      return <Wind className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'air':
      return <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'water':
      return <Droplets className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

function ZonePopupContent({
  zone,
  lang,
  onSimulateImpact,
}: {
  zone: Zone;
  lang: Language;
  onSimulateImpact: (zone: Zone) => void;
}) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';
  const color = getPriorityColor(zone.priority_level);
  const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
  const species =
    lang === 'ar' ? zone.recommended_species_ar : zone.recommended_species_en;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="text-start text-slate-900">
      {/* Executive Score Header */}
      <div className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50 to-white px-4 pt-3.5 pb-3">
        <div className="pe-7">
          <h2 className="text-sm font-bold leading-snug text-slate-900">{zoneName}</h2>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
            {t.sides[zone.side]}
          </p>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              {t.popup.priorityScore}
            </span>
            <div className="mt-0.5 flex items-baseline gap-1" dir="ltr">
              <span
                className="font-mono-tabular text-3xl font-bold leading-none tracking-tight"
                style={{ color }}
              >
                {zone.priority_score}
              </span>
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                / 100
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-bold" style={{ color }}>
              {t.priorityLevels[zone.priority_level]}
            </span>
            <span
              className={`text-[11px] font-semibold ${WATER_TEXT_CLASSES[zone.water_access]}`}
            >
              {t.popup.waterAccess}: {t.waterLevels[zone.water_access]}
            </span>
          </div>
        </div>

        {/* Calibrated score meter */}
        <div
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80"
          role="meter"
          aria-valuenow={zone.priority_score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.popup.priorityScore}
        >
          <div
            className="h-full rounded-full transition-transform duration-200"
            style={{
              width: `${Math.min(100, Math.max(0, zone.priority_score))}%`,
              backgroundColor: color,
            }}
          />
        </div>
      </div>

      {/* Scientific Metrics Grid (strictly dir="ltr" on numbers & units) */}
      <div className="grid grid-cols-3 divide-x divide-y divide-slate-100 border-b border-slate-200/80 bg-slate-50/70 text-center rtl:divide-x-reverse">
        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500" dir="ltr">
            {t.popup.lst}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-slate-900"
            dir="ltr"
          >
            {zone.lst_c.toFixed(1)} °C
          </span>
        </div>

        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500" dir="ltr">
            {t.popup.ndvi}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-emerald-800"
            dir="ltr"
          >
            {zone.ndvi.toFixed(3)}
          </span>
        </div>

        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500" dir="ltr">
            {t.popup.no2}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-purple-900"
            dir="ltr"
          >
            {zone.no2_umol_m2 !== undefined ? `${zone.no2_umol_m2.toFixed(0)}` : '—'}
            {zone.no2_umol_m2 !== undefined && (
              <span className="text-[9px] font-medium text-slate-500"> μmol/m²</span>
            )}
          </span>
        </div>

        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500" dir="ltr">
            {t.popup.aerAi}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-amber-900"
            dir="ltr"
          >
            {zone.aer_ai !== undefined ? zone.aer_ai.toFixed(2) : '—'}
          </span>
        </div>

        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500">
            {t.popup.popSum}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-sky-900"
            dir="ltr"
          >
            {zone.pop_sum !== undefined ? zone.pop_sum.toLocaleString() : '—'}
          </span>
        </div>

        <div className="px-2 py-2">
          <span className="block text-[10px] font-semibold text-slate-500">
            {zone.is_mock ? t.popup.popProximity : t.popup.urbanExposure}
          </span>
          <span
            className="font-mono-tabular mt-0.5 block text-xs font-bold text-slate-900"
            dir="ltr"
          >
            {Math.round((zone.built_frac ?? zone.population_proximity) * 100)}%
          </span>
        </div>
      </div>

      {/* Decision Summary */}
      <div className="space-y-2.5 px-4 py-3">
        {(zone.primary_hazard || zone.intervention) && (
          <div className="space-y-1.5 rounded-xl border border-emerald-200/90 bg-emerald-50/75 px-3 py-2.5 text-xs">
            {zone.primary_hazard && (
              <div className="flex items-start justify-between gap-2">
                <span className="shrink-0 font-medium text-emerald-900">
                  {t.popup.primaryHazard}
                </span>
                <span className="text-end font-bold text-slate-900">
                  {PRIMARY_HAZARD_LABELS[zone.primary_hazard][lang]}
                </span>
              </div>
            )}
            {zone.intervention && (
              <div className="flex items-start justify-between gap-2 border-t border-emerald-200/70 pt-1.5">
                <span className="shrink-0 font-medium text-emerald-900">
                  {t.popup.intervention}
                </span>
                <span className="text-end font-bold text-teal-900">
                  {INTERVENTION_LABELS[zone.intervention][lang]}
                </span>
              </div>
            )}
          </div>
        )}

        <div>
          <span className="block text-[11px] font-semibold text-slate-600">
            {t.popup.recommendedSpecies}
          </span>
          <p className="mt-1 text-xs leading-relaxed font-medium text-slate-800">
            {species.join(' · ')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSimulateImpact(zone)}
          className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
        >
          <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.popup.simulateImpactBtn}</span>
        </button>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
            <span>{t.popup.coordinates}</span>
          </span>
          <span className="font-mono-tabular font-medium text-slate-600" dir="ltr">
            {zone.lat.toFixed(4)}° N, {zone.lng.toFixed(4)}° E
          </span>
        </div>
      </div>
    </div>
  );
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
  onSimulateImpact,
  reports,
  reportFocusTarget,
  pickMode,
  onCancelPickMode,
  draftCoords,
  onPickLocation,
}: MapViewProps) {
  const [basemap, setBasemap] = useState<BasemapId>('light');
  const [legendExpanded, setLegendExpanded] = useState<boolean>(true);
  const layerRefs = useRef<Record<string, L.Layer | null>>({});
  const reportLayerRefs = useRef<Record<string, L.Layer | null>>({});
  const t = TRANSLATIONS[lang];
  const currentBasemap = BASEMAPS[basemap];
  const activeLayerMeta = HAZARD_LAYER_MAP[hazardLayer];
  const isRtl = lang === 'ar';

  const displayedZones = useMemo(() => {
    if (focusMode === 'all') return zones;
    const top15 = [...zones]
      .sort((a, b) => b.priority_score - a.priority_score)
      .slice(0, 15);
    if (selectedZone && !top15.some((z) => z.id === selectedZone.id)) {
      return [...top15, selectedZone];
    }
    return top15;
  }, [zones, focusMode, selectedZone]);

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
      {/* Unified Map-First Floating Control Bar (Region + Layer + Top 15 Toggle) */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[450] flex flex-col items-center gap-2">
        <div className="glass-panel-strong pointer-events-auto flex max-w-full items-center gap-2 overflow-x-auto rounded-2xl border px-2 py-1.5 shadow-md no-scrollbar">
          {/* Regions Switcher */}
          <div
            className="flex shrink-0 items-center gap-1 border-e border-slate-200/90 pe-2"
            role="group"
            aria-label={t.regionsGroupAria}
          >
            {REGIONS.map((r) => {
              const active = r.key === region;
              return (
                <button
                  key={r.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeRegion(r.key)}
                  className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                  }`}
                >
                  {lang === 'ar' ? r.name_ar : r.name_en}
                </button>
              );
            })}
          </div>

          {/* Multi-Hazard Layer Switcher */}
          <div
            className="flex shrink-0 items-center gap-1 border-e border-slate-200/90 pe-2"
            role="group"
            aria-label={t.layersGroupAria}
          >
            {HAZARD_LAYERS.map((hl) => {
              const active = hl.id === hazardLayer;
              return (
                <button
                  key={hl.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeHazardLayer(hl.id)}
                  className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  {getLayerIcon(hl.id)}
                  <span>{lang === 'ar' ? hl.label_ar : hl.label_en}</span>
                </button>
              );
            })}
          </div>

          {/* Focus Mode Toggle (Top 15 default vs Full Grid) */}
          <button
            type="button"
            aria-pressed={focusMode === 'top15'}
            onClick={() => onChangeFocusMode(focusMode === 'top15' ? 'all' : 'top15')}
            className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] ${
              focusMode === 'top15'
                ? 'bg-rose-700 text-white shadow-xs hover:bg-rose-800'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            {focusMode === 'top15'
              ? t.focusTop15
              : `${t.focusAllPrefix} (${zones.length})`}
          </button>
        </div>

        {/* Pick Mode Banner (clear, non-blocking, with instant Cancel) */}
        {pickMode && (
          <div className="pointer-events-auto animate-toast-in inline-flex items-center gap-2 rounded-xl border border-emerald-600/40 bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
            <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.report.pickActive}</span>
            <button
              type="button"
              onClick={onCancelPickMode}
              className="ms-1 inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.report.cancelPick}</span>
            </button>
          </div>
        )}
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

        <MapReportFlyController
          target={reportFocusTarget}
          reportLayerRefs={reportLayerRefs}
        />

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
                  weight: isSelected ? 2.5 : focusMode === 'top15' ? 1.5 : 0.65,
                  opacity: isSelected ? 1 : focusMode === 'top15' ? 0.92 : 0.72,
                  fillColor: color,
                  fillOpacity: isSelected ? 0.66 : focusMode === 'top15' ? 0.52 : 0.42,
                }}
              >
                {!pickMode && (
                  <Popup>
                    <ZonePopupContent
                      zone={zone}
                      lang={lang}
                      onSimulateImpact={onSimulateImpact}
                    />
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
                  <ZonePopupContent
                    zone={zone}
                    lang={lang}
                    onSimulateImpact={onSimulateImpact}
                  />
                </Popup>
              )}
            </CircleMarker>
          );
        })}

        {/* Saved Community Report Pins (Firestore camelCase schema + status colors) */}
        {reports.map((report) => {
          const pinFill =
            report.status === 'approved'
              ? '#0f766e'
              : report.status === 'rejected'
                ? '#be123c'
                : '#d97706';
          return (
            <CircleMarker
              key={report.id}
              ref={(el) => {
                reportLayerRefs.current[report.id] = el;
              }}
              center={[report.lat, report.lng]}
              radius={8}
              pathOptions={{
                color: '#0f172a',
                weight: 2,
                fillColor: pinFill,
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="min-w-[230px] space-y-2 p-3.5 text-start text-slate-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-teal-800">
                        {t.popup.reportBadge} · {t.report.statusLabels[report.status]}
                      </p>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                        {report.districtName}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {report.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <span>{t.report.siteTypes[report.siteType]}</span>
                    <span aria-hidden="true">·</span>
                    <span className={report.waterNearby ? 'text-sky-700' : 'text-rose-700'}>
                      {report.waterNearby ? t.popup.reportWaterYes : t.popup.reportWaterNo}
                    </span>
                  </div>
                  {report.authorName && (
                    <p className="text-[11px] text-slate-500">
                      {t.report.byAuthor}:{' '}
                      <span className="font-semibold text-slate-700">
                        {report.authorName}
                      </span>
                    </p>
                  )}
                  <p
                    className="font-mono-tabular border-t border-slate-100 pt-1.5 text-[11px] text-slate-500"
                    dir="ltr"
                  >
                    {report.lat.toFixed(5)}° N, {report.lng.toFixed(5)}° E
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Draft coordinate pin during reporting or editing */}
        {draftCoords && (
          <CircleMarker
            center={[draftCoords.lat, draftCoords.lng]}
            radius={10}
            pathOptions={{
              color: '#064e3b',
              weight: 3,
              dashArray: '4 3',
              fillColor: '#10b981',
              fillOpacity: 0.8,
            }}
          />
        )}
      </MapContainer>

      {/* Dynamic Environmental Layer Legend (Bottom Start) */}
      <aside
        aria-label={
          lang === 'ar'
            ? activeLayerMeta.legend_title_ar
            : activeLayerMeta.legend_title_en
        }
        className="glass-panel-strong pointer-events-auto absolute bottom-5 start-3 z-[400] w-[228px] rounded-2xl border shadow-md sm:start-4 sm:w-[258px]"
      >
        <button
          type="button"
          onClick={() => setLegendExpanded((prev) => !prev)}
          aria-expanded={legendExpanded}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-start focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {lang === 'ar'
                ? activeLayerMeta.legend_title_ar
                : activeLayerMeta.legend_title_en}
            </p>
            <p className="truncate text-[11px] text-slate-600">
              {lang === 'ar'
                ? activeLayerMeta.legend_subtitle_ar
                : activeLayerMeta.legend_subtitle_en}
            </p>
          </div>
          {legendExpanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {legendExpanded && (
          <div className="space-y-2 border-t border-slate-200/70 px-3.5 py-2.5">
            {activeLayerMeta.stops.map((stop) => (
              <div
                key={stop.range}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-sm border border-slate-900/15"
                    style={{ backgroundColor: stop.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-slate-800">
                    {lang === 'ar' ? stop.label_ar : stop.label_en}
                  </span>
                </div>
                <span
                  className="font-mono-tabular shrink-0 text-[11px] font-medium text-slate-600"
                  dir="ltr"
                >
                  {stop.range}
                </span>
              </div>
            ))}

            {hasMockData ? (
              <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 xl:hidden">
                {t.mockBadge}
              </p>
            ) : (
              <p className="border-t border-slate-100 pt-2 text-[11px] font-medium text-emerald-800 xl:hidden">
                {t.satelliteBadge}
              </p>
            )}
          </div>
        )}
      </aside>

      {/* Basemap Switcher (Bottom End — zero overlap with Top Bar or Legend) */}
      <div
        className="glass-panel-strong pointer-events-auto absolute bottom-5 end-3 z-[400] flex items-center gap-1 rounded-2xl border p-1 shadow-md sm:bottom-6 sm:end-4"
        role="group"
        aria-label={t.basemapLabel}
      >
        <span className="hidden items-center gap-1 px-2 text-[11px] font-medium text-slate-600 sm:inline-flex">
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
              className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 sm:min-h-[34px] sm:px-3 ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              {t.basemaps[id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
