import React from 'react';
import {MouthViseme2D, type Viseme} from './MouthViseme2D';

export interface Lexi2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  viseme: Viseme;
  blink: boolean;
  shocked?: boolean;
  hipHand?: boolean;
  smartwatchCheck?: boolean;
  bounceY?: number;
  squashY?: number;
  headTiltDeg?: number;
  rightBrowLift?: number;
  eyeLookX?: number;
}

/**
 * Locked Phase 3 2D Vector Puppet for Lexi (CHAR-05):
 * - High black ponytail (#1A1A1F) with purple tie (#6E1FA8) + swept side-bangs
 * - Plum purple open bomber jacket (#6E1FA8) over dark top w/ white undershirt hem peek
 * - Dark rolled-cuff slim jeans (#2D303A) + purple sneakers + black square smartwatch on RIGHT wrist
 */
export const Lexi2D: React.FC<Lexi2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  viseme,
  blink,
  shocked = false,
  hipHand = true,
  smartwatchCheck = false,
  bounceY = 0,
  squashY = 1,
  headTiltDeg = 0,
  rightBrowLift = 0,
  eyeLookX = 0,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      <ellipse cx={12} cy={4} rx={62} ry={13} fill="#12161E" opacity={0.38} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* LEGS — Slim Dark Cuffed Jeans (#2D303A) + Purple Sneakers (#6E1FA8) */}
        {[-19, 19].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, -146)`}>
            <path d="M -13 0 L -12 122 L 12 122 L 13 0 Z" fill="#2D303A" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-14} y={106} width={28} height={16} rx={4} fill="#6F7C8C" stroke={ink} strokeWidth={4.5} />
            <path
              d={idx === 0 ? 'M -13 121 L 12 121 L 15 145 L -34 145 Q -41 136 -32 129 Z' : 'M -12 121 L 13 121 L 32 129 Q 41 136 34 145 L -15 145 Z'}
              fill="#6E1FA8"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path d={idx === 0 ? 'M -13 126 Q -30 130 -34 139 L -11 139 Z' : 'M 13 126 Q 30 130 34 139 L 11 139 Z'} fill="#FFFFFF" stroke={ink} strokeWidth={3.5} />
            <path d={idx === 0 ? 'M -35 139 L 16 139 L 16 146 L -32 146 Z' : 'M -16 139 L 35 139 L 32 146 L -16 146 Z'} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
          </g>
        ))}

        {/* TORSO — Plum Purple Bomber Jacket (#6E1FA8) over Dark Charcoal Tee w/ White Hem */}
        <g transform="translate(0, -144)">
          {/* RIGHT ARM (Viewer's left — wears black square smartwatch!) */}
          {!smartwatchCheck && (
            <g transform="translate(-44, -120) rotate(4)">
              <path d="M -11 -6 L -13 88 L 13 88 L 14 -6 Z" fill="#6E1FA8" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
              <rect x={-14} y={80} width={28} height={14} rx={5} fill="#4E157A" stroke={ink} strokeWidth={4.5} />
              <rect x={-15} y={76} width={14} height={16} rx={3} fill="#2B2E34" stroke={ink} strokeWidth={3.5} />
              <path d="M -11 94 C -15 108 -9 120 1 120 C 11 120 16 108 11 94 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
            </g>
          )}

          {/* Dark tee + thin white undershirt hem */}
          <path d="M -32 -136 L 32 -136 L 32 2 L -32 2 Z" fill="#2B2E34" stroke={ink} strokeWidth={5} />
          <rect x={-30} y={-2} width={60} height={8} fill="#FFFFFF" stroke={ink} strokeWidth={3.5} />

          {/* Plum Bomber Jacket Panels */}
          <path d="M -46 -128 Q -30 -140 -12 -136 L -14 4 L -44 4 Q -50 -10 -46 -128 Z" fill="#6E1FA8" stroke={ink} strokeWidth={5.2} strokeLinejoin="round" />
          <path d="M 12 -136 Q 30 -140 46 -128 Q 50 -10 44 4 L 14 4 Z" fill="#6E1FA8" stroke={ink} strokeWidth={5.2} strokeLinejoin="round" />
          <rect x={-46} y={-10} width={32} height={14} rx={4} fill="#4E157A" stroke={ink} strokeWidth={4.5} />
          <rect x={14} y={-10} width={32} height={14} rx={4} fill="#4E157A" stroke={ink} strokeWidth={4.5} />

          {/* Foreground Bent Arm Checking Smartwatch */}
          {smartwatchCheck && (
            <g>
              <path
                d="M -44 -120 Q -62 -68 -26 -58 L 8 -70 Q 16 -76 8 -88 L -24 -80 Q -36 -94 -30 -120 Z"
                fill="#6E1FA8"
                stroke={ink}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <rect x={-6} y={-88} width={16} height={22} rx={4} fill="#4E157A" stroke={ink} strokeWidth={4} transform="rotate(-14, 2, -77)" />
              <rect x={4} y={-90} width={15} height={18} rx={3} fill="#2B2E34" stroke={ink} strokeWidth={3.5} />
              <rect x={7} y={-87} width={9} height={11} rx={2} fill="#00E5FF" />
              <circle cx={26} cy={-78} r={12} fill={skin} stroke={ink} strokeWidth={4.5} />
            </g>
          )}

          {/* LEFT ARM (Confident hand on hip by default!) */}
          {hipHand ? (
            <g>
              <path d="M 44 -120 Q 68 -84 48 -46 L 34 -54 Q 48 -82 34 -112 Z" fill="#6E1FA8" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={40} cy={-48} r={12} fill={skin} stroke={ink} strokeWidth={4.5} />
            </g>
          ) : (
            <g transform="translate(44, -120) rotate(-4)">
              <path d="M -14 -6 L -13 88 L 13 88 L 11 -6 Z" fill="#6E1FA8" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
              <rect x={-14} y={80} width={28} height={14} rx={5} fill="#4E157A" stroke={ink} strokeWidth={4.5} />
              <path d="M -11 94 C -16 108 -11 120 -1 120 C 9 120 15 108 11 94 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
            </g>
          )}

          {/* Neck */}
          <rect x={-11} y={-152} width={22} height={20} fill={skin} stroke={ink} strokeWidth={5} />

          {/* HEAD — High Ponytail w/ Purple Hair Tie (#1A1A1F + #6E1FA8) + Side Bangs */}
          <g transform={`translate(0, -214) rotate(${headTiltDeg})`}>
            {/* High Ponytail Sweep behind head */}
            <path
              d="M -10 -66 C -54 -96 -92 -42 -80 28 C -64 14 -58 -8 -54 -28 C -36 -56 -16 -56 -10 -66 Z"
              fill="#1A1A1F"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <ellipse cx={-2} cy={-74} rx={22} ry={14} fill="#1A1A1F" stroke={ink} strokeWidth={5} />
            <ellipse cx={-2} cy={-66} rx={16} ry={7} fill="#6E1FA8" stroke={ink} strokeWidth={4} />

            <circle cx={-63} cy={12} r={12.5} fill={skin} stroke={ink} strokeWidth={5} />
            <circle cx={63} cy={12} r={12.5} fill={skin} stroke={ink} strokeWidth={5} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill={skin} stroke={ink} strokeWidth={5.5} />
            <path d="M 16 64 C 42 54 57 32 59 -4 C 55 24 41 48 16 64 Z" fill={skinShade} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill="none" stroke={ink} strokeWidth={5.5} />

            {/* Swept Side-Bangs */}
            <path
              d="M -62 -10 C -62 -56 -28 -72 4 -72 C 34 -72 62 -54 62 -10 L 52 -20 C 42 -42 20 -48 -4 -44 Q -32 -38 -52 -18 Z"
              fill="#1A1A1F"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />

            <g transform={`translate(${eyeLookX}, 0)`}>
              {shocked ? (
                <>
                  <circle cx={-20} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                  <circle cx={-20} cy={2} r={4} fill={ink} />
                  <circle cx={20} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                  <circle cx={20} cy={2} r={4} fill={ink} />
                </>
              ) : blink ? (
                <>
                  <path d="M -28 3 Q -20 8 -12 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
                  <path d="M 12 3 Q 20 8 28 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx={-20} cy={2} rx={6.5} ry={10} fill={ink} />
                  <circle cx={-22} cy={-2} r={2.3} fill="#FFFFFF" />
                  <ellipse cx={20} cy={2} rx={6.5} ry={10} fill={ink} />
                  <circle cx={18} cy={-2} r={2.3} fill="#FFFFFF" />
                </>
              )}

              <path d="M -33 -16 Q -20 -22 -7 -16" fill="none" stroke={ink} strokeWidth={7.8} strokeLinecap="round" />
              <path d={`M 7 ${-16 - rightBrowLift * 0.6} Q 20 ${-24 - rightBrowLift} 33 ${-17 - rightBrowLift * 0.7}`} fill="none" stroke={ink} strokeWidth={7.8} strokeLinecap="round" />

              <MouthViseme2D cx={0} cy={34} viseme={viseme} restingMode="smirk" shocked={shocked} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
