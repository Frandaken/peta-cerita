import React from 'react';

interface LandmarkArtworkProps {
  stopId: number;
  className?: string;
}

export const LandmarkArtwork: React.FC<LandmarkArtworkProps> = ({ stopId, className = '' }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-[#F1F5F9] ${className}`}
      role="img"
      aria-label={`Ilustrasi arsitektur Titik ${stopId}`}
    >
      <svg
        viewBox="0 0 640 280"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="640" height="280" fill="#F1F5F9" />

        {/* Subtle Cirebon Mega Mendung cloud linework */}
        <path
          d="M 28 74 C 64 52, 118 54, 148 70 C 170 54, 214 58, 236 74 C 258 64, 288 68, 304 82"
          fill="none"
          stroke="#0E3A7E"
          strokeOpacity="0.14"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M 388 62 C 424 42, 474 44, 502 60 C 526 46, 570 50, 598 68"
          fill="none"
          stroke="#0E3A7E"
          strokeOpacity="0.14"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Ground line */}
        <line x1="36" y1="242" x2="604" y2="242" stroke="#0E3A7E" strokeOpacity="0.22" strokeWidth="1.4" />

        {stopId === 1 && (
          <g stroke="#0E3A7E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 215 152 L 320 108 L 425 152 Z" fill="#0E3A7E" fillOpacity="0.06" strokeWidth="1.6" />
            <path d="M 248 152 L 320 124 L 392 152" strokeWidth="1.2" strokeOpacity="0.55" />
            <line x1="256" y1="152" x2="256" y2="242" strokeWidth="1.4" strokeOpacity="0.5" />
            <line x1="384" y1="152" x2="384" y2="242" strokeWidth="1.4" strokeOpacity="0.5" />

            {/* Kasepuhan split gate in brick accent */}
            <path
              d="M 122 242 L 122 182 L 138 182 L 138 158 L 154 158 L 154 136 L 172 136 L 172 116 L 194 116 L 194 84 L 226 84 L 226 242 Z"
              fill="#FFFFFF"
              stroke="#B43E28"
              strokeWidth="2"
            />
            <line x1="138" y1="200" x2="226" y2="200" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="138" y1="220" x2="226" y2="220" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="154" y1="174" x2="226" y2="174" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />

            <path
              d="M 518 242 L 518 182 L 502 182 L 502 158 L 486 158 L 486 136 L 468 136 L 468 116 L 446 116 L 446 84 L 414 84 L 414 242 Z"
              fill="#FFFFFF"
              stroke="#B43E28"
              strokeWidth="2"
            />
            <line x1="414" y1="200" x2="502" y2="200" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="414" y1="220" x2="502" y2="220" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="414" y1="174" x2="486" y2="174" stroke="#B43E28" strokeOpacity="0.28" strokeWidth="1" />

            {/* Glazed Ming blue-and-white ceramic plates */}
            <circle cx="176" cy="210" r="7" fill="#0E3A7E" fillOpacity="0.18" stroke="#0E3A7E" strokeWidth="1.4" />
            <circle cx="204" cy="210" r="7" fill="#0E3A7E" fillOpacity="0.18" stroke="#0E3A7E" strokeWidth="1.4" />
            <circle cx="436" cy="210" r="7" fill="#0E3A7E" fillOpacity="0.18" stroke="#0E3A7E" strokeWidth="1.4" />
            <circle cx="464" cy="210" r="7" fill="#0E3A7E" fillOpacity="0.18" stroke="#0E3A7E" strokeWidth="1.4" />

            <rect x="242" y="220" width="156" height="22" fill="#FFFFFF" strokeWidth="1.5" />
          </g>
        )}

        {stopId === 2 && (
          <g stroke="#0E3A7E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 188 114 Q 250 106 320 80 Q 390 106 452 114 L 424 136 L 216 136 Z"
              fill="#0E3A7E"
              fillOpacity="0.08"
              strokeWidth="2"
            />
            <path d="M 184 112 C 174 104, 178 94, 192 98" strokeWidth="1.8" />
            <path d="M 456 112 C 466 104, 462 94, 448 98" strokeWidth="1.8" />
            <circle cx="320" cy="72" r="7" fill="#B43E28" fillOpacity="0.2" stroke="#B43E28" strokeWidth="1.6" />

            <path
              d="M 116 168 Q 210 156 320 140 Q 430 156 524 168 L 496 186 L 144 186 Z"
              fill="#FFFFFF"
              strokeWidth="2"
            />
            <rect x="164" y="186" width="312" height="56" fill="#FFFFFF" strokeWidth="1.8" />
            <line x1="208" y1="186" x2="208" y2="242" strokeWidth="2.4" />
            <line x1="268" y1="186" x2="268" y2="242" strokeWidth="2.4" />
            <line x1="372" y1="186" x2="372" y2="242" strokeWidth="2.4" />
            <line x1="432" y1="186" x2="432" y2="242" strokeWidth="2.4" />

            <path d="M 294 242 L 294 208 A 26 26 0 0 1 346 208 L 346 242" fill="#0E3A7E" fillOpacity="0.1" strokeWidth="1.6" />

            <g stroke="#B43E28" strokeWidth="1.5">
              <line x1="238" y1="186" x2="238" y2="198" />
              <ellipse cx="238" cy="208" rx="8" ry="10" fill="#B43E28" fillOpacity="0.18" />
              <line x1="402" y1="186" x2="402" y2="198" />
              <ellipse cx="402" cy="208" rx="8" ry="10" fill="#B43E28" fillOpacity="0.18" />
            </g>
          </g>
        )}

        {stopId === 3 && (
          <g stroke="#0E3A7E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="256" y="76" width="128" height="166" fill="#FFFFFF" strokeWidth="2" />
            <rect x="284" y="56" width="72" height="20" fill="#FFFFFF" strokeWidth="1.8" />
            <line x1="320" y1="38" x2="320" y2="56" strokeWidth="1.8" />
            <line x1="276" y1="76" x2="276" y2="242" strokeOpacity="0.4" strokeWidth="1.4" />
            <line x1="364" y1="76" x2="364" y2="242" strokeOpacity="0.4" strokeWidth="1.4" />

            <rect x="92" y="130" width="164" height="112" fill="#FFFFFF" strokeWidth="1.8" />
            <rect x="384" y="130" width="164" height="112" fill="#FFFFFF" strokeWidth="1.8" />

            {[116, 152, 188, 220].map((x) => (
              <g key={x}>
                <rect x={x} y="148" width="20" height="34" fill="#0E3A7E" fillOpacity="0.1" strokeWidth="1.3" />
                <rect x={x} y="196" width="20" height="30" fill="#0E3A7E" fillOpacity="0.06" strokeWidth="1.3" />
              </g>
            ))}
            {[404, 438, 472, 506].map((x) => (
              <g key={x}>
                <rect x={x} y="148" width="20" height="34" fill="#0E3A7E" fillOpacity="0.1" strokeWidth="1.3" />
                <rect x={x} y="196" width="20" height="30" fill="#0E3A7E" fillOpacity="0.06" strokeWidth="1.3" />
              </g>
            ))}

            <circle cx="320" cy="116" r="18" fill="#0E3A7E" fillOpacity="0.08" strokeWidth="1.6" />
            <text x="320" y="120" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="Bricolage Grotesque, sans-serif" fill="#0E3A7E" stroke="none">
              1924
            </text>
            <rect x="294" y="176" width="52" height="66" fill="#0E3A7E" fillOpacity="0.09" strokeWidth="1.6" />
            <line x1="320" y1="176" x2="320" y2="242" strokeWidth="1.4" />
          </g>
        )}

        {stopId === 4 && (
          <g stroke="#0E3A7E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="114" y="114" width="412" height="128" fill="#FFFFFF" strokeWidth="1.8" />
            <path d="M 96 114 L 320 72 L 544 114 Z" fill="#0E3A7E" fillOpacity="0.08" strokeWidth="2" />
            <line x1="114" y1="136" x2="526" y2="136" strokeWidth="1.3" strokeOpacity="0.45" />

            {[138, 210, 282, 354, 426].map((x) => (
              <path
                key={x}
                d={`M ${x} 242 L ${x} 182 A 28 28 0 0 1 ${x + 56} 182 L ${x + 56} 242`}
                fill="#0E3A7E"
                fillOpacity="0.06"
                strokeWidth="1.5"
              />
            ))}

            <g stroke="#B43E28" strokeWidth="1.6">
              <ellipse cx="166" cy="232" rx="18" ry="8" fill="#B43E28" fillOpacity="0.16" />
              <ellipse cx="238" cy="232" rx="18" ry="8" fill="#B43E28" fillOpacity="0.16" />
              <ellipse cx="454" cy="232" rx="18" ry="8" fill="#B43E28" fillOpacity="0.16" />
            </g>

            <path d="M 272 158 L 368 158 L 378 174 L 262 174 Z" fill="#FFFFFF" strokeWidth="1.5" />
          </g>
        )}

        {stopId === 5 && (
          <g stroke="#0E3A7E" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 54 228 Q 94 218 134 228 T 214 228 T 294 228 T 374 228 T 454 228 T 534 228 T 594 228" strokeOpacity="0.42" strokeWidth="1.6" />
            <path d="M 74 240 Q 114 232 154 240 T 234 240 T 314 240 T 394 240 T 474 240 T 554 240" strokeOpacity="0.28" strokeWidth="1.2" />

            <rect x="88" y="170" width="180" height="54" fill="#FFFFFF" strokeWidth="1.8" />
            <path d="M 78 170 L 178 136 L 278 170 Z" fill="#0E3A7E" fillOpacity="0.08" strokeWidth="1.8" />
            <line x1="88" y1="224" x2="365" y2="224" strokeWidth="2.4" />

            <path d="M 326 224 L 336 96 L 366 96 L 376 224 Z" fill="#FFFFFF" strokeWidth="2" />
            <rect x="334" y="78" width="34" height="18" fill="#B43E28" fillOpacity="0.2" stroke="#B43E28" strokeWidth="1.6" />
            <path d="M 330 78 L 351 60 L 372 78 Z" fill="#0E3A7E" fillOpacity="0.16" strokeWidth="1.6" />
            <line x1="376" y1="87" x2="432" y2="72" stroke="#B43E28" strokeOpacity="0.5" strokeDasharray="4 4" strokeWidth="1.5" />
            <line x1="376" y1="87" x2="436" y2="98" stroke="#B43E28" strokeOpacity="0.5" strokeDasharray="4 4" strokeWidth="1.5" />

            <path d="M 432 212 Q 486 228 546 212 L 534 194 L 444 194 Z" fill="#FFFFFF" strokeWidth="1.8" />
            <line x1="488" y1="194" x2="488" y2="102" strokeWidth="1.8" />
            <path d="M 488 112 L 542 180 L 488 180 Z" fill="#0E3A7E" fillOpacity="0.1" strokeWidth="1.5" />
            <path d="M 484 124 L 444 180 L 484 180 Z" fill="#0E3A7E" fillOpacity="0.05" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
};
