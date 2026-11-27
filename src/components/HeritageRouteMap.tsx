import React from 'react';
import { ExternalLink, Lock, Check, MapPin } from 'lucide-react';
import { TourStop } from '../data/tourData';

interface HeritageRouteMapProps {
  stops: TourStop[];
  activeStopId: number;
  unlockedStopIds: number[];
  solvedStopIds: number[];
  onSelectStop: (stopId: number) => void;
  compact?: boolean;
}

export const HeritageRouteMap: React.FC<HeritageRouteMapProps> = ({
  stops,
  activeStopId,
  unlockedStopIds,
  solvedStopIds,
  onSelectStop,
  compact = false,
}) => {
  const activeStop = stops.find((s) => s.id === activeStopId) ?? stops[0];

  // Build route segments between consecutive stops
  const segments = stops.slice(0, -1).map((from, idx) => {
    const to = stops[idx + 1];
    const isCompleted = solvedStopIds.includes(from.id);
    return { from, to, isCompleted };
  });

  return (
    <div className="border border-[#E5E2DA] bg-white">
      <div className="px-4 py-3 border-b border-[#E5E2DA] flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-[#57534E] tracking-wide">
            Peta Mini Kawasan Kota Tua Cirebon
          </p>
          <p className="text-sm font-medium text-[#1A1918]">
            5 Titik · ±2,4 km Jalan Kaki
          </p>
        </div>
        <a
          href={activeStop.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D3E6E] hover:underline whitespace-nowrap shrink-0 min-h-[36px] px-2"
        >
          <span>Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Archival SVG Cartography */}
      <div className="relative bg-[#F6F4EE] p-3">
        <svg
          viewBox="0 0 580 390"
          className={`w-full block ${compact ? 'max-h-[250px]' : 'max-h-[370px]'}`}
          role="region"
          aria-label="Peta rute berjalan kaki 5 titik bersejarah Cirebon"
        >
          {/* Java Sea / Laut Jawa coastline on top-right */}
          <path
            d="M 380 0 L 580 0 L 580 265 C 540 242, 520 205, 505 170 C 482 115, 445 86, 400 54 C 386 44, 380 20, 380 0 Z"
            fill="#1D3E6E"
            fillOpacity="0.08"
          />
          <path
            d="M 380 0 C 380 20, 386 44, 400 54 C 445 86, 482 115, 505 170 C 520 205, 540 242, 580 265"
            fill="none"
            stroke="#1D3E6E"
            strokeOpacity="0.3"
            strokeWidth="1.4"
          />
          <text
            x="512"
            y="52"
            textAnchor="middle"
            fontSize="11"
            fontFamily="Fraunces, serif"
            fontStyle="italic"
            fill="#1D3E6E"
            fillOpacity="0.65"
          >
            Laut Jawa
          </text>

          {/* Subtle historical road grid & Kali Kriyan */}
          <path
            d="M 20 355 Q 140 340 240 326 T 430 285 T 565 256"
            fill="none"
            stroke="#1D3E6E"
            strokeOpacity="0.18"
            strokeWidth="5"
          />
          <text
            x="340"
            y="322"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fill="#57534E"
            fillOpacity="0.6"
          >
            Kali Kriyan
          </text>

          {/* Subtle street corridors */}
          <g stroke="#292524" strokeOpacity="0.11" strokeWidth="1.2" fill="none">
            <path d="M 60 280 L 440 220" />
            <path d="M 110 130 L 420 140" />
            <path d="M 185 365 L 210 90" />
            <path d="M 325 340 L 365 75" />
          </g>

          {/* Compass rose */}
          <g transform="translate(52, 52)" stroke="#57534E" strokeOpacity="0.55" fill="none">
            <circle cx="0" cy="0" r="18" strokeWidth="1" />
            <line x1="0" y1="-22" x2="0" y2="22" strokeWidth="1" />
            <line x1="-22" y1="0" x2="22" y2="0" strokeWidth="1" />
            <path d="M 0 -18 L 4 -4 L 0 -8 L -4 -4 Z" fill="#1D3E6E" stroke="none" />
            <text
              x="0"
              y="-26"
              textAnchor="middle"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              fill="#57534E"
              stroke="none"
            >
              U
            </text>
          </g>

          {/* Walking Route Lines */}
          {segments.map(({ from, to, isCompleted }) => {
            const mx = (from.mapPosition.x + to.mapPosition.x) / 2;
            const my = (from.mapPosition.y + to.mapPosition.y) / 2;
            return (
              <g key={`${from.id}-${to.id}`}>
                <line
                  x1={from.mapPosition.x}
                  y1={from.mapPosition.y}
                  x2={to.mapPosition.x}
                  y2={to.mapPosition.y}
                  stroke={isCompleted ? '#1D3E6E' : '#78716C'}
                  strokeWidth={isCompleted ? 2.6 : 1.8}
                  strokeDasharray={isCompleted ? undefined : '6 5'}
                  strokeOpacity={isCompleted ? 0.9 : 0.55}
                />
                {!compact && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-24"
                      y="-9"
                      width="48"
                      height="18"
                      rx="3"
                      fill="#F8F7F4"
                      stroke="#D6D3CB"
                      strokeWidth="0.9"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#57534E"
                    >
                      {to.walkMinutesFromPrev} mnt
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Stop Nodes */}
          {stops.map((stop) => {
            const isUnlocked = unlockedStopIds.includes(stop.id);
            const isSolved = solvedStopIds.includes(stop.id);
            const isActive = activeStopId === stop.id;
            const { x, y } = stop.mapPosition;

            // Label alignment to avoid overlap
            const labelOffsetY = stop.id === 4 ? -28 : stop.id === 5 ? -26 : 32;
            const labelOffsetX = stop.id === 4 ? -12 : stop.id === 5 ? -10 : 0;

            return (
              <g
                key={stop.id}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectStop(stop.id)}
                className="cursor-pointer group"
                role="button"
                tabIndex={0}
                aria-label={`Titik 0${stop.id}: ${stop.shortName} (${
                  isSolved ? 'Selesai' : isUnlocked ? 'Terbuka' : 'Terkunci'
                })`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStop(stop.id);
                  }
                }}
              >
                {/* Selection ring */}
                {isActive && (
                  <circle
                    cx="0"
                    cy="0"
                    r="23"
                    fill="none"
                    stroke="#1D3E6E"
                    strokeWidth="1.8"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Marker circle */}
                <circle
                  cx="0"
                  cy="0"
                  r="16"
                  fill={isActive ? '#1D3E6E' : isSolved ? '#264F36' : isUnlocked ? '#FFFFFF' : '#E7E5E0'}
                  stroke={isActive ? '#1D3E6E' : isSolved ? '#264F36' : isUnlocked ? '#1D3E6E' : '#A8A29E'}
                  strokeWidth="2"
                />

                {/* Number */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={isActive || isSolved ? '#FFFFFF' : isUnlocked ? '#1D3E6E' : '#57534E'}
                >
                  0{stop.id}
                </text>

                {/* Text label */}
                <text
                  x={labelOffsetX}
                  y={labelOffsetY}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isActive ? '700' : '600'}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fill={isActive ? '#1D3E6E' : '#1A1918'}
                >
                  {stop.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Stop Legend / Quick List */}
      <div className="divide-y divide-[#ECEAE4]">
        {stops.map((stop) => {
          const isUnlocked = unlockedStopIds.includes(stop.id);
          const isSolved = solvedStopIds.includes(stop.id);
          const isActive = activeStopId === stop.id;
          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => onSelectStop(stop.id)}
              className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors min-h-[52px] ${
                isActive ? 'bg-[#1D3E6E]/[0.06]' : 'hover:bg-[#F8F7F4]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 flex items-center justify-center text-xs font-mono shrink-0 border ${
                    isSolved
                      ? 'bg-[#264F36] text-white border-[#264F36]'
                      : isActive
                        ? 'bg-[#1D3E6E] text-white border-[#1D3E6E]'
                        : isUnlocked
                          ? 'bg-white text-[#1D3E6E] border-[#1D3E6E]'
                          : 'bg-[#F3F1EC] text-[#78716C] border-[#D6D3CB]'
                  }`}
                >
                  {isSolved ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : `0${stop.id}`}
                </span>
                <div className="min-w-0">
                  <p className={`text-sm truncate ${isActive ? 'font-semibold text-[#1D3E6E]' : 'font-medium text-[#1A1918]'}`}>
                    {stop.shortName}
                  </p>
                  <p className="text-xs text-[#57534E] truncate">
                    {stop.walkFromPrev} · {stop.audioDurationLabel}
                  </p>
                </div>
              </div>
              <span className="text-xs text-[#57534E] whitespace-nowrap shrink-0 flex items-center gap-1">
                {isSolved ? (
                  <span className="text-[#264F36] font-medium">Selesai</span>
                ) : isUnlocked ? (
                  <span className="text-[#1D3E6E] font-medium inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    Aktif
                  </span>
                ) : (
                  <span className="text-[#78716C] inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" aria-hidden="true" />
                    Terkunci
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
