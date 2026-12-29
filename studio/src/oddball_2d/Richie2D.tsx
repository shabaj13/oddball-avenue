import React from 'react';
import {MouthViseme2D, type Viseme} from './MouthViseme2D';

export interface Richie2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  viseme: Viseme;
  shocked?: boolean; // Shades FLIP UP onto forehead revealing wide white shock eyes!
  bounceY?: number;
  squashY?: number;
  headTiltDeg?: number;
}

/**
 * Locked Phase 3 2D Vector Puppet for Richie Rich (CHAR-04):
 * - Royal purple tailored suit (#6A28C6) + crisp open-collar white shirt (NO tie)
 * - Chunky gold medallion chain (#F2B705) + gold left-wrist watch + black dress shoes
 * - Sleek combed dark hair (#141414) + black/gold sunglasses (flip UP in shocked mode!)
 */
export const Richie2D: React.FC<Richie2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  viseme,
  shocked = false,
  bounceY = 0,
  squashY = 1,
  headTiltDeg = 0,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      <ellipse cx={12} cy={4} rx={68} ry={14} fill="#12161E" opacity={0.38} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* LEGS — Tailored Royal Purple Suit Trousers (#6A28C6) + Black Dress Shoes */}
        {[-21, 21].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, -156)`}>
            <path d="M -15 0 L -14 134 L 14 134 L 15 0 Z" fill="#6A28C6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <path
              d={idx === 0 ? 'M -15 132 L 14 132 L 16 156 L -36 156 Q -42 146 -32 138 Z' : 'M -14 132 L 15 132 L 32 138 Q 42 146 36 156 L -16 156 Z'}
              fill="#242830"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* TORSO — Tailored Royal Purple Suit Jacket (#6A28C6) + Open White Shirt + Gold Medallion */}
        <g transform="translate(0, -154)">
          <g transform="translate(-48, -126) rotate(4)">
            <path d="M -12 -6 L -14 96 L 14 96 L 14 -6 Z" fill="#6A28C6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-12} y={90} width={24} height={8} fill="#FFFFFF" stroke={ink} strokeWidth={3.5} />
            <path d="M -12 98 C -15 112 -9 124 1 124 C 11 124 16 112 12 98 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
          </g>

          {/* Right Arm + Gold Wristwatch on LEFT wrist (viewer's right) */}
          <g transform="translate(48, -126) rotate(-4)">
            <path d="M -14 -6 L -14 96 L 14 96 L 12 -6 Z" fill="#6A28C6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-12} y={90} width={24} height={8} fill="#FFFFFF" stroke={ink} strokeWidth={3.5} />
            <rect x={-13} y={84} width={26} height={10} rx={3} fill="#F2B705" stroke={ink} strokeWidth={3.5} />
            <path d="M -12 98 C -16 112 -11 124 -1 124 C 9 124 15 112 12 98 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
          </g>

          {/* Suit Jacket + Open White Collar */}
          <path d="M -48 -138 Q 0 -148 48 -138 L 50 6 L -50 6 Z" fill="#6A28C6" stroke={ink} strokeWidth={5.5} strokeLinejoin="round" />
          <polygon points="-24,-138 24,-138 0,-68" fill="#FFFFFF" stroke={ink} strokeWidth={4.5} />
          {/* Notched Lapels */}
          <polygon points="-24,-138 -36,-116 -14,-90 0,-68" fill="#4E1B96" stroke={ink} strokeWidth={4} />
          <polygon points="24,-138 36,-116 14,-90 0,-68" fill="#4E1B96" stroke={ink} strokeWidth={4} />

          {/* Chunky Gold Medallion Chain (#F2B705) */}
          <path d="M -22 -132 Q 0 -76 22 -132" fill="none" stroke={ink} strokeWidth={11} strokeLinecap="round" />
          <path d="M -22 -132 Q 0 -76 22 -132" fill="none" stroke="#F2B705" strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={-78} r={17} fill="#F2B705" stroke={ink} strokeWidth={4.2} />

          <rect x={-12} y={-158} width={24} height={22} fill={skin} stroke={ink} strokeWidth={5} />

          {/* HEAD — Sleek Combed Dark Pomp (#141414) + Flip-Up Sunglasses */}
          <g transform={`translate(0, -224) rotate(${headTiltDeg})`}>
            <circle cx={-63} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <circle cx={63} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill={skin} stroke={ink} strokeWidth={5.5} />
            <path d="M 16 64 C 42 54 57 32 59 -4 C 55 24 41 48 16 64 Z" fill={skinShade} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill="none" stroke={ink} strokeWidth={5.5} />

            {/* Sleek Combed Dark Hair */}
            <path
              d="M -62 -10 C -66 -62 -30 -84 10 -82 C 36 -82 54 -90 60 -70 C 66 -54 66 -32 62 -10 L 52 -24 C 38 -42 -12 -46 -52 -24 Z"
              fill="#141414"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />

            {/* Shock Eyes OR Sunglasses! */}
            {shocked ? (
              <>
                <circle cx={-20} cy={6} r={15} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                <circle cx={-20} cy={6} r={4} fill={ink} />
                <circle cx={20} cy={6} r={15} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                <circle cx={20} cy={6} r={4} fill={ink} />
                {/* Sunglasses FLIPPED UP onto forehead! */}
                <g transform="translate(0, -34)">
                  <rect x={-48} y={-12} width={42} height={24} rx={7} fill="#111111" stroke="#F2B705" strokeWidth={3} />
                  <rect x={6} y={-12} width={42} height={24} rx={7} fill="#111111" stroke="#F2B705" strokeWidth={3} />
                  <line x1={-6} y1={-4} x2={6} y2={-4} stroke="#F2B705" strokeWidth={4} />
                </g>
              </>
            ) : (
              <g>
                <line x1={-58} y1={-4} x2={58} y2={-4} stroke="#F2B705" strokeWidth={4} />
                <rect x={-50} y={-12} width={44} height={27} rx={8} fill="#111111" stroke={ink} strokeWidth={3.5} />
                <rect x={6} y={-12} width={44} height={27} rx={8} fill="#111111" stroke={ink} strokeWidth={3.5} />
                <line x1={-6} y1={-4} x2={6} y2={-4} stroke={ink} strokeWidth={5} />
              </g>
            )}

            {/* Thick Eyebrows cleanly above sunglasses */}
            <path d={`M -37 ${shocked ? -52 : -22} Q -22 ${shocked ? -60 : -28} -8 ${shocked ? -52 : -22}`} fill="none" stroke={ink} strokeWidth={8} strokeLinecap="round" />
            <path d={`M 8 ${shocked ? -52 : -22} Q 22 ${shocked ? -60 : -28} 37 ${shocked ? -52 : -22}`} fill="none" stroke={ink} strokeWidth={8} strokeLinecap="round" />

            <MouthViseme2D cx={0} cy={35} viseme={viseme} restingMode="smirk" shocked={shocked} />
          </g>
        </g>
      </g>
    </g>
  );
};
