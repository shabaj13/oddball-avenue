import React from 'react';
import {RichiePurpleCar2D} from '../DinerProps2D';

export interface CornerDinerBgVertical2DProps {
  frame: number;
  flickerDim?: number; // 0..0.55 when glowing crumb chip flickers diner lights!
  dimFactor?: number;  // 0..0.35 for tight solo CUs
  camScale?: number;
  showCrookedCar?: boolean;
  carSlideProgress?: number; // 0..1 pulls Richie's purple car across two yellow spaces!
  chirpFlash?: boolean;
  showBoothForeground?: boolean;
}

/**
 * Native 9:16 Portrait 2D Vector Background Rig for ENV-06: Odd Corner Diner (1080x1920).
 * - Warm retro diner interior: cream walls, teal wood paneling, red vinyl accents, checkered floor
 * - Panoramic front window overlooking Oddball Ave (ODD GOODS across street + two yellow parking stalls!)
 * - Hanging pendant lamps that visibly flicker during Timmy's D-minor crumb chip scene
 */
export const CornerDinerBgVertical2D: React.FC<CornerDinerBgVertical2DProps> = ({
  frame,
  flickerDim = 0,
  dimFactor = 0,
  camScale = 1,
  showCrookedCar = false,
  carSlideProgress = 1,
  chirpFlash = false,
  showBoothForeground = false,
}) => {
  const line = '#1F242D';
  const sw = 3.2;
  const carX = 560 + (1 - carSlideProgress) * 380;

  return (
    <g transform={`translate(${540 * (1 - camScale)}, ${760 * (1 - camScale)}) scale(${camScale})`}>
      <defs>
        <linearGradient id="dinerSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6EC1F8" />
          <stop offset="100%" stopColor="#BDE6FF" />
        </linearGradient>
        <linearGradient id="dinerWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF0D8" />
          <stop offset="100%" stopColor="#F5DFBE" />
        </linearGradient>
        <clipPath id="dinerWindowClip">
          <rect x={88} y={285} width={904} height={545} rx={18} />
        </clipPath>
      </defs>

      {/* === DINER UPPER WALL === */}
      <rect x={0} y={0} width={1080} height={1160} fill="url(#dinerWallGrad)" />

      {/* Warm Retro Wood/Teal Wainscoting */}
      <rect x={0} y={840} width={1080} height={320} fill="#3B7A88" stroke={line} strokeWidth={4} />
      <rect x={0} y={830} width={1080} height={24} fill="#D92929" stroke={line} strokeWidth={3.5} />

      {/* === PANORAMIC FRONT DINER WINDOW OVERLOOKING ODDBALL AVE === */}
      <rect x={78} y={275} width={924} height={565} rx={22} fill="#5A4634" stroke={line} strokeWidth={5} />
      <g clipPath="url(#dinerWindowClip)">
        {/* Sunny American sky */}
        <rect x={88} y={285} width={904} height={330} fill="url(#dinerSkyGrad)" />
        {/* Fluffy clouds */}
        <g opacity={0.85} fill="#FFFFFF">
          <ellipse cx={250} cy={360} rx={82} ry={26} />
          <circle cx={225} cy={344} r={28} />
          <circle cx={268} cy={342} r={24} />
          <ellipse cx={790} cy={390} rx={76} ry={22} />
          <circle cx={775} cy={374} r={24} />
        </g>

        {/* ODD GOODS & JAVA JOE'S across the street (cleanly separated!) */}
        <rect x={115} y={405} width={320} height={220} fill="#A34836" stroke={line} strokeWidth={3.5} />
        <rect x={145} y={425} width={190} height={46} rx={6} fill="#FFD60A" stroke={line} strokeWidth={3} />
        <text x={240} y={456} textAnchor="middle" fill="#111111" fontFamily="Impact, Arial Black, sans-serif" fontSize={27}>
          ODD GOODS
        </text>
        <rect x={435} y={435} width={310} height={190} fill="#466F8A" stroke={line} strokeWidth={3.5} />
        <rect x={560} y={452} width={165} height={42} rx={6} fill="#1FA84F" stroke={line} strokeWidth={3} />
        <text x={642} y={481} textAnchor="middle" fill="#FFFFFF" fontFamily="Impact, Arial Black, sans-serif" fontSize={24}>
          JAVA JOE&apos;S
        </text>
        <rect x={745} y={415} width={250} height={210} fill="#B87A4B" stroke={line} strokeWidth={3.5} />

        {/* Sidewalk + Curb + Asphalt Street outside window */}
        <rect x={88} y={615} width={904} height={58} fill="#D1C7B7" stroke={line} strokeWidth={3} />
        <rect x={88} y={673} width={904} height={165} fill="#363D47" stroke={line} strokeWidth={3} />

        {/* TWO BRIGHT YELLOW PARKING STALLS OUTSIDE WINDOW! */}
        <line x1={330} y1={680} x2={275} y2={825} stroke="#FFD60A" strokeWidth={8} strokeLinecap="round" />
        <line x1={555} y1={680} x2={540} y2={825} stroke="#FFD60A" strokeWidth={8} strokeLinecap="round" />
        <line x1={780} y1={680} x2={815} y2={825} stroke="#FFD60A" strokeWidth={8} strokeLinecap="round" />

        {/* Richie's Glossy Purple Car parked CROOKED ACROSS BOTH YELLOW SPACES! */}
        {showCrookedCar && (
          <RichiePurpleCar2D
            x={carX}
            y={732}
            scale={1.38}
            rotationDeg={-13}
            chirpFlash={chirpFlash}
          />
        )}

        {/* Window Glass Glare */}
        <polygon points="120,285 215,285 110,590 88,590" fill="#FFFFFF" opacity={0.16} />
        <polygon points="730,285 785,285 680,590 625,590" fill="#FFFFFF" opacity={0.12} />
      </g>

      {/* Panoramic Single-Pane Window + "ODD CORNER DINER" Sign (no center mullion cutting car or signs!) */}
      <rect x={375} y={222} width={330} height={64} rx={12} fill="#E62E2D" stroke={line} strokeWidth={4.5} />
      <text x={540} y={265} textAnchor="middle" fill="#FFD60A" fontFamily="Impact, Arial Black, sans-serif" fontSize={34} letterSpacing={2}>
        ODD CORNER DINER
      </text>

      {/* === TWIN HANGING RETRO PENDANT LAMPS === */}
      {[275, 805].map((lx, i) => (
        <g key={i} transform={`translate(${lx}, 0)`}>
          <line x1={0} y1={0} x2={0} y2={155} stroke={line} strokeWidth={5} />
          <path d="M -55 200 Q 0 135 55 200 Z" fill="#F2B705" stroke={line} strokeWidth={4} />
          <ellipse cx={0} cy={200} rx={42} ry={10} fill="#FFF7C2" opacity={1 - flickerDim * 1.4} />
        </g>
      ))}

      {/* === DINER PERSPECTIVE CHECKERED TILE FLOOR (y: 1150..1920) === */}
      <rect x={0} y={1150} width={1080} height={770} fill="#DED2BF" stroke={line} strokeWidth={4} />
      {Array.from({length: 6}).map((_, r) =>
        Array.from({length: 6}).map((__, c) =>
          (r + c) % 2 === 1 ? (
            <rect
              key={`tile-${r}-${c}`}
              x={c * 180}
              y={1155 + r * 130}
              width={180}
              height={130}
              fill="#46515E"
              opacity={0.32}
            />
          ) : null,
        ),
      )}

      {/* Optional Cherry-Red Corner Booth + Table Foreground */}
      {showBoothForeground && (
        <g transform="translate(540, 1185)">
          {/* Left & Right Red Vinyl Booth Backs */}
          <rect x={-370} y={-95} width={115} height={240} rx={24} fill="#D92929" stroke={line} strokeWidth={4.5} />
          <rect x={255} y={-95} width={115} height={240} rx={24} fill="#D92929" stroke={line} strokeWidth={4.5} />
          {/* Pedestal Diner Table */}
          <rect x={-22} y={40} width={44} height={115} fill="#8D99A8" stroke={line} strokeWidth={4} />
          <ellipse cx={0} cy={155} rx={95} ry={20} fill="#6F7A87" stroke={line} strokeWidth={4} />
          <rect x={-215} y={16} width={430} height={28} rx={12} fill="#F4EDE0" stroke={line} strokeWidth={4.5} />
          <line x1={-210} y1={30} x2={210} y2={30} stroke="#C8D1DA" strokeWidth={5} />
        </g>
      )}

      {/* Flicker & Close-up Dimmer Overlay */}
      {(flickerDim > 0 || dimFactor > 0) && (
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          fill="#0B111C"
          opacity={Math.min(0.65, flickerDim + dimFactor)}
        />
      )}
    </g>
  );
};
