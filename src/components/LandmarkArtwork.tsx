import React from 'react';

interface LandmarkArtworkProps {
  stopId: number;
  className?: string;
}

export const LandmarkArtwork: React.FC<LandmarkArtworkProps> = ({ stopId, className = '' }) => {
  return (
    <div
      className={`relative overflow-hidden border border-[#E5E2DA] bg-[#F3F0E8] ${className}`}
      role="img"
      aria-label={`Ilustrasi arsitektur bersejarah Titik 0${stopId}`}
    >
      {/* Subtle archival blueprint grid */}
      <svg
        viewBox="0 0 640 300"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={`grid-${stopId}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1D3E6E" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="300" fill="#F3F0E8" />
        <rect width="640" height="300" fill={`url(#grid-${stopId})`} />

        {/* Subtle Mega Mendung inspired cloud contour in background */}
        <path
          d="M 30 78 C 65 55, 118 56, 146 72 C 166 56, 210 58, 232 76 C 254 66, 286 70, 300 84"
          fill="none"
          stroke="#1D3E6E"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <path
          d="M 390 66 C 425 46, 474 48, 502 64 C 524 50, 568 54, 596 72"
          fill="none"
          stroke="#1D3E6E"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />

        {/* Ground line */}
        <line x1="36" y1="254" x2="604" y2="254" stroke="#292524" strokeOpacity="0.35" strokeWidth="1.2" />

        {stopId === 1 && (
          /* Stop 1: Candi Bentar & Siti Inggil Keraton Kasepuhan */
          <g stroke="#1D3E6E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Distant Pendopo roof */}
            <path d="M 215 162 L 320 116 L 425 162 Z" fill="#1D3E6E" fillOpacity="0.06" strokeWidth="1.5" />
            <path d="M 248 162 L 320 132 L 392 162" strokeWidth="1.2" strokeOpacity="0.6" />
            <line x1="256" y1="162" x2="256" y2="254" strokeWidth="1.4" strokeOpacity="0.55" />
            <line x1="384" y1="162" x2="384" y2="254" strokeWidth="1.4" strokeOpacity="0.55" />

            {/* Left Candi Bentar split gate */}
            <path
              d="M 122 254 L 122 192 L 138 192 L 138 168 L 154 168 L 154 146 L 172 146 L 172 126 L 194 126 L 194 94 L 226 94 L 226 254 Z"
              fill="#FAF8F4"
              strokeWidth="2"
            />
            {/* Brick texture lines left */}
            <line x1="138" y1="210" x2="226" y2="210" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="138" y1="230" x2="226" y2="230" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="154" y1="184" x2="226" y2="184" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="172" y1="158" x2="226" y2="158" strokeOpacity="0.3" strokeWidth="1" />

            {/* Right Candi Bentar split gate */}
            <path
              d="M 518 254 L 518 192 L 502 192 L 502 168 L 486 168 L 486 146 L 468 146 L 468 126 L 446 126 L 446 94 L 414 94 L 414 254 Z"
              fill="#FAF8F4"
              strokeWidth="2"
            />
            {/* Brick texture lines right */}
            <line x1="414" y1="210" x2="502" y2="210" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="414" y1="230" x2="502" y2="230" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="414" y1="184" x2="486" y2="184" strokeOpacity="0.3" strokeWidth="1" />
            <line x1="414" y1="158" x2="468" y2="158" strokeOpacity="0.3" strokeWidth="1" />

            {/* Ceramic Ming Plates embedded in wall */}
            <circle cx="176" cy="220" r="7" fill="#1D3E6E" fillOpacity="0.16" strokeWidth="1.3" />
            <circle cx="204" cy="220" r="7" fill="#1D3E6E" fillOpacity="0.16" strokeWidth="1.3" />
            <circle cx="436" cy="220" r="7" fill="#1D3E6E" fillOpacity="0.16" strokeWidth="1.3" />
            <circle cx="464" cy="220" r="7" fill="#1D3E6E" fillOpacity="0.16" strokeWidth="1.3" />

            {/* Center steps */}
            <rect x="242" y="232" width="156" height="22" fill="#FAF8F4" strokeWidth="1.4" />
            <line x1="252" y1="242" x2="388" y2="242" strokeOpacity="0.4" />
          </g>
        )}

        {stopId === 2 && (
          /* Stop 2: Vihara Dewi Welas Asih / Klenteng Tiao Kak Sie */
          <g stroke="#1D3E6E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Upper curved temple roof */}
            <path
              d="M 188 124 Q 250 116 320 90 Q 390 116 452 124 L 424 146 L 216 146 Z"
              fill="#1D3E6E"
              fillOpacity="0.08"
              strokeWidth="2"
            />
            {/* Roof dragon ridge */}
            <path d="M 184 122 C 174 114, 178 104, 192 108" strokeWidth="1.8" />
            <path d="M 456 122 C 466 114, 462 104, 448 108" strokeWidth="1.8" />
            <circle cx="320" cy="82" r="7" fill="#854D0E" fillOpacity="0.22" stroke="#854D0E" strokeWidth="1.5" />

            {/* Lower broad eaves */}
            <path
              d="M 116 178 Q 210 166 320 150 Q 430 166 524 178 L 496 196 L 144 196 Z"
              fill="#FAF8F4"
              strokeWidth="2"
            />
            {/* Pillars & temple facade */}
            <rect x="164" y="196" width="312" height="58" fill="#FAF8F4" strokeWidth="1.8" />
            <line x1="208" y1="196" x2="208" y2="254" strokeWidth="2.4" />
            <line x1="268" y1="196" x2="268" y2="254" strokeWidth="2.4" />
            <line x1="372" y1="196" x2="372" y2="254" strokeWidth="2.4" />
            <line x1="432" y1="196" x2="432" y2="254" strokeWidth="2.4" />

            {/* Center archway door */}
            <path d="M 294 254 L 294 218 A 26 26 0 0 1 346 218 L 346 254" fill="#1D3E6E" fillOpacity="0.09" strokeWidth="1.6" />

            {/* Hanging lanterns */}
            <g stroke="#854D0E" strokeWidth="1.4">
              <line x1="238" y1="196" x2="238" y2="210" />
              <ellipse cx="238" cy="218" rx="8" ry="10" fill="#854D0E" fillOpacity="0.16" />
              <line x1="402" y1="196" x2="402" y2="210" />
              <ellipse cx="402" cy="218" rx="8" ry="10" fill="#854D0E" fillOpacity="0.16" />
            </g>
          </g>
        )}

        {stopId === 3 && (
          /* Stop 3: Gedung BAT Art Deco & Kota Tua Cirebon */
          <g stroke="#1D3E6E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Main Art Deco Corner Tower */}
            <rect x="256" y="84" width="128" height="170" fill="#FAF8F4" strokeWidth="2" />
            <rect x="284" y="64" width="72" height="20" fill="#FAF8F4" strokeWidth="1.8" />
            <line x1="320" y1="44" x2="320" y2="64" strokeWidth="1.8" />
            {/* Vertical Art Deco ribs */}
            <line x1="276" y1="84" x2="276" y2="254" strokeOpacity="0.45" strokeWidth="1.4" />
            <line x1="364" y1="84" x2="364" y2="254" strokeOpacity="0.45" strokeWidth="1.4" />

            {/* Left & Right Colonial Wings */}
            <rect x="92" y="138" width="164" height="116" fill="#FAF8F4" strokeWidth="1.8" />
            <rect x="384" y="138" width="164" height="116" fill="#FAF8F4" strokeWidth="1.8" />

            {/* Tall colonial windows */}
            {[116, 152, 188, 220].map((x) => (
              <g key={x}>
                <rect x={x} y="158" width="20" height="34" fill="#1D3E6E" fillOpacity="0.1" strokeWidth="1.3" />
                <rect x={x} y="206" width="20" height="32" fill="#1D3E6E" fillOpacity="0.06" strokeWidth="1.3" />
              </g>
            ))}
            {[404, 438, 472, 506].map((x) => (
              <g key={x}>
                <rect x={x} y="158" width="20" height="34" fill="#1D3E6E" fillOpacity="0.1" strokeWidth="1.3" />
                <rect x={x} y="206" width="20" height="32" fill="#1D3E6E" fillOpacity="0.06" strokeWidth="1.3" />
              </g>
            ))}

            {/* Center clock / emblem & entrance */}
            <circle cx="320" cy="126" r="18" fill="#1D3E6E" fillOpacity="0.08" strokeWidth="1.6" />
            <text x="320" y="130" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#1D3E6E" stroke="none">
              1924
            </text>
            <rect x="294" y="186" width="52" height="68" fill="#1D3E6E" fillOpacity="0.09" strokeWidth="1.6" />
            <line x1="320" y1="186" x2="320" y2="254" strokeWidth="1.4" />
          </g>
        )}

        {stopId === 4 && (
          /* Stop 4: Pasar Kanoman & Gerbang Pasar Tradisional */
          <g stroke="#1D3E6E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Market arcade arches */}
            <rect x="114" y="124" width="412" height="130" fill="#FAF8F4" strokeWidth="1.8" />
            <path d="M 96 124 L 320 82 L 544 124 Z" fill="#1D3E6E" fillOpacity="0.08" strokeWidth="2" />
            <line x1="114" y1="146" x2="526" y2="146" strokeWidth="1.3" strokeOpacity="0.5" />

            {/* Five bustling market archways */}
            {[138, 210, 282, 354, 426].map((x) => (
              <path
                key={x}
                d={`M ${x} 254 L ${x} 192 A 28 28 0 0 1 ${x + 56} 192 L ${x + 56} 254`}
                fill="#1D3E6E"
                fillOpacity="0.06"
                strokeWidth="1.5"
              />
            ))}

            {/* Woven spice baskets / tampah silhouettes */}
            <g stroke="#854D0E" strokeWidth="1.5">
              <ellipse cx="166" cy="244" rx="18" ry="8" fill="#854D0E" fillOpacity="0.16" />
              <ellipse cx="238" cy="244" rx="18" ry="8" fill="#854D0E" fillOpacity="0.16" />
              <ellipse cx="454" cy="244" rx="18" ry="8" fill="#854D0E" fillOpacity="0.16" />
            </g>

            {/* Awning stripes */}
            <path d="M 272 168 L 368 168 L 378 184 L 262 184 Z" fill="#FAF8F4" strokeWidth="1.5" />
          </g>
        )}

        {stopId === 5 && (
          /* Stop 5: Pelabuhan Lama Cirebon (Muara Jati) */
          <g stroke="#1D3E6E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Java Sea waves */}
            <path d="M 54 240 Q 94 230 134 240 T 214 240 T 294 240 T 374 240 T 454 240 T 534 240 T 594 240" strokeOpacity="0.45" strokeWidth="1.5" />
            <path d="M 74 252 Q 114 244 154 252 T 234 252 T 314 252 T 394 252 T 474 252 T 554 252" strokeOpacity="0.3" strokeWidth="1.2" />

            {/* Pier & Warehouse */}
            <rect x="88" y="182" width="180" height="54" fill="#FAF8F4" strokeWidth="1.8" />
            <path d="M 78 182 L 178 148 L 278 182 Z" fill="#1D3E6E" fillOpacity="0.08" strokeWidth="1.8" />
            <line x1="88" y1="236" x2="365" y2="236" strokeWidth="2.4" />

            {/* Lighthouse / Mercusuar */}
            <path d="M 326 236 L 336 106 L 366 106 L 376 236 Z" fill="#FAF8F4" strokeWidth="2" />
            <rect x="334" y="88" width="34" height="18" fill="#854D0E" fillOpacity="0.18" stroke="#854D0E" strokeWidth="1.6" />
            <path d="M 330 88 L 351 70 L 372 88 Z" fill="#1D3E6E" fillOpacity="0.15" strokeWidth="1.6" />
            {/* Light beams */}
            <line x1="376" y1="97" x2="432" y2="82" stroke="#854D0E" strokeOpacity="0.45" strokeDasharray="4 4" strokeWidth="1.4" />
            <line x1="376" y1="97" x2="436" y2="108" stroke="#854D0E" strokeOpacity="0.45" strokeDasharray="4 4" strokeWidth="1.4" />

            {/* Traditional wooden schooner / perahu layar */}
            <path d="M 432 224 Q 486 240 546 224 L 534 206 L 444 206 Z" fill="#FAF8F4" strokeWidth="1.8" />
            <line x1="488" y1="206" x2="488" y2="112" strokeWidth="1.8" />
            <path d="M 488 122 L 542 192 L 488 192 Z" fill="#1D3E6E" fillOpacity="0.1" strokeWidth="1.5" />
            <path d="M 484 134 L 444 192 L 484 192 Z" fill="#1D3E6E" fillOpacity="0.05" strokeWidth="1.5" />
          </g>
        )}

        {/* Archival plate corner marks */}
        <path d="M 18 18 L 34 18 M 18 18 L 18 34" stroke="#292524" strokeOpacity="0.3" strokeWidth="1.2" />
        <path d="M 622 18 L 606 18 M 622 18 L 622 34" stroke="#292524" strokeOpacity="0.3" strokeWidth="1.2" />
        <path d="M 18 282 L 34 282 M 18 282 L 18 266" stroke="#292524" strokeOpacity="0.3" strokeWidth="1.2" />
        <path d="M 622 282 L 606 282 M 622 282 L 622 266" stroke="#292524" strokeOpacity="0.3" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
