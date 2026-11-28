import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink, Lock, Check, Maximize2 } from 'lucide-react';
import { TourStop } from '../data/tourData';

interface HeritageRouteMapProps {
  stops: TourStop[];
  activeStopId: number;
  unlockedStopIds: number[];
  solvedStopIds: number[];
  onSelectStop: (stopId: number) => void;
  compact?: boolean;
}

function createStopMarkerIcon(
  stopId: number,
  state: 'active' | 'solved' | 'unlocked' | 'locked'
): L.DivIcon {
  const styles: Record<
    typeof state,
    { bg: string; border: string; color: string; ring: string }
  > = {
    active: {
      bg: '#B43E28',
      border: '#B43E28',
      color: '#FFFFFF',
      ring: 'box-shadow: 0 0 0 4px rgba(180,62,40,0.22);',
    },
    solved: {
      bg: '#15803D',
      border: '#15803D',
      color: '#FFFFFF',
      ring: '',
    },
    unlocked: {
      bg: '#FFFFFF',
      border: '#0E3A7E',
      color: '#0E3A7E',
      ring: '',
    },
    locked: {
      bg: '#E2E8F0',
      border: '#94A3B8',
      color: '#475569',
      ring: '',
    },
  };

  const s = styles[state];
  const label = state === 'solved' ? '✓' : `${stopId}`;

  return L.divIcon({
    className: 'peta-cerita-marker',
    html: `<div style="
      width: 32px;
      height: 32px;
      border-radius: 9999px;
      background: ${s.bg};
      border: 2px solid ${s.border};
      color: ${s.color};
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Bricolage Grotesque', sans-serif;
      font-size: 13px;
      font-weight: 700;
      ${s.ring}
    ">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

export const HeritageRouteMap: React.FC<HeritageRouteMapProps> = ({
  stops,
  activeStopId,
  unlockedStopIds,
  solvedStopIds,
  onSelectStop,
  compact = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectStopRef = useRef(onSelectStop);
  onSelectStopRef.current = onSelectStop;

  const activeStop = stops.find((s) => s.id === activeStopId) ?? stops[0];
  const osmDirectUrl = `https://www.openstreetmap.org/?mlat=${activeStop.coordinates.lat}&mlon=${activeStop.coordinates.lng}#map=17/${activeStop.coordinates.lat}/${activeStop.coordinates.lng}`;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-6.7205, 108.5706],
      zoom: 15,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layersGroupRef.current = group;

    const bounds = L.latLngBounds(stops.map((s) => [s.coordinates.lat, s.coordinates.lng]));
    map.fitBounds(bounds, { padding: [36, 36] });

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      layersGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    stops.slice(0, -1).forEach((from, idx) => {
      const to = stops[idx + 1];
      const isCompleted = solvedStopIds.includes(from.id);
      L.polyline(
        [
          [from.coordinates.lat, from.coordinates.lng],
          [to.coordinates.lat, to.coordinates.lng],
        ],
        {
          color: isCompleted ? '#0E3A7E' : '#475569',
          weight: isCompleted ? 4 : 2.5,
          opacity: isCompleted ? 0.92 : 0.65,
          dashArray: isCompleted ? undefined : '6 6',
        }
      ).addTo(group);
    });

    stops.forEach((stop) => {
      const isActive = stop.id === activeStopId;
      const isSolved = solvedStopIds.includes(stop.id);
      const isUnlocked = unlockedStopIds.includes(stop.id);

      const markerState = isActive
        ? 'active'
        : isSolved
          ? 'solved'
          : isUnlocked
            ? 'unlocked'
            : 'locked';

      const statusLabel = isSolved ? 'Selesai' : isUnlocked ? 'Terbuka' : 'Terkunci';

      const marker = L.marker([stop.coordinates.lat, stop.coordinates.lng], {
        icon: createStopMarkerIcon(stop.id, markerState),
        zIndexOffset: isActive ? 500 : isSolved ? 200 : 100,
      });

      marker.bindTooltip(
        `<div style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 12px;">
          <strong>${stop.id}. ${stop.shortName}</strong><br/>
          <span style="color: #475569;">${statusLabel}, ${stop.audioDurationLabel}</span>
        </div>`,
        { direction: 'top', offset: [0, -14] }
      );

      marker.on('click', () => {
        onSelectStopRef.current(stop.id);
      });

      marker.addTo(group);
    });
  }, [stops, activeStopId, unlockedStopIds, solvedStopIds]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.panTo([activeStop.coordinates.lat, activeStop.coordinates.lng], {
      animate: true,
      duration: 0.4,
    });
  }, [activeStop.coordinates.lat, activeStop.coordinates.lng]);

  const handleFitAllStops = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const bounds = L.latLngBounds(stops.map((s) => [s.coordinates.lat, s.coordinates.lng]));
    map.fitBounds(bounds, { padding: [36, 36], animate: true });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0]">
        <div className="px-4 py-3 bg-white border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#101828]">Peta jalur Kota Tua Cirebon</p>
            <p className="text-xs text-[#475569]">5 titik, sekitar 2,4 km jalan kaki</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleFitAllStops}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#101828] hover:text-[#0E3A7E] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 rounded-lg min-h-[36px] whitespace-nowrap transition-colors"
              title="Tampilkan seluruh 5 titik pada peta"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Semua titik</span>
            </button>
            <a
              href={osmDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0E3A7E] hover:underline whitespace-nowrap shrink-0 min-h-[36px] px-1.5"
            >
              <span>Buka OpenStreetMap</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Live OpenStreetMap Canvas (isolated z-0 stacking context stays under sticky header) */}
        <div className="relative isolate z-0 bg-[#E2E8F0]">
          <div
            ref={mapContainerRef}
            className={`w-full ${compact ? 'h-[260px]' : 'h-[360px] sm:h-[420px]'}`}
            role="region"
            aria-label="Peta interaktif OpenStreetMap 5 titik bersejarah Cirebon"
          />
        </div>
      </div>

      {/* Sequential 5-Stop List (numbering earned because the tour is a real 1-to-5 walk) */}
      {compact && (
        <ol className="divide-y divide-[#E2E8F0]">
          {stops.map((stop) => {
            const isUnlocked = unlockedStopIds.includes(stop.id);
            const isSolved = solvedStopIds.includes(stop.id);
            const isActive = activeStopId === stop.id;
            return (
              <li key={stop.id}>
                <button
                  type="button"
                  onClick={() => onSelectStop(stop.id)}
                  className={`w-full text-left py-3 px-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors min-h-[52px] ${
                    isActive ? 'bg-[#F1F5F9]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                        isSolved
                          ? 'bg-[#15803D] text-white'
                          : isActive
                            ? 'bg-[#B43E28] text-white'
                            : isUnlocked
                              ? 'bg-[#0E3A7E]/10 text-[#0E3A7E]'
                              : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {isSolved ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : stop.id}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm truncate ${
                          isActive ? 'font-semibold text-[#0E3A7E]' : 'font-medium text-[#101828]'
                        }`}
                      >
                        {stop.shortName}
                      </p>
                      <p className="text-xs text-[#475569] truncate">{stop.walkFromPrev}</p>
                    </div>
                  </div>
                  <span className="text-xs whitespace-nowrap shrink-0">
                    {isSolved ? (
                      <span className="text-[#15803D] font-medium">Selesai</span>
                    ) : isUnlocked ? (
                      <span className="text-[#0E3A7E] font-medium tabular-nums">
                        {stop.audioDurationLabel}
                      </span>
                    ) : (
                      <span className="text-[#64748B] inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        Terkunci
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
