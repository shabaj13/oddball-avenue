import React from 'react';
import {MouthViseme, type Viseme} from './MouthViseme';

export interface JackProps {
  x: number;
  y: number;
  scale?: number;
  strokeScale?: number; // 1 / camScale compensation during close-up zoom so outlines stay crisp!
  viseme: Viseme;
  blink: boolean;
  bounceY: number;
  squashY: number;
  headSquashY?: number;
  torsoLeanDeg: number;
  headTiltDeg: number;
  rightBrowLiftPx: number;
  leftBrowLiftPx: number;
  shrugArmDeg: number;
  shrugElbowDeg: number;
  eyeLookX?: number;
  eyeLookY?: number;
}

/**
 * Articulated 2D vector puppet rig for Jack Miller (CHAR-01) - v3 Upgrade.
 * - Warm off-white skin (#FFF9F2 / #E6DDD1 cel shadow)
 * - Leaner oval head silhouette distinct from Bobby's stockier jaw
 * - Thicker, bolder expressive eyebrows + eye catchlight highlights
 * - Unified seamless left-shoulder/arm shrug silhouette (no detached joint seams!)
 * - Stroke-weight compensation for close-up zoom consistency
 */
export const JackPuppet: React.FC<JackProps> = ({
  x,
  y,
  scale = 1,
  strokeScale = 1,
  viseme,
  blink,
  bounceY,
  squashY,
  headSquashY = 1,
  torsoLeanDeg,
  headTiltDeg,
  rightBrowLiftPx,
  leftBrowLiftPx,
  shrugArmDeg,
  shrugElbowDeg,
  eyeLookX = -3,
  eyeLookY = 0,
}) => {
  const ink = '#111111';
  const skin = '#FFF9F2';
  const skinShade = '#EFE6DA';
  const sw = (base: number) => Math.max(2.0, base * strokeScale);

  const squashX = 1 / Math.sqrt(Math.max(0.85, squashY));
  const headSquashX = 1 / Math.sqrt(Math.max(0.9, headSquashY));

  // Compute smooth unified shrug forearm endpoint inside torso coords
  const shX = -46;
  const shY = -124;
  const a1 = ((90 + shrugArmDeg) * Math.PI) / 180;
  const a2 = ((90 + shrugArmDeg + shrugElbowDeg) * Math.PI) / 180;
  const uLen = 54;
  const fLen = 50;
  const elbX = shX + Math.cos(a1) * uLen;
  const elbY = shY + Math.sin(a1) * uLen;
  const wstX = elbX + Math.cos(a2) * fLen;
  const wstY = elbY + Math.sin(a2) * fLen;

  // Normal vectors for clean unified sleeve thickness
  const n1x = -Math.sin(a1);
  const n1y = Math.cos(a1);
  const n2x = -Math.sin(a2);
  const n2y = Math.cos(a2);
  const r = 13.5;

  const shrugSleevePath = [
    `M ${shX + n1x * r} ${shY + n1y * r}`,
    `Q ${elbX + (n1x + n2x) * 0.5 * (r * 1.15)} ${elbY + (n1y + n2y) * 0.5 * (r * 1.15)} ${wstX + n2x * r} ${wstY + n2y * r}`,
    `L ${wstX - n2x * r} ${wstY - n2y * r}`,
    `Q ${elbX - (n1x + n2x) * 0.5 * (r * 1.05)} ${elbY - (n1y + n2y) * 0.5 * (r * 1.05)} ${shX - n1x * r} ${shY - n1y * r}`,
    `Q ${shX} ${shY - 18} ${shX + n1x * r} ${shY + n1y * r} Z`,
  ].join(' ');

  const wristDeg = shrugArmDeg + shrugElbowDeg;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Unified ground contact shadow (sun top-left -> shadow down-right) */}
      <ellipse cx={16} cy={4} rx={72} ry={14} fill="#12161E" opacity={0.42} />
      <ellipse cx={8} cy={2} rx={48} ry={8} fill="#0B0E14" opacity={0.34} />

      <g transform={`translate(0, ${bounceY}) scale(${squashX}, ${squashY})`}>
        {/* === LEFT LEG === */}
        <g transform="translate(-21, -152)">
          <path d="M -15 0 L -14 128 L 14 128 L 13 0 Z" fill="#3B4248" stroke={ink} strokeWidth={sw(5)} strokeLinejoin="round" />
          <path
            d="M -14 126 L 13 126 L 16 151 L -36 151 Q -44 142 -34 134 Z"
            fill="#0077E6"
            stroke={ink}
            strokeWidth={sw(5)}
            strokeLinejoin="round"
          />
          <path d="M -15 131 Q -33 135 -37 145 L -13 145 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(3.5)} />
          <path d="M -38 145 L 17 145 L 17 152 L -35 152 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
          <line x1={-11} y1={131} x2={-2} y2={131} stroke="#FFFFFF" strokeWidth={sw(3.8)} strokeLinecap="round" />
          <line x1={-12} y1={137} x2={-3} y2={137} stroke="#FFFFFF" strokeWidth={sw(3.8)} strokeLinecap="round" />
        </g>

        {/* === RIGHT LEG === */}
        <g transform="translate(21, -152)">
          <path d="M -13 0 L -14 128 L 14 128 L 15 0 Z" fill="#3B4248" stroke={ink} strokeWidth={sw(5)} strokeLinejoin="round" />
          <path
            d="M -13 126 L 14 126 L 34 134 Q 44 142 36 151 L -16 151 Z"
            fill="#0077E6"
            stroke={ink}
            strokeWidth={sw(5)}
            strokeLinejoin="round"
          />
          <path d="M 15 131 Q 33 135 37 145 L 13 145 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(3.5)} />
          <path d="M -17 145 L 38 145 L 35 152 L -17 152 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw(4)} />
          <line x1={2} y1={131} x2={11} y2={131} stroke="#FFFFFF" strokeWidth={sw(3.8)} strokeLinecap="round" />
          <line x1={3} y1={137} x2={12} y2={137} stroke="#FFFFFF" strokeWidth={sw(3.8)} strokeLinecap="round" />
        </g>

        {/* === UPPER BODY (HIP PIVOT AT -148) === */}
        <g transform={`translate(0, -148) rotate(${torsoLeanDeg})`}>
          {/* UNIFIED SEAMLESS LEFT ARM (shrugs smoothly with zero detached joint!) */}
          <g>
            {/* Shrug hand at wrist */}
            <g transform={`translate(${wstX}, ${wstY}) rotate(${wristDeg})`}>
              <path
                d="M -13 6 C -19 18 -15 34 -3 34 C 9 34 17 24 15 6 Z"
                fill={skin}
                stroke={ink}
                strokeWidth={sw(4.5)}
              />
              <path d="M -8 16 L -8 27 M -1 18 L -1 29 M 6 16 L 6 26" stroke={ink} strokeWidth={sw(2.8)} strokeLinecap="round" />
              <rect x={-16} y={-6} width={32} height={14} rx={5} fill="#0077E6" stroke={ink} strokeWidth={sw(4.5)} />
            </g>
            {/* Continuous single-path curved sleeve */}
            <path d={shrugSleevePath} fill="#0077E6" stroke={ink} strokeWidth={sw(5.2)} strokeLinejoin="round" />
          </g>

          {/* TORSO — Bright Orange Crew Tee (#FF6B00) under Open Blue Zip Jacket (#0077E6) */}
          <path d="M -35 -144 L 35 -144 L 35 4 L -35 4 Z" fill="#FF6B00" stroke={ink} strokeWidth={sw(5)} />
          <path d="M -15 -144 Q 0 -128 15 -144" fill="none" stroke={ink} strokeWidth={sw(4)} />
          {/* Left jacket panel (merges cleanly into shrug shoulder!) */}
          <path
            d="M -50 -132 Q -36 -148 -14 -144 L -16 6 L -48 6 Q -54 -10 -50 -132 Z"
            fill="#0077E6"
            stroke={ink}
            strokeWidth={sw(5.4)}
            strokeLinejoin="round"
          />
          {/* Cover shoulder seam so shrug arm blends smoothly into jacket silhouette */}
          <path d="M -51 -132 Q -46 -118 -46 -110" fill="none" stroke="#0077E6" strokeWidth={sw(8)} strokeLinecap="round" />
          {/* Right jacket panel */}
          <path
            d="M 14 -144 Q 36 -148 50 -132 Q 54 -10 48 6 L 16 6 Z"
            fill="#0077E6"
            stroke={ink}
            strokeWidth={sw(5.4)}
            strokeLinejoin="round"
          />
          <rect x={-18} y={-136} width={6} height={140} fill="#C8D1DA" stroke={ink} strokeWidth={sw(2.8)} />
          <rect x={12} y={-136} width={6} height={140} fill="#C8D1DA" stroke={ink} strokeWidth={sw(2.8)} />
          <path d="M -18 4 L -22 15 L -14 15 Z" fill="#C8D1DA" stroke={ink} strokeWidth={sw(2.5)} />
          <path d="M -34 -144 Q -24 -126 -14 -138" fill="none" stroke={ink} strokeWidth={sw(4.5)} strokeLinecap="round" />
          <path d="M 34 -144 Q 24 -126 14 -138" fill="none" stroke={ink} strokeWidth={sw(4.5)} strokeLinecap="round" />
          <line x1={-39} y1={-56} x2={-26} y2={-36} stroke={ink} strokeWidth={sw(4.2)} strokeLinecap="round" />
          <line x1={39} y1={-56} x2={26} y2={-36} stroke={ink} strokeWidth={sw(4.2)} strokeLinecap="round" />

          {/* RIGHT ARM (Relaxed resting hand, seamless shoulder) */}
          <g transform={`translate(46, -124) rotate(${-shrugArmDeg * 0.2})`}>
            <path
              d="M -13 -8 Q 0 -18 14 -8 L 15 94 L -14 94 Z"
              fill="#0077E6"
              stroke={ink}
              strokeWidth={sw(5.2)}
              strokeLinejoin="round"
            />
            <rect x={-16} y={86} width={32} height={15} rx={5} fill="#0077E6" stroke={ink} strokeWidth={sw(4.5)} />
            <path
              d="M -13 101 C -16 116 -10 130 1 130 C 13 130 18 116 13 101 Z"
              fill={skin}
              stroke={ink}
              strokeWidth={sw(4.5)}
            />
            <path d="M -5 112 L -5 123 M 3 112 L 3 123" stroke={ink} strokeWidth={sw(2.8)} strokeLinecap="round" />
          </g>

          {/* SLIMMER NECK */}
          <rect x={-12} y={-160} width={24} height={22} fill={skin} stroke={ink} strokeWidth={sw(5)} />
          <path d="M -10 -158 Q 0 -145 10 -158" fill={skinShade} />

          {/* === HEAD GROUP (TALLER NARROW OVAL + TAPERED CHIN, CLEAN CHIN SHADOW — NO BEARD!) === */}
          <g transform={`translate(0, -232) rotate(${headTiltDeg}) scale(${headSquashX}, ${headSquashY})`}>
            <circle cx={-58} cy={12} r={12.5} fill={skin} stroke={ink} strokeWidth={sw(5)} />
            <circle cx={58} cy={12} r={12.5} fill={skin} stroke={ink} strokeWidth={sw(5)} />

            {/* Narrower, Taller Tapered-Jaw Head (rx=57, ry=77) distinct from Bobby's broad square head */}
            <path
              d="M -58 -8 C -58 -60 -34 -78 0 -78 C 34 -78 58 -60 58 -8 C 58 44 36 74 0 74 C -36 74 -58 44 -58 -8 Z"
              fill={skin}
              stroke={ink}
              strokeWidth={sw(5.5)}
              strokeLinejoin="round"
            />
            {/* Subtle directional lower-right edge highlight/shadow only (never wraps across chin like stubble!) */}
            <path
              d="M 16 69 C 42 58 55 34 56 -6 C 53 26 42 54 16 69 Z"
              fill={skinShade}
            />
            <path
              d="M -58 -8 C -58 -60 -34 -78 0 -78 C 34 -78 58 -60 58 -8 C 58 44 36 74 0 74 C -36 74 -58 44 -58 -8 Z"
              fill="none"
              stroke={ink}
              strokeWidth={sw(5.5)}
            />

            {/* Taller Tousled Swept Dark Brown Hair (#4A3525) */}
            <path
              d="M -58 -12 C -66 -68 -30 -96 6 -94 C 34 -96 44 -106 50 -86 C 64 -80 68 -46 58 -12 L 50 -18 C 48 -42 36 -52 22 -48 L 6 -38 L 11 -52 L -13 -40 L -9 -52 C -29 -55 -44 -44 -51 -18 Z"
              fill="#4A3525"
              stroke={ink}
              strokeWidth={sw(5.2)}
              strokeLinejoin="round"
            />
            <path d="M -34 -74 Q -6 -86 22 -74" fill="none" stroke="#6B4E38" strokeWidth={sw(4)} strokeLinecap="round" />

            {/* Face Group: Sleek relaxed oval eyes with white catchlights + bolder sarcastic eyebrows */}
            <g transform={`translate(${eyeLookX}, ${eyeLookY})`}>
              {blink ? (
                <>
                  <path d="M -27 3 Q -19 8 -11 3" fill="none" stroke={ink} strokeWidth={sw(4.8)} strokeLinecap="round" />
                  <path d="M 11 3 Q 19 8 27 3" fill="none" stroke={ink} strokeWidth={sw(4.8)} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx={-18} cy={2} rx={6.4} ry={9.8} fill={ink} />
                  <circle cx={-20} cy={-2.5} r={2.3} fill="#FFFFFF" />
                  <ellipse cx={20} cy={2} rx={6.4} ry={9.8} fill={ink} />
                  <circle cx={18} cy={-2.5} r={2.3} fill="#FFFFFF" />
                </>
              )}

              {/* Bigger, thicker expressive sarcastic eyebrows */}
              <path
                d={`M -34 ${-15 - leftBrowLiftPx} Q -19 ${-21 - leftBrowLiftPx} -6 ${-15 - leftBrowLiftPx * 0.7}`}
                fill="none"
                stroke={ink}
                strokeWidth={sw(9.2)}
                strokeLinecap="round"
              />
              <path
                d={`M 7 ${-16 - rightBrowLiftPx * 0.65} Q 21 ${-28 - rightBrowLiftPx} 35 ${-17 - rightBrowLiftPx * 0.8}`}
                fill="none"
                stroke={ink}
                strokeWidth={sw(9.5)}
                strokeLinecap="round"
              />

              {/* Dynamic Lip-Sync Viseme Mouth */}
              <g transform="translate(1, 36) scale(1.06)">
                <MouthViseme cx={0} cy={0} viseme={viseme} restingMode="smirk" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};
