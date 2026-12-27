import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type L from 'leaflet';
import { Layers, ChevronDown, ChevronUp } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import { TRANSLATIONS } from '../lib/i18n';
import { getPriorityColor, PRIORITY_COLORS, WATER_TEXT_CLASSES } from '../lib/scoring';
import type { BasemapId, Language, PriorityLevel, Zone } from '../types';

interface MapViewProps {
  zones: Zone[];
  lang: Language;
  hasMockData: boolean;
  selectedZone: Zone | null;
  selectionTick: number;
  onSelectZone: (zone: Zone) => void;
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
  markerRefs: React.RefObject<Record<string, L.CircleMarker | null>>;
}

function MapFlyController({
  lang,
  selectedZone,
  selectionTick,
  markerRefs,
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
    const marker = markerRefs.current[selectedZone.id];

    const openTargetPopup = () => {
      const m = markerRefs.current[selectedZone.id];
      if (m) {
        m.openPopup();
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

    // Safety fallback if flyTo finishes without triggering moveend cleanly
    const timer = window.setTimeout(() => {
      if (!handled && marker) {
        handled = true;
        marker.openPopup();
      }
    }, 1000);

    return () => {
      map.off('moveend', onMoveEnd);
      window.clearTimeout(timer);
    };
  }, [map, selectedZone, selectionTick, markerRefs]);

  return null;
}

export function MapView({
  zones,
  lang,
  hasMockData,
  selectedZone,
  selectionTick,
  onSelectZone,
}: MapViewProps) {
  const [basemap, setBasemap] = useState<BasemapId>('light');
  const [legendExpanded, setLegendExpanded] = useState<boolean>(true);
  const markerRefs = useRef<Record<string, L.CircleMarker | null>>({});
  const t = TRANSLATIONS[lang];
  const currentBasemap = BASEMAPS[basemap];
  const isRtl = lang === 'ar';

  return (
    <div
      className={`relative h-full w-full flex-1 overflow-hidden ${
        basemap === 'dark'
          ? 'map-mode-dark'
          : basemap === 'satellite'
            ? 'map-mode-satellite'
            : ''
      }`}
    >
      <MapContainer
        center={MOSUL_CENTER}
        zoom={DEFAULT_ZOOM}
        zoomControl={false}
        className="h-full w-full"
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
          markerRefs={markerRefs}
        />

        {zones.map((zone) => {
          const color = getPriorityColor(zone.priority_level);
          const isSelected = selectedZone?.id === zone.id;
          const baseRadius =
            zone.priority_level === 'critical'
              ? 10
              : zone.priority_level === 'medium'
                ? 8.5
                : 7.5;
          const radius = isSelected ? baseRadius + 2.5 : baseRadius;
          const zoneName = lang === 'ar' ? zone.name_ar : zone.name_en;
          const species =
            lang === 'ar' ? zone.recommended_species_ar : zone.recommended_species_en;
          const notes = lang === 'ar' ? zone.notes_ar : zone.notes_en;

          return (
            <CircleMarker
              key={zone.id}
              ref={(el) => {
                markerRefs.current[zone.id] = el;
              }}
              center={[zone.lat, zone.lng]}
              radius={radius}
              eventHandlers={{
                click: () => onSelectZone(zone),
              }}
              pathOptions={{
                color: isSelected ? '#0f172a' : '#ffffff',
                weight: isSelected ? 3 : 2,
                opacity: 0.95,
                fillColor: color,
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="text-start text-slate-900"
                >
                  {/* Header section */}
                  <div className="border-b border-slate-200/80 px-4 pt-3.5 pb-3">
                    <div className="pe-6">
                      <h2 className="text-sm font-bold leading-snug text-slate-900">
                        {zoneName}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {t.sides[zone.side]}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-slate-100 pt-2.5">
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          {t.popup.priorityScore}
                        </span>
                        <span className="font-mono-tabular text-xl font-bold text-slate-900">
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
                      <span className="font-mono-tabular text-sm font-semibold text-slate-900">
                        {zone.ndvi.toFixed(2)}
                      </span>
                    </div>
                    <div className="px-3.5 py-2">
                      <span className="block text-[11px] text-slate-500">{t.popup.lst}</span>
                      <span className="font-mono-tabular text-sm font-semibold text-slate-900">
                        {zone.lst_c.toFixed(1)} °C
                      </span>
                    </div>
                    <div className="px-3.5 py-2">
                      <span className="block text-[11px] text-slate-500">
                        {t.popup.popProximity}
                      </span>
                      <span className="font-mono-tabular text-sm font-semibold text-slate-900">
                        {Math.round(zone.population_proximity * 100)}%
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
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {notes}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400">
                      <span>{t.popup.coordinates}</span>
                      <span className="font-mono-tabular" dir="ltr">
                        {zone.lat.toFixed(4)}° N, {zone.lng.toFixed(4)}° E
                      </span>
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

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

            {hasMockData && (
              <p className="border-t border-slate-100 pt-2 text-[11px] text-slate-500 md:hidden">
                {t.mockBadge}
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
