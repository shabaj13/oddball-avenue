import React from 'react';
import {MouthViseme2D, type Viseme} from './MouthViseme2D';

export interface MrZero2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  viseme: Viseme;
  blink: boolean;
  shocked?: boolean;
  handsInPockets?: boolean;
  bounceY?: number;
  squashY?: number;
  headTiltDeg?: number;
  rightBrowLift?: number;
}

/**
 * Locked Phase 3 2D Vector Puppet for Mr. Zero (CHAR-06):
 * - Tallest cast silhouette (~3.5 heads tall)
 * - Knee-length obsidian black trench coat (#18191C) with popped collar, crisp white shirt, crimson red necktie (#D61F26)
 * - Immaculately slicked-back dark hair (#23262B), calm calculating brows, rare wide-eyed shocked face
 */
export const MrZero2D: React.FC<MrZero2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  viseme,
  blink,
  shocked = false,
  handsInPockets = true,
  bounceY = 0,
  squashY = 1,
  headTiltDeg = 0,
  rightBrowLift = 0,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      <ellipse cx={12} cy={4} rx={72} ry={14} fill="#12161E" opacity={0.40} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* LEGS — Graphite Dress Trousers (#3A3D42) + Black Oxfords */}
        {[-21, 21].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, -168)`}>
            <path d="M -15 0 L -14 146 L 14 146 L 15 0 Z" fill="#3A3D42" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <path
              d={idx === 0 ? 'M -15 144 L 14 144 L 16 168 L -36 168 Q -42 158 -32 150 Z' : 'M -14 144 L 15 144 L 32 150 Q 42 158 36 168 L -16 168 Z'}
              fill="#1E2025"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* TORSO — Knee-Length Obsidian Trench Coat (#18191C) + White Shirt + Crimson Tie (#D61F26) */}
        <g transform="translate(0, -166)">
          {/* Trench Coat Skirt down to knees */}
          <path d="M -52 -142 L 52 -142 L 58 68 L -58 68 Z" fill="#18191C" stroke={ink} strokeWidth={5.5} strokeLinejoin="round" />
          {/* Dark charcoal inner lapel trim */}
          <polygon points="-24,-142 24,-142 14,4 -14,4" fill="#3A3D42" stroke={ink} strokeWidth={4} />
          {/* Crisp White Dress Shirt */}
          <polygon points="-18,-142 18,-142 0,-38" fill="#FFFFFF" stroke={ink} strokeWidth={4} />
          {/* Signature Crimson Red Necktie (#D61F26) */}
          <polygon points="-5,-136 5,-136 10,-48 0,-28 -10,-48" fill="#D61F26" stroke={ink} strokeWidth={3.5} />
          <polygon points="-7,-142 7,-142 5,-130 -5,-130" fill="#D61F26" stroke={ink} strokeWidth={3.5} />

          {/* Popped Trench Coat Collar */}
          <polygon points="-24,-142 -42,-162 -36,-118 -18,-126" fill="#2B2E34" stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
          <polygon points="24,-142 42,-162 36,-118 18,-126" fill="#2B2E34" stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />

          {/* Arms (Either tucked calmly in pockets OR reaching out for tie/remote) */}
          {handsInPockets ? (
            <>
              <path d="M -50 -132 Q -68 -70 -44 -20 L -32 -28 Q -48 -72 -38 -122 Z" fill="#18191C" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
              <path d="M 50 -132 Q 68 -70 44 -20 L 32 -28 Q 48 -72 38 -122 Z" fill="#18191C" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            </>
          ) : (
            <>
              <g transform="translate(-50, -128) rotate(12)">
                <path d="M -12 -6 L -14 96 L 14 96 L 14 -6 Z" fill="#18191C" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
                <path d="M -12 98 C -15 112 -9 124 1 124 C 11 124 16 112 12 98 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
              </g>
              <g transform="translate(50, -128) rotate(-22)">
                <path d="M -14 -6 L -14 96 L 14 96 L 12 -6 Z" fill="#18191C" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
                <path d="M -12 98 C -16 112 -11 124 -1 124 C 9 124 15 112 12 98 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
              </g>
            </>
          )}

          <rect x={-12} y={-162} width={24} height={22} fill={skin} stroke={ink} strokeWidth={5} />

          {/* HEAD — Slicked-Back Hair (#23262B) + Calculating Brows */}
          <g transform={`translate(0, -228) rotate(${headTiltDeg})`}>
            <circle cx={-63} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <circle cx={63} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill={skin} stroke={ink} strokeWidth={5.5} />
            <path d="M 16 64 C 42 54 57 32 59 -4 C 55 24 41 48 16 64 Z" fill={skinShade} />
            <ellipse cx={0} cy={0} rx={62} ry={69} fill="none" stroke={ink} strokeWidth={5.5} />

            {/* Immaculately Slicked-Back Dark Hair */}
            <path
              d="M -62 -12 C -64 -60 -32 -80 0 -78 C 32 -80 64 -60 62 -12 L 54 -28 C 42 -48 12 -46 0 -36 C -12 -46 -42 -48 -54 -28 Z"
              fill="#23262B"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path d="M -38 -62 Q 0 -72 38 -62" fill="none" stroke="#434A54" strokeWidth={4} strokeLinecap="round" />

            {shocked ? (
              <>
                <circle cx={-20} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                <circle cx={-20} cy={2} r={4} fill={ink} />
                <circle cx={20} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                <circle cx={20} cy={2} r={4} fill={ink} />
              </>
            ) : blink ? (
              <>
                <path d="M -29 3 Q -20 8 -11 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
                <path d="M 11 3 Q 20 8 29 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={-20} cy={3} rx={6.5} ry={8.2} fill={ink} />
                <circle cx={-22} cy={0} r={2.1} fill="#FFFFFF" />
                <ellipse cx={20} cy={3} rx={6.5} ry={8.2} fill={ink} />
                <circle cx={18} cy={0} r={2.1} fill="#FFFFFF" />
              </>
            )}

            {/* Flat Calculating Eyebrows (or sky-high when shocked!) */}
            <path
              d={`M -34 ${shocked ? -26 : -14} L -7 ${shocked ? -32 : -14}`}
              fill="none"
              stroke={ink}
              strokeWidth={8}
              strokeLinecap="round"
            />
            <path
              d={`M 7 ${shocked ? -32 : -14 - rightBrowLift * 0.4} L 34 ${shocked ? -26 : -14 - rightBrowLift}`}
              fill="none"
              stroke={ink}
              strokeWidth={8}
              strokeLinecap="round"
            />

            <MouthViseme2D cx={0} cy={35} viseme={viseme} restingMode="calm" shocked={shocked} />
          </g>
        </g>
      </g>
    </g>
  );
};
