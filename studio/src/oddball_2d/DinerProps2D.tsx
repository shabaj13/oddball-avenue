import React from 'react';

/**
 * Reusable 2D Vector Props for Odd Corner Diner & Act 1 ("SHORT-02" / S01E01):
 * - RetroVendingMachine2D (with dangling stuck foil chip bag)
 * - RichiePurpleCar2D (glossy #6A28C6 sports coupe w/ gold rims + lock chirp flash)
 * - CyanCrumbChip2D (glowing toast-shaped stabilizer chip)
 * - DinerCoffeeMug2D & NewspaperWrap2D
 */
export const RetroVendingMachine2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  shakeX?: number;
  shakeDeg?: number;
}> = ({x, y, scale = 1, shakeX = 0, shakeDeg = 0}) => {
  const ink = '#111111';
  return (
    <g transform={`translate(${x + shakeX}, ${y}) rotate(${shakeDeg}) scale(${scale})`}>
      {/* Ground shadow */}
      <ellipse cx={0} cy={8} rx={95} ry={16} fill="#12161E" opacity={0.32} />
      {/* Cabinet */}
      <rect x={-90} y={-340} width={180} height={340} rx={14} fill="#D92929" stroke={ink} strokeWidth={5} />
      <rect x={-76} y={-324} width={152} height={18} rx={5} fill="#FFD60A" stroke={ink} strokeWidth={3} />
      <text x={0} y={-310} textAnchor="middle" fill="#111111" fontFamily="Arial Black, sans-serif" fontSize={13} letterSpacing={1.2}>
        SNACK-O-MATIC
      </text>
      {/* Glass display */}
      <rect x={-72} y={-295} width={112} height={185} rx={8} fill="#1F2E3D" stroke={ink} strokeWidth={4} />
      {/* Shelves + snacks */}
      {[-245, -195, -145].map((sy, r) => (
        <g key={r}>
          <line x1={-66} y1={sy} x2={34} y2={sy} stroke="#8FA2B5" strokeWidth={3.5} />
          {[-48, -18, 12].map((sx, c) =>
            r === 2 && c === 1 ? null : (
              <rect
                key={c}
                x={sx - 10}
                y={sy - 32}
                width={20}
                height={28}
                rx={4}
                fill={['#FF6B00', '#1FA84F', '#0077E6'][c]}
                stroke={ink}
                strokeWidth={2.5}
              />
            ),
          )}
        </g>
      ))}
      {/* STUCK FOIL CHIP BAG hanging crookedly by ONE corner! */}
      <g transform="translate(-14, -142) rotate(24)">
        <rect x={-12} y={-4} width={24} height={34} rx={4} fill="#FF8A00" stroke={ink} strokeWidth={3} />
        <line x1={-7} y1={8} x2={7} y2={8} stroke="#FFD60A" strokeWidth={4} strokeLinecap="round" />
      </g>
      {/* Glass diagonal glare */}
      <polygon points="-64,-286 -36,-286 -64,-165" fill="#FFFFFF" opacity={0.18} />
      {/* Coin keypad */}
      <rect x={46} y={-275} width={30} height={88} rx={5} fill="#465260" stroke={ink} strokeWidth={3} />
      <rect x={54} y={-264} width={14} height={18} rx={2} fill="#111111" />
      <circle cx={61} cy={-224} r={5} fill="#00E676" />
      {/* Push flap */}
      <rect x={-70} y={-88} width={140} height={62} rx={8} fill="#262E38" stroke={ink} strokeWidth={4} />
      <rect x={-56} y={-76} width={112} height={16} rx={4} fill="#6B7785" />
    </g>
  );
};

export const RichiePurpleCar2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  chirpFlash?: boolean;
}> = ({x, y, scale = 1, rotationDeg = 0, chirpFlash = false}) => {
  const ink = '#111111';
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}>
      {/* Tight wheel contact shadows */}
      <ellipse cx={-66} cy={38} rx={36} ry={10} fill="#10151E" opacity={0.55} />
      <ellipse cx={66} cy={38} rx={36} ry={10} fill="#10151E" opacity={0.55} />
      {/* Glossy Purple Sports Coupe (#6A28C6) */}
      <path
        d="M -118 22 L -112 -8 Q -104 -20 -66 -22 L -36 -54 Q -10 -62 32 -54 L 68 -20 L 112 -14 Q 124 -8 122 18 Q 120 30 104 30 L -106 30 Q -120 30 -118 22 Z"
        fill="#6A28C6"
        stroke={ink}
        strokeWidth={4.8}
        strokeLinejoin="round"
      />
      {/* Cabin windows */}
      <path d="M -52 -20 L -28 -47 Q 2 -53 26 -46 L 56 -20 Z" fill="#89DCED" stroke={ink} strokeWidth={3.5} />
      <line x1={2} y1={-49} x2={2} y2={-20} stroke={ink} strokeWidth={3.5} />
      {/* Chrome body trim + hood shine */}
      <line x1={-105} y1={4} x2={114} y2={4} stroke="#D5DCE4" strokeWidth={3.5} />
      <path d="M 60 -12 L 106 -7" stroke="#A674F2" strokeWidth={4} strokeLinecap="round" />
      {/* Headlight + taillight */}
      <ellipse cx={112} cy={-2} rx={9} ry={7} fill="#FFF2A6" stroke={ink} strokeWidth={2.5} />
      <rect x={-118} y={-4} width={10} height={12} rx={3} fill="#FF3D3D" stroke={ink} strokeWidth={2.5} />
      {/* Gold Luxury Rims */}
      {[-66, 66].map((wx, i) => (
        <g key={i} transform={`translate(${wx}, 26)`}>
          <circle cx={0} cy={0} r={22} fill="#1E222B" stroke={ink} strokeWidth={4} />
          <circle cx={0} cy={0} r={12} fill="#F2B705" stroke={ink} strokeWidth={2.8} />
          <circle cx={0} cy={0} r={4} fill="#111111" />
        </g>
      ))}
      {/* Lock-chirp star burst */}
      {chirpFlash && (
        <polygon
          points="114,-36 122,-12 146,-4 122,4 114,28 106,4 82,-4 106,-12"
          fill="#FFF275"
          stroke={ink}
          strokeWidth={2.2}
        />
      )}
    </g>
  );
};

export const CyanCrumbChip2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  glowPulse?: number;
}> = ({x, y, scale = 1, glowPulse = 0.85}) => {
  const ink = '#111111';
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx={0} cy={0} r={34 + glowPulse * 10} fill="#00E5FF" opacity={0.35 + glowPulse * 0.28} />
      {/* Toast-shaped glowing cyan core */}
      <path
        d="M -14 18 L -14 -4 Q -20 -16 -10 -20 Q 0 -24 10 -20 Q 20 -16 14 -4 L 14 18 Z"
        fill="#4FF4FF"
        stroke={ink}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={-2} r={5} fill="#FFFFFF" />
      <path d="M -7 8 L 0 4 L 7 8" fill="none" stroke="#F2B705" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

export const DinerCoffeeMug2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  steamPhase?: number;
}> = ({x, y, scale = 1, steamPhase = 0}) => {
  const ink = '#111111';
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M 14 -14 Q 26 -14 26 -4 Q 26 6 14 6" fill="none" stroke={ink} strokeWidth={4} />
      <rect x={-16} y={-20} width={30} height={34} rx={5} fill="#FFFDF7" stroke={ink} strokeWidth={4} />
      <ellipse cx={-1} cy={-20} rx={15} ry={4.5} fill="#6F4423" stroke={ink} strokeWidth={3} />
      <path
        d={`M -6 ${-28 - (steamPhase % 10)} Q 0 ${-36 - (steamPhase % 10)} -4 ${-44 - (steamPhase % 10)}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.8}
        strokeLinecap="round"
        opacity={0.65}
      />
    </g>
  );
};

/**
 * Foreground Cherry-Red Corner Booth + White Formica Diner Table so Jack & Lexi sit BEHIND the table!
 */
export const DinerBoothTableForeground2D: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
}> = ({x = 420, y = 1175, scale = 1}) => {
  const line = '#1F242D';
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Booth side arms */}
      <rect x={-290} y={-65} width={78} height={195} rx={20} fill="#D92929" stroke={line} strokeWidth={4.5} />
      <rect x={212} y={-65} width={78} height={195} rx={20} fill="#D92929" stroke={line} strokeWidth={4.5} />
      {/* Pedestal base */}
      <rect x={-20} y={24} width={40} height={106} fill="#8D99A8" stroke={line} strokeWidth={4} />
      <ellipse cx={0} cy={130} rx={88} ry={18} fill="#6F7A87" stroke={line} strokeWidth={4} />
      {/* Table top */}
      <rect x={-225} y={0} width={450} height={28} rx={12} fill="#F4EDE0" stroke={line} strokeWidth={4.5} />
      <line x1={-220} y1={14} x2={220} y2={14} stroke="#C8D1DA" strokeWidth={5} />
    </g>
  );
};
