import React from 'react';

export interface ZeroLabBg2DProps {
  frame: number;
  ventOpenDeg?: number;
  klaxonActive?: boolean;
  klaxonPulse?: number; // 0..1
  dimFactor?: number;   // 0..0.45 to push background back during close-ups
}

/**
 * Original 2D Vector Background Rig for ENV-04: Mr. Zero's Secret Lab (1920x1080 world space).
 * - Multi-layer vector architecture with lighter outline weight (#171D26) so foreground characters pop
 * - Live animated radar sweep, scrolling waveform, blinking console/keypad LEDs, rising plasma bubbles
 * - Hinged ceiling air vent + keypad + empty glass containment cylinder + klaxon crimson strips
 */
export const ZeroLabBg2D: React.FC<ZeroLabBg2DProps> = ({
  frame,
  ventOpenDeg = 0,
  klaxonActive = false,
  klaxonPulse = 0,
  dimFactor = 0,
}) => {
  const line = '#18202B';
  const sw = 3.2;
  const stripColor = klaxonActive ? '#FF3030' : '#D92626';
  const stripGlowOpacity = klaxonActive ? 0.55 + klaxonPulse * 0.45 : 0.45;
  const radarAngle = (frame * 4.5) % 360;
  const waveShift = (frame * 4) % 120;

  return (
    <g>
      <defs>
        <linearGradient id="labWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1A222E" />
          <stop offset="100%" stopColor="#2A3546" />
        </linearGradient>
        <linearGradient id="labFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2F3947" />
          <stop offset="55%" stopColor="#242C38" />
          <stop offset="100%" stopColor="#181F28" />
        </linearGradient>
        <linearGradient id="spotlightBeam" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#94F2FF" stopOpacity={0.36} />
          <stop offset="60%" stopColor="#52D9EE" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#52D9EE" stopOpacity={0.02} />
        </linearGradient>
        <linearGradient id="tubeGlass" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7CF3FF" stopOpacity={0.34} />
          <stop offset="28%" stopColor="#CFFBFF" stopOpacity={0.22} />
          <stop offset="72%" stopColor="#3BC6DE" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#6CEBFF" stopOpacity={0.36} />
        </linearGradient>
        <radialGradient id="floorTubePool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67F0FF" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#67F0FF" stopOpacity={0} />
        </radialGradient>
        <clipPath id="screenClip">
          <path d="M 480 250 Q 960 285 1440 250 L 1425 505 Q 960 532 495 505 Z" />
        </clipPath>
        <clipPath id="waveBoxClip">
          <rect x={-8} y={-103} width={281} height={70} rx={5} />
        </clipPath>
      </defs>

      {/* === BACK WALL & CEILING === */}
      <rect x={0} y={0} width={1920} height={705} fill="url(#labWallGrad)" />

      {/* Ceiling perspective panels + recessed light strips */}
      <polygon points="0,0 1920,0 1560,210 360,210" fill="#1F2734" stroke={line} strokeWidth={sw} />
      <line x1={380} y1={0} x2={540} y2={210} stroke={line} strokeWidth={sw} />
      <line x1={1540} y1={0} x2={1380} y2={210} stroke={line} strokeWidth={sw} />
      <line x1={740} y1={0} x2={820} y2={210} stroke={line} strokeWidth={sw} />
      <line x1={1180} y1={0} x2={1100} y2={210} stroke={line} strokeWidth={sw} />
      {/* Angled ceiling LED fixtures */}
      <polygon points="560,15 620,15 740,185 695,185" fill="#B5D8E2" stroke={line} strokeWidth={2.5} opacity={0.85} />
      <polygon points="1300,15 1360,15 1225,185 1180,185" fill="#B5D8E2" stroke={line} strokeWidth={2.5} opacity={0.85} />

      {/* === SIDE ANGLED BULKHEAD WALLS (LEFT & RIGHT) === */}
      <polygon points="0,0 385,205 385,705 0,900" fill="#2A3342" stroke={line} strokeWidth={sw} />
      <polygon points="1920,0 1535,205 1535,705 1920,900" fill="#2A3342" stroke={line} strokeWidth={sw} />

      {/* Lower angled floor baseboards */}
      <polygon points="0,780 385,635 385,705 0,900" fill="#384354" stroke={line} strokeWidth={sw} />
      <polygon points="1920,780 1535,635 1535,705 1920,900" fill="#384354" stroke={line} strokeWidth={sw} />

      {/* Vertical wall seam rivets */}
      {[120, 260].map((lx, i) => (
        <line key={`wl-${i}`} x1={lx} y1={70 + i * 70} x2={lx} y2={825 - i * 85} stroke={line} strokeWidth={2.5} opacity={0.55} />
      ))}
      {[1660, 1800].map((rx, i) => (
        <line key={`wr-${i}`} x1={rx} y1={140 - i * 70} x2={rx} y2={740 + i * 85} stroke={line} strokeWidth={2.5} opacity={0.55} />
      ))}

      {/* === CRIMSON LED STRIPS (LEFT, BACK, RIGHT) === */}
      <g opacity={stripGlowOpacity}>
        <polygon points="0,255 385,335 385,348 0,275" fill={stripColor} />
        <polygon points="0,685 385,595 385,606 0,702" fill={stripColor} />
        <polygon points="1920,255 1535,335 1535,348 1920,275" fill={stripColor} />
        <polygon points="1920,685 1535,595 1535,606 1920,702" fill={stripColor} />
        <rect x={395} y={336} width={1130} height={9} fill={stripColor} opacity={0.7} />
      </g>

      {/* === LEFT WALL: BLAST DOOR + KEYPAD + AIR VENT === */}
      {/* Blast Door */}
      <g transform="translate(88, 345)">
        <polygon points="0,45 55,0 135,0 185,45 185,415 0,460" fill="#465363" stroke={line} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="22,60 64,22 126,22 162,60 162,385 22,422" fill="#546375" stroke={line} strokeWidth={3.2} strokeLinejoin="round" />
        {/* Geometric reinforcement struts */}
        <path d="M 22 160 L 82 205 L 82 270 L 22 315 M 162 150 L 104 198 L 104 265 L 162 300 M 93 22 L 93 405" fill="none" stroke={line} strokeWidth={3.5} />
      </g>

      {/* Security Keypad next to Blast Door */}
      <g transform="translate(306, 488)">
        <rect x={0} y={0} width={38} height={66} rx={5} fill="#606E7F" stroke={line} strokeWidth={3.2} />
        <rect x={7} y={8} width={24} height={14} rx={2} fill="#11222B" stroke={line} strokeWidth={2} />
        <circle cx={19} cy={15} r={3.5} fill={frame % 24 < 12 ? '#00E676' : '#FF3D00'} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`kp-${r}-${c}`} x={8 + c * 8.5} y={29 + r * 10} width={6} height={6} rx={1} fill="#B8C4D0" />
          )),
        )}
      </g>

      {/* Air Vent (Top-Left, above Blast Door) + Hinged Animated Grate */}
      <g transform="translate(115, 118)">
        <polygon points="0,0 165,68 165,148 0,92" fill="#111720" stroke={line} strokeWidth={4} strokeLinejoin="round" />
        {/* Slats */}
        <g transform={`rotate(${ventOpenDeg}, 82, 34)`}>
          <polygon points="4,4 160,69 160,142 4,88" fill="#4E5B6B" stroke={line} strokeWidth={3.2} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={16} y1={26 + k * 17} x2={146} y2={79 + k * 17} stroke={line} strokeWidth={3.5} strokeLinecap="round" />
          ))}
        </g>
      </g>

      {/* === STRUCTURAL STEEL ARCH FRAME === */}
      <path
        d="M 380 705 L 380 230 L 460 155 L 1460 155 L 1540 230 L 1540 705 L 1480 705 L 1480 250 L 1425 205 L 495 205 L 440 250 L 440 705 Z"
        fill="#445263"
        stroke={line}
        strokeWidth={4}
        strokeLinejoin="round"
      />

      {/* === PANORAMIC CURVED LAB MONITOR === */}
      <path
        d="M 465 235 Q 960 272 1455 235 L 1440 520 Q 960 548 480 520 Z"
        fill="#192432"
        stroke={line}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path
        d="M 480 250 Q 960 285 1440 250 L 1425 505 Q 960 532 495 505 Z"
        fill="#163042"
        stroke="#4AD3E8"
        strokeWidth={2.5}
      />

      {/* Animated Monitor Telemetry Graphics */}
      <g clipPath="url(#screenClip)">
        {/* Faint UI grid */}
        {Array.from({length: 12}).map((_, i) => (
          <line key={`gx-${i}`} x1={480 + i * 88} y1={240} x2={480 + i * 88} y2={540} stroke="#28536B" strokeWidth={1.5} opacity={0.55} />
        ))}
        {Array.from({length: 6}).map((_, i) => (
          <line key={`gy-${i}`} x1={470} y1={265 + i * 48} x2={1450} y2={265 + i * 48} stroke="#28536B" strokeWidth={1.5} opacity={0.55} />
        ))}

        {/* Left Radar Circle + Rotating Sweep */}
        <g transform="translate(650, 385)">
          <circle cx={0} cy={0} r={96} fill="none" stroke="#4FE3F7" strokeWidth={3} opacity={0.75} />
          <circle cx={0} cy={0} r={62} fill="none" stroke="#4FE3F7" strokeWidth={2} opacity={0.55} />
          <circle cx={0} cy={0} r={28} fill="none" stroke="#4FE3F7" strokeWidth={2} opacity={0.55} />
          <line x1={-105} y1={0} x2={105} y2={0} stroke="#4FE3F7" strokeWidth={2} opacity={0.45} />
          <line x1={0} y1={-105} x2={0} y2={105} stroke="#4FE3F7" strokeWidth={2} opacity={0.45} />
          <path
            d="M 0 0 L 94 0 A 94 94 0 0 1 66 66 Z"
            fill="#4FE3F7"
            opacity={0.28}
            transform={`rotate(${radarAngle})`}
          />
          <circle cx={42} cy={-26} r={5} fill="#FFD60A" opacity={0.5 + 0.5 * Math.sin(frame * 0.2)} />
        </g>

        {/* Animated Vertical Equalizer Bars */}
        {Array.from({length: 7}).map((_, i) => {
          const h = 22 + Math.abs(Math.sin(frame * 0.14 + i * 0.9)) * 46;
          return (
            <rect
              key={`eq-${i}`}
              x={775 + i * 18}
              y={485 - h}
              width={11}
              height={h}
              rx={2}
              fill="#4FE3F7"
              opacity={0.7}
            />
          );
        })}

        {/* Right Skyline & Scrolling Energy Waveform */}
        <g transform="translate(1110, 390)">
          {/* Oddball City Skyline */}
          <path
            d="M -20 110 L -20 55 L 15 55 L 15 25 L 45 25 L 45 70 L 72 70 L 72 10 L 108 10 L 108 50 L 145 50 L 145 30 L 185 30 L 185 65 L 235 65 L 235 40 L 285 40 L 285 110 Z"
            fill="#0D1C28"
            opacity={0.85}
          />
          {/* Live scrolling waveform above skyline (clipped cleanly inside monitor box) */}
          <rect x={-10} y={-105} width={285} height={74} rx={6} fill="#102534" stroke="#4FE3F7" strokeWidth={2} />
          <g clipPath="url(#waveBoxClip)">
            <path
              d={`M ${-10 - waveShift} -68 L ${20 - waveShift} -68 L ${35 - waveShift} -92 L ${48 - waveShift} -44 L ${62 - waveShift} -82 L ${76 - waveShift} -68 L ${110 - waveShift} -68 L ${125 - waveShift} -96 L ${138 - waveShift} -40 L ${152 - waveShift} -78 L ${166 - waveShift} -68 L ${205 - waveShift} -68 L ${220 - waveShift} -92 L ${233 - waveShift} -44 L ${247 - waveShift} -82 L ${261 - waveShift} -68 L ${310 - waveShift} -68 L ${325 - waveShift} -96 L ${338 - waveShift} -40 L ${352 - waveShift} -78 L ${366 - waveShift} -68 L ${410 - waveShift} -68`}
              fill="none"
              stroke="#59F2FF"
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>

      {/* === TWIN ANGLED CONTROL CONSOLES (LEFT & RIGHT) === */}
      {/* Left Console */}
      <g transform="translate(470, 565)">
        <polygon points="30,0 290,0 315,58 0,58" fill="#5A6878" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <polygon points="0,58 315,58 302,126 12,126" fill="#3B4554" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <polygon points="48,12 115,12 108,42 38,42" fill="#4FDFF2" stroke={line} strokeWidth={2.5} />
        <polygon points="135,12 205,12 208,42 132,42" fill="#182C3A" stroke={line} strokeWidth={2.5} />
        <rect x={225} y={16} width={16} height={10} rx={2} fill={frame % 30 < 15 ? '#FF4040' : '#FFD60A'} />
        <rect x={248} y={16} width={16} height={10} rx={2} fill="#00E676" />
        <rect x={225} y={32} width={40} height={10} rx={2} fill="#252C36" />
      </g>

      {/* Right Console */}
      <g transform="translate(1135, 565)">
        <polygon points="25,0 285,0 315,58 0,58" fill="#5A6878" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <polygon points="0,58 315,58 302,126 12,126" fill="#3B4554" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <polygon points="42,12 115,12 112,42 32,42" fill="#4FDFF2" stroke={line} strokeWidth={2.5} />
        <polygon points="132,12 205,12 208,42 132,42" fill="#182C3A" stroke={line} strokeWidth={2.5} />
        <circle cx={232} cy={22} r={7} fill="#FFD60A" stroke={line} strokeWidth={2} />
        <circle cx={256} cy={22} r={7} fill={frame % 22 < 11 ? '#00E5FF' : '#FF3D00'} stroke={line} strokeWidth={2} />
        <rect x={222} y={36} width={48} height={9} rx={2} fill="#252C36" />
      </g>

      {/* === POLISHED PERSPECTIVE LAB FLOOR === */}
      <polygon points="0,900 385,705 1535,705 1920,900 1920,1080 0,1080" fill="url(#labFloorGrad)" stroke={line} strokeWidth={4} />
      {/* Floor perspective grid lines */}
      <line x1={620} y1={705} x2={340} y2={1080} stroke="#19202B" strokeWidth={3} opacity={0.65} />
      <line x1={960} y1={705} x2={960} y2={1080} stroke="#19202B" strokeWidth={3} opacity={0.65} />
      <line x1={1300} y1={705} x2={1580} y2={1080} stroke="#19202B" strokeWidth={3} opacity={0.65} />
      <line x1={210} y1={795} x2={1710} y2={795} stroke="#19202B" strokeWidth={3} opacity={0.55} />
      <line x1={40} y1={910} x2={1880} y2={910} stroke="#19202B" strokeWidth={3} opacity={0.55} />

      {/* Center cyan floor bounce from containment tube */}
      <ellipse cx={960} cy={712} rx={260} ry={48} fill="url(#floorTubePool)" />

      {/* === OVERHEAD SPOTLIGHT FIXTURE + BEAM === */}
      <polygon points="885,175 1035,175 1170,715 750,715" fill="url(#spotlightBeam)" />
      <ellipse cx={960} cy={138} rx={118} ry={32} fill="#364252" stroke={line} strokeWidth={4} />
      <ellipse cx={960} cy={166} rx={92} ry={24} fill="#506073" stroke={line} strokeWidth={4} />
      <ellipse cx={960} cy={173} rx={68} ry={16} fill="#B8FBFF" stroke={line} strokeWidth={3} />

      {/* === EMPTY GLASS CONTAINMENT TUBE (Visual clue of Mr. Zero's missing toaster!) === */}
      <g transform="translate(960, 520)">
        {/* Base pedestal */}
        <ellipse cx={0} cy={186} rx={108} ry={26} fill="#2A3340" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={170} rx={94} ry={22} fill="#4A586B" stroke={line} strokeWidth={4} />
        <rect x={-82} y={145} width={164} height={24} rx={8} fill="#5B6B80" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={145} rx={82} ry={18} fill="#8AF4FF" opacity={0.55} stroke={line} strokeWidth={3} />

        {/* Translucent Glass Cylinder */}
        <rect x={-76} y={-142} width={152} height={288} fill="url(#tubeGlass)" stroke="#7FF4FF" strokeWidth={3} />
        {/* Specular vertical glass streak */}
        <rect x={-56} y={-130} width={16} height={264} rx={6} fill="#FFFFFF" opacity={0.28} />

        {/* Floating plasma bubbles */}
        {[0, 1, 2, 3].map((b) => {
          const by = 120 - ((frame * (1.8 + b * 0.4) + b * 68) % 245);
          const bx = Math.sin(frame * 0.08 + b * 2) * 32;
          return <circle key={b} cx={bx} cy={by} r={3.5 + (b % 2) * 2} fill="#B5FBFF" opacity={0.55} />;
        })}

        {/* Top steel cap */}
        <ellipse cx={0} cy={-142} rx={82} ry={18} fill="#3E4959" stroke={line} strokeWidth={4} />
        <rect x={-88} y={-172} width={176} height={30} rx={10} fill="#526173" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={-172} rx={88} ry={18} fill="#66778C" stroke={line} strokeWidth={4} />
      </g>

      {/* Depth separation dimmer for tight character close-ups */}
      {dimFactor > 0 && (
        <rect x={0} y={0} width={1920} height={1080} fill="#080D15" opacity={dimFactor} />
      )}
    </g>
  );
};
