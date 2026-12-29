import React from 'react';

/**
 * Isolated 2D Vector Props for Oddball Avenue S01E01 ("The Toaster Heist"):
 * - Jack's Vintage Chrome Toaster (with dangling cord + 2-prong US plug + toast slots + optional towel sash)
 * - Mr. Zero's Glowing Mystery Toaster (disco cyan/magenta/gold pulse, lever click, energy aura)
 */
export const ChromeToaster2D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  glowing?: boolean;
  glowColor?: string;
  towelWrapped?: boolean;
  leverDown?: boolean;
  glowPulse?: number; // 0..1
}> = ({
  x,
  y,
  scale = 1,
  rotationDeg = 0,
  glowing = false,
  glowColor = '#38D1E6',
  towelWrapped = false,
  leverDown = false,
  glowPulse = 0.8,
}) => {
  const ink = '#111111';
  const leverY = leverDown ? 6 : -14;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}>
      {/* Energy aura when glowing! */}
      {glowing && (
        <ellipse
          cx={0}
          cy={-10}
          rx={66 + glowPulse * 18}
          ry={52 + glowPulse * 14}
          fill={glowColor}
          opacity={0.30 + glowPulse * 0.28}
        />
      )}

      {/* Dangling Power Cord + US 2-Prong Plug (makes it 100% unmistakably a toaster!) */}
      <path
        d="M -28 24 Q -46 44 -26 60 Q -8 72 -18 88"
        fill="none"
        stroke={ink}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      <g transform="translate(-18, 90) rotate(18)">
        <rect x={-7} y={-4} width={14} height={11} rx={3} fill="#2B2E34" stroke={ink} strokeWidth={3} />
        <line x1={-3.5} y1={7} x2={-3.5} y2={15} stroke="#D5DCE4" strokeWidth={3} strokeLinecap="round" />
        <line x1={3.5} y1={7} x2={3.5} y2={15} stroke="#D5DCE4" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* Toaster Rubber Feet */}
      <rect x={-35} y={22} width={12} height={7} rx={3} fill="#1A1A1A" stroke={ink} strokeWidth={2.5} />
      <rect x={23} y={22} width={12} height={7} rx={3} fill="#1A1A1A" stroke={ink} strokeWidth={2.5} />

      {/* Chrome body (classic rounded retro silhouette) */}
      <path
        d="M -42 18 L -40 -22 Q -40 -38 -22 -38 L 22 -38 Q 40 -38 40 -22 L 42 18 Q 42 25 32 25 L -32 25 Q -42 25 -42 18 Z"
        fill={glowing ? '#CFEBF2' : '#D2DAE3'}
        stroke={ink}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Specular shine band */}
      <path d="M -28 -30 L -14 -30 L -19 16 L -33 16 Z" fill="#FFFFFF" opacity={0.65} />

      {/* Top Toast Slots (3/4 angled view clearly visible on top crown!) */}
      <rect x={-26} y={-34} width={20} height={7} rx={3.5} fill={glowing ? glowColor : '#1A1A1A'} stroke={ink} strokeWidth={2.5} />
      <rect x={6} y={-34} width={20} height={7} rx={3.5} fill={glowing ? glowColor : '#1A1A1A'} stroke={ink} strokeWidth={2.5} />

      {/* Side Lever Track + Handle */}
      <line x1={43} y1={-16} x2={43} y2={12} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <rect x={39} y={leverY} width={15} height={9} rx={3.5} fill="#2B2E34" stroke={ink} strokeWidth={3} />

      {/* Front Dial + Indicator Light */}
      <circle cx={-20} cy={6} r={8.5} fill={glowing ? glowColor : '#4A505A'} stroke={ink} strokeWidth={3} />
      <circle cx={20} cy={6} r={4} fill={glowing ? '#FFD60A' : '#E62E2D'} stroke={ink} strokeWidth={2.2} />

      {/* Half-slipped Cream Dish Towel (only drapes the bottom-left corner so chrome slots/lever/cord stay obvious!) */}
      {towelWrapped && (
        <g>
          <path
            d="M -44 2 Q -26 10 -4 6 Q 6 18 -4 28 L -42 26 Z"
            fill="#F4E8D6"
            stroke={ink}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <line x1={-36} y1={14} x2={-12} y2={16} stroke="#0077E6" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={-36} y1={21} x2={-14} y2={22} stroke="#FF6B00" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
