import React from 'react';
import {MouthViseme2D, type Viseme} from './MouthViseme2D';

export interface Bobby2DProps {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  strokeScale?: number;
  viseme: Viseme;
  blink?: boolean;
  shocked?: boolean;
  bounceY?: number;
  squashY?: number;
  torsoLeanDeg?: number;
  pointArmAngleDeg?: number;
  fistArmAngleDeg?: number;
  stringSwingDeg?: number;
  capJitterDeg?: number;
  browPressPx?: number;
  angerTicksOpacity?: number;
  eyeLookX?: number;
}

/**
 * Locked Phase 3 / V4 2D Vector Puppet for Bobby Brown (CHAR-02):
 * - ~3.25 heads tall, boxier sturdy squarish-round jaw silhouette
 * - Warm off-white skin (#FFF9F2 / #EFE6DA directional shadow)
 * - Vivid red pullover hoodie (#E62E2D) with white drawstrings + orange backward cap (#F27D16)
 * - Dark cuffed pants (#2F353B) + red-and-white sneakers
 */
export const Bobby2D: React.FC<Bobby2DProps> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  strokeScale = 1,
  viseme,
  blink = false,
  shocked = false,
  bounceY = 0,
  squashY = 1,
  torsoLeanDeg = 0,
  pointArmAngleDeg = 72,
  fistArmAngleDeg = 10,
  stringSwingDeg = 0,
  capJitterDeg = 0,
  browPressPx = 4,
  angerTicksOpacity = 0,
  eyeLookX = 4,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const sw = (base: number) => Math.max(2.0, base * strokeScale);
  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      <ellipse cx={16} cy={4} rx={76} ry={15} fill="#12161E" opacity={0.42} />
      <ellipse cx={8} cy={2} rx={52} ry={8} fill="#0B0E14" opacity={0.35} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* === BACK / LEFT LEG === */}
        <g transform="translate(18, -148)">
          <path d="M -14 0 L -11 118 L 16 118 L 14 0 Z" fill="#262B30" stroke={ink} strokeWidth={sw(5)} strokeLinejoin="round" />
          <rect x={-14} y={102} width={33} height={18} rx={4} fill="#5C6775" stroke={ink} strokeWidth={sw(4.5)} />
          <path
            d="M -12 119 L 15 119 L 36 131 Q 44 139 36 146 L -14 146 Q -18 134 -12 119 Z"
            fill="#E62E2D"
            stroke={ink}
            strokeWidth={sw(5)}
            strokeLinejoin="round"
          />
          <path d="M 16 124 Q 34 128 38 140 L 14 140 Q 12 130 16 124 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(3.5)} />
          <path d="M -14 139 L 39 139 Q 39 147 33 147 L -13 147 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
          <line x1={3} y1={124} x2={12} y2={124} stroke="#FFFFFF" strokeWidth={sw(4)} strokeLinecap="round" />
          <line x1={4} y1={130} x2={13} y2={130} stroke="#FFFFFF" strokeWidth={sw(4)} strokeLinecap="round" />
        </g>

        {/* === FRONT / RIGHT LEG === */}
        <g transform="translate(-22, -148)">
          <path d="M -15 0 L -13 118 L 16 118 L 15 0 Z" fill="#2F353B" stroke={ink} strokeWidth={sw(5)} strokeLinejoin="round" />
          <rect x={-16} y={102} width={35} height={18} rx={4} fill="#6D7A8A" stroke={ink} strokeWidth={sw(4.5)} />
          <path
            d="M -14 119 L 15 119 L 38 131 Q 46 140 38 147 L -15 147 Q -20 135 -14 119 Z"
            fill="#E62E2D"
            stroke={ink}
            strokeWidth={sw(5)}
            strokeLinejoin="round"
          />
          <path d="M 16 124 Q 35 129 39 141 L 14 141 Q 12 130 16 124 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(3.5)} />
          <path d="M -15 140 L 40 140 Q 40 148 34 148 L -14 148 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
          <line x1={2} y1={124} x2={12} y2={124} stroke="#FFFFFF" strokeWidth={sw(4)} strokeLinecap="round" />
          <line x1={3} y1={130} x2={13} y2={130} stroke="#FFFFFF" strokeWidth={sw(4)} strokeLinecap="round" />
        </g>

        {/* === UPPER BODY (HIP PIVOT AT -145) === */}
        <g transform={`translate(0, -145) rotate(${torsoLeanDeg})`}>
          {/* FAR ARM (Pointing / gesturing) */}
          <g transform={`translate(34, -126) rotate(${pointArmAngleDeg})`}>
            <path
              d="M -12 -10 Q 34 -14 82 -6 L 82 20 Q 34 16 -12 16 Z"
              fill="#C81A12"
              stroke={ink}
              strokeWidth={sw(5)}
              strokeLinejoin="round"
            />
            <rect x={72} y={-8} width={16} height={30} rx={5} fill="#C81A12" stroke={ink} strokeWidth={sw(4.5)} />
            <g transform="translate(90, 6)">
              <path
                d="M -4 -11 C 8 -14 18 -10 44 -9 C 49 -9 50 -1 44 0 L 18 1 C 22 7 18 14 10 14 L -3 13 C -9 10 -9 -7 -4 -11 Z"
                fill={skin}
                stroke={ink}
                strokeWidth={sw(4.5)}
                strokeLinejoin="round"
              />
              <path d="M 10 2 Q 16 4 14 9" fill="none" stroke={ink} strokeWidth={sw(3)} strokeLinecap="round" />
            </g>
          </g>

          {/* TORSO — Vivid Red Pullover Hoodie (#E62E2D) */}
          <path
            d="M -52 -142 Q 0 -155 52 -142 L 56 -14 Q 56 4 40 6 L -40 6 Q -56 4 -56 -14 Z"
            fill="#E62E2D"
            stroke={ink}
            strokeWidth={sw(5.5)}
            strokeLinejoin="round"
          />
          <path d="M -50 -138 L -34 -138 L -38 -10 L -52 -14 Z" fill="#B81912" opacity={0.48} />
          <rect x={-54} y={-14} width={108} height={20} rx={6} fill="#E62E2D" stroke={ink} strokeWidth={sw(5)} />
          <path d="M -34 -66 L 36 -66 L 42 -14 L -40 -14 Z" fill="#E62E2D" stroke={ink} strokeWidth={sw(4.5)} strokeLinejoin="round" />
          <path
            d="M -40 -145 Q 0 -122 40 -145 Q 50 -134 42 -116 Q 0 -100 -42 -116 Q -50 -134 -40 -145 Z"
            fill="#E62E2D"
            stroke={ink}
            strokeWidth={sw(5)}
            strokeLinejoin="round"
          />
          <path d="M -18 -130 Q 0 -118 18 -130 Q 0 -138 -18 -130 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(3.5)} />

          {/* White Drawstrings */}
          <g transform={`translate(-8, -118) rotate(${stringSwingDeg})`}>
            <path d="M 0 0 Q -3 26 2 50" fill="none" stroke={ink} strokeWidth={sw(9.5)} strokeLinecap="round" />
            <path d="M 0 0 Q -3 26 2 50" fill="none" stroke="#FFFFFF" strokeWidth={sw(5)} strokeLinecap="round" />
          </g>
          <g transform={`translate(18, -118) rotate(${stringSwingDeg * 1.15})`}>
            <path d="M 0 0 Q 2 24 0 46" fill="none" stroke={ink} strokeWidth={sw(9.5)} strokeLinecap="round" />
            <path d="M 0 0 Q 2 24 0 46" fill="none" stroke="#FFFFFF" strokeWidth={sw(5)} strokeLinecap="round" />
          </g>

          {/* NEAR ARM */}
          <g transform={`translate(-48, -124) rotate(${fistArmAngleDeg})`}>
            <path
              d="M -12 -10 C -22 25 -22 65 -14 96 L 14 96 C 17 64 17 25 13 -10 Q 0 -18 -12 -10 Z"
              fill="#E62E2D"
              stroke={ink}
              strokeWidth={sw(5.5)}
              strokeLinejoin="round"
            />
            <rect x={-16} y={88} width={32} height={15} rx={5} fill="#E62E2D" stroke={ink} strokeWidth={sw(4.5)} />
            <path
              d="M -14 103 C -20 116 -14 132 0 132 C 14 132 20 118 15 103 Z"
              fill={skin}
              stroke={ink}
              strokeWidth={sw(4.8)}
              strokeLinejoin="round"
            />
            <path d="M -8 118 Q 0 123 8 118" fill="none" stroke={ink} strokeWidth={sw(3)} strokeLinecap="round" />
          </g>

          {/* NECK */}
          <rect x={-14} y={-158} width={32} height={22} fill={skin} stroke={ink} strokeWidth={sw(5)} />
          <path d="M -11 -156 Q 2 -144 15 -156" fill={skinShade} />

          {/* === HEAD GROUP === */}
          <g transform="translate(10, -216)">
            <circle cx={-74} cy={12} r={14} fill={skin} stroke={ink} strokeWidth={sw(5)} />
            <path d="M -78 8 Q -71 12 -77 18" fill="none" stroke={ink} strokeWidth={sw(3.2)} strokeLinecap="round" />

            <path
              d="M -76 -4 C -76 -50 -44 -64 0 -64 C 46 -64 76 -48 76 -4 C 76 38 56 58 2 58 C -54 58 -76 38 -76 -4 Z"
              fill={skin}
              stroke={ink}
              strokeWidth={sw(5.5)}
              strokeLinejoin="round"
            />
            <path d="M 10 55 C 46 53 71 34 73 -2 C 72 24 52 46 10 55 Z" fill={skinShade} />
            <path
              d="M -76 -4 C -76 -50 -44 -64 0 -64 C 46 -64 76 -48 76 -4 C 76 38 56 58 2 58 C -54 58 -76 38 -76 -4 Z"
              fill="none"
              stroke={ink}
              strokeWidth={sw(5.5)}
            />

            <path d="M -74 -16 Q -62 -5 -66 8 L -75 2 Z" fill="#4A3528" stroke={ink} strokeWidth={sw(4)} />
            <path d="M 71 -18 Q 62 -5 67 8 L 75 2 Z" fill="#4A3528" stroke={ink} strokeWidth={sw(4)} />

            {/* Backwards Orange Cap (#F27D16) */}
            <g transform={`rotate(${capJitterDeg})`}>
              <path
                d="M -70 -24 Q -114 -16 -124 -2 Q -105 6 -66 -10 Z"
                fill="#D9620F"
                stroke={ink}
                strokeWidth={sw(5)}
                strokeLinejoin="round"
              />
              <path
                d="M -74 -22 C -74 -76 74 -76 74 -22 Q 48 -34 30 -32 L 28 -52 Q 4 -60 -24 -50 L -26 -32 Q -50 -32 -74 -22 Z"
                fill="#F27D16"
                stroke={ink}
                strokeWidth={sw(5.5)}
                strokeLinejoin="round"
              />
              <path d="M -20 -65 Q -44 -49 -48 -28" fill="none" stroke={ink} strokeWidth={sw(3)} />
              <path d="M 24 -64 Q 44 -49 48 -28" fill="none" stroke={ink} strokeWidth={sw(3)} />
              <ellipse cx={0} cy={-71} rx={8.5} ry={4.5} fill="#F27D16" stroke={ink} strokeWidth={sw(4)} />
              <path
                d="M -26 -34 L -30 -53 L -13 -44 L -6 -60 L 6 -46 L 22 -56 L 26 -34 Z"
                fill="#4A3528"
                stroke={ink}
                strokeWidth={sw(4.2)}
                strokeLinejoin="round"
              />
              <rect x={-28} y={-38} width={56} height={11} rx={5} fill="#F27D16" stroke={ink} strokeWidth={sw(4)} />
              <circle cx={-10} cy={-32.5} r={1.8} fill={ink} />
              <circle cx={0} cy={-32.5} r={1.8} fill={ink} />
              <circle cx={10} cy={-32.5} r={1.8} fill={ink} />
            </g>

            {angerTicksOpacity > 0.05 && (
              <g opacity={angerTicksOpacity} transform="translate(-56, -40)" stroke={ink} strokeWidth={sw(3.8)} strokeLinecap="round" fill="none">
                <path d="M -6 -10 Q -2 -2 -10 2" />
                <path d="M 6 -10 Q 2 -2 10 2" />
                <path d="M -6 10 Q -2 4 -10 6" />
              </g>
            )}

            {/* Face Group */}
            <g transform={`translate(${eyeLookX}, 0)`}>
              {shocked ? (
                <>
                  <circle cx={-23} cy={1} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
                  <circle cx={-23} cy={1} r={4.2} fill={ink} />
                  <circle cx={27} cy={1} r={14} fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
                  <circle cx={27} cy={1} r={4.2} fill={ink} />
                </>
              ) : blink ? (
                <>
                  <path d="M -36 2 Q -23 8 -10 2" fill="none" stroke={ink} strokeWidth={sw(5)} strokeLinecap="round" />
                  <path d="M 14 2 Q 27 8 40 2" fill="none" stroke={ink} strokeWidth={sw(5)} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx={-23} cy={1} rx={8.8} ry={12.5} fill={ink} />
                  <circle cx={-25.5} cy={-4} r={3} fill="#FFFFFF" />
                  <ellipse cx={27} cy={1} rx={8.8} ry={12.5} fill={ink} />
                  <circle cx={24.5} cy={-4} r={3} fill="#FFFFFF" />
                </>
              )}

              {shocked ? (
                <>
                  <path d="M -41 -22 Q -25 -32 -10 -22" fill="none" stroke={ink} strokeWidth={sw(8.5)} strokeLinecap="round" />
                  <path d="M 12 -22 Q 27 -32 43 -22" fill="none" stroke={ink} strokeWidth={sw(8.5)} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path
                    d={`M -43 ${-22 + browPressPx * 0.4} L -7 ${-9 + browPressPx}`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={sw(9.2)}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M 45 ${-22 + browPressPx * 0.4} L 9 ${-9 + browPressPx}`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={sw(9.2)}
                    strokeLinecap="round"
                  />
                  <path d={`M -4 ${-6 + browPressPx} L -2 ${1 + browPressPx}`} stroke={ink} strokeWidth={sw(3)} strokeLinecap="round" />
                  <path d={`M 5 ${-6 + browPressPx} L 3 ${1 + browPressPx}`} stroke={ink} strokeWidth={sw(3)} strokeLinecap="round" />
                </>
              )}

              <g transform="translate(2, 31) scale(1.18)">
                <MouthViseme2D cx={0} cy={0} viseme={viseme} restingMode="frown" shocked={shocked} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
