import React from 'react';
import {MouthViseme2D, type Viseme} from './MouthViseme2D';

export interface Timmy2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  viseme: Viseme;
  blink: boolean;
  shocked?: boolean;
  happy?: boolean;
  bounceY?: number;
  squashY?: number;
  torsoLeanDeg?: number;
  leftArmDeg?: number;
  rightArmDeg?: number;
  headTiltDeg?: number;
  eyeLookX?: number;
  eyeLookY?: number;
}

/**
 * Locked Phase 3 2D Vector Puppet for Timmy (CHAR-03):
 * - Shortest (~3.0 heads tall), warm off-white skin (#FFF9F2 / #EFE6DA directional shadow)
 * - 3 subtle tan freckles (#9E7855) on each cheek, tousled sandy-brown hair (#B68D5C)
 * - Bright green pullover hoodie (#1FA84F) with white drawstrings + khaki rolled chinos (#C2A679) + green sneakers
 */
export const Timmy2D: React.FC<Timmy2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  viseme,
  blink,
  shocked = false,
  happy = false,
  bounceY = 0,
  squashY = 1,
  torsoLeanDeg = 0,
  leftArmDeg = 6,
  rightArmDeg = -6,
  headTiltDeg = 0,
  eyeLookX = 0,
  eyeLookY = 0,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      <ellipse cx={12} cy={4} rx={64} ry={13} fill="#12161E" opacity={0.38} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* LEGS — Khaki Rolled Chinos (#C2A679) + Green Sneakers (#1FA84F) */}
        {[-21, 21].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, -138)`}>
            <path d="M -15 0 L -14 114 L 14 114 L 15 0 Z" fill="#C2A679" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-16} y={98} width={32} height={16} rx={4} fill="#9E7B56" stroke={ink} strokeWidth={4.5} />
            <path
              d={idx === 0 ? 'M -15 113 L 14 113 L 17 137 L -35 137 Q -42 128 -33 121 Z' : 'M -14 113 L 15 113 L 33 121 Q 42 128 35 137 L -17 137 Z'}
              fill="#1FA84F"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d={idx === 0 ? 'M -15 118 Q -32 122 -36 131 L -13 131 Z' : 'M 15 118 Q 32 122 36 131 L 13 131 Z'}
              fill="#FFFFFF"
              stroke={ink}
              strokeWidth={3.5}
            />
            <path d={idx === 0 ? 'M -37 131 L 18 131 L 18 138 L -34 138 Z' : 'M -18 131 L 37 131 L 34 138 L -18 138 Z'} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
          </g>
        ))}

        {/* TORSO — Bright Green Pullover Hoodie (#1FA84F) */}
        <g transform={`translate(0, -135) rotate(${torsoLeanDeg})`}>
          {/* Left Arm */}
          <g transform={`translate(-46, -118) rotate(${leftArmDeg})`}>
            <path d="M -12 -8 C -20 22 -20 60 -13 88 L 13 88 C 16 60 16 22 12 -8 Z" fill="#1FA84F" stroke={ink} strokeWidth={5.2} strokeLinejoin="round" />
            <rect x={-15} y={80} width={30} height={14} rx={5} fill="#16823B" stroke={ink} strokeWidth={4.5} />
            <path d="M -12 94 C -16 108 -10 120 1 120 C 12 120 17 108 12 94 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
          </g>

          <path
            d="M -46 -132 Q 0 -144 46 -132 L 50 -14 Q 50 4 36 6 L -36 6 Q -50 4 -50 -14 Z"
            fill="#1FA84F"
            stroke={ink}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <rect x={-48} y={-14} width={96} height={18} rx={6} fill="#16823B" stroke={ink} strokeWidth={5} />
          <path d="M -30 -60 L 30 -60 L 36 -14 L -36 -14 Z" fill="#1FA84F" stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M -36 -134 Q 0 -114 36 -134 Q 44 -124 38 -108 Q 0 -94 -38 -108 Q -44 -124 -36 -134 Z" fill="#1FA84F" stroke={ink} strokeWidth={5} strokeLinejoin="round" />

          {/* White Drawstrings */}
          <path d="M -10 -110 Q -12 -86 -8 -66" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <path d="M -10 -110 Q -12 -86 -8 -66" fill="none" stroke="#FFFFFF" strokeWidth={4.8} strokeLinecap="round" />
          <path d="M 12 -110 Q 14 -86 10 -66" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <path d="M 12 -110 Q 14 -86 10 -66" fill="none" stroke="#FFFFFF" strokeWidth={4.8} strokeLinecap="round" />

          {/* Right Arm */}
          <g transform={`translate(46, -118) rotate(${rightArmDeg})`}>
            <path d="M -12 -8 C -16 22 -16 60 -13 88 L 13 88 C 20 60 20 22 12 -8 Z" fill="#1FA84F" stroke={ink} strokeWidth={5.2} strokeLinejoin="round" />
            <rect x={-15} y={80} width={30} height={14} rx={5} fill="#16823B" stroke={ink} strokeWidth={4.5} />
            <path d="M -12 94 C -17 108 -12 120 -1 120 C 10 120 16 108 12 94 Z" fill={skin} stroke={ink} strokeWidth={4.5} />
          </g>

          {/* Neck */}
          <rect x={-12} y={-148} width={24} height={20} fill={skin} stroke={ink} strokeWidth={5} />

          {/* HEAD — Soft Round Youthful Head + Sandy Shaggy Hair (#B68D5C) + 3 Cheek Freckles! */}
          <g transform={`translate(0, -210) rotate(${headTiltDeg})`}>
            <circle cx={-66} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <circle cx={66} cy={12} r={13} fill={skin} stroke={ink} strokeWidth={5} />
            <circle cx={0} cy={0} r={67} fill={skin} stroke={ink} strokeWidth={5.5} />
            <path d="M 16 63 C 44 54 61 32 64 -4 C 60 24 44 48 16 63 Z" fill={skinShade} />
            <circle cx={0} cy={0} r={67} fill="none" stroke={ink} strokeWidth={5.5} />

            {/* Shaggy Sandy-Brown Hair (#B68D5C) */}
            <path
              d="M -67 -8 C -76 -48 -52 -82 -16 -86 L -4 -94 L 8 -84 C 42 -84 72 -58 67 -8 L 58 -14 L 46 -34 L 28 -24 L 18 -38 L -2 -26 L -14 -40 L -34 -26 L -50 -36 L -59 -14 Z"
              fill="#B68D5C"
              stroke={ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path d="M -38 -64 Q -6 -76 26 -64" fill="none" stroke="#CEA57A" strokeWidth={4} strokeLinecap="round" />

            {/* Face Group */}
            <g transform={`translate(${eyeLookX}, ${eyeLookY})`}>
              {/* 3 Freckles on each cheek (#9E7855) */}
              {[-42, -33, -25].map((fx, i) => (
                <circle key={`fl-${i}`} cx={fx} cy={18 + (i === 1 ? 6 : 0)} r={2.4} fill="#9E7855" />
              ))}
              {[25, 33, 42].map((fx, i) => (
                <circle key={`fr-${i}`} cx={fx} cy={18 + (i === 1 ? 6 : 0)} r={2.4} fill="#9E7855" />
              ))}

              {/* Eyes */}
              {shocked ? (
                <>
                  <circle cx={-21} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                  <circle cx={-21} cy={2} r={4} fill={ink} />
                  <circle cx={21} cy={2} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
                  <circle cx={21} cy={2} r={4} fill={ink} />
                </>
              ) : blink ? (
                <>
                  <path d="M -30 3 Q -21 8 -12 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
                  <path d="M 12 3 Q 21 8 30 3" fill="none" stroke={ink} strokeWidth={4.8} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx={-21} cy={2} rx={6.8} ry={10.2} fill={ink} />
                  <circle cx={-23} cy={-2} r={2.4} fill="#FFFFFF" />
                  <ellipse cx={21} cy={2} rx={6.8} ry={10.2} fill={ink} />
                  <circle cx={19} cy={-2} r={2.4} fill="#FFFFFF" />
                </>
              )}

              {/* Innocent Soft Eyebrows */}
              <path
                d={`M -34 ${shocked ? -24 : -15} Q -21 ${shocked ? -32 : -22} -9 ${shocked ? -24 : -15}`}
                fill="none"
                stroke={ink}
                strokeWidth={7.5}
                strokeLinecap="round"
              />
              <path
                d={`M 9 ${shocked ? -24 : -15} Q 21 ${shocked ? -32 : -22} 34 ${shocked ? -24 : -15}`}
                fill="none"
                stroke={ink}
                strokeWidth={7.5}
                strokeLinecap="round"
              />

              <MouthViseme2D cx={0} cy={34} viseme={viseme} restingMode={happy ? 'smile' : 'smile'} shocked={shocked} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
