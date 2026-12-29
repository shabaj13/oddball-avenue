import React from 'react';

export interface ZeroLabBgVertical2DProps {
  frame: number;
  ventOpenDeg?: number;
  klaxonActive?: boolean;
  klaxonPulse?: number;
  dimFactor?: number;
  camScale?: number; // Subtle depth push during close-ups centered around (540, 820)
}

/**
 * Native 9:16 Portrait 2D Vector Background Rig for ENV-04: Mr. Zero's Secret Lab (1080x1920).
 * Designed specifically for mobile vertical framing (NO 16:9 horizontal cropping!):
 * - Tall vaulted ceiling w/ overhead spotlight & hinged air vent in upper frame (y=120..260)
 * - Tall curved telemetry monitor + radar + clipped scrolling ECG + Oddball City skyline (y=360..760)
 * - Left blast door & blinking keypad + centered empty glass containment cylinder (y=560..1120)
 * - Deep polished perspective lab floor extending cleanly down to y=1920 for vertical staging + captions
 */
export const ZeroLabBgVertical2D: React.FC<ZeroLabBgVertical2DProps> = ({
  frame,
  ventOpenDeg = 0,
  klaxonActive = false,
  klaxonPulse = 0,
  dimFactor = 0,
  camScale = 1,
}) => {
  const line = '#18202B';
  const sw = 3.2;
  const stripColor = klaxonActive ? '#FF3030' : '#D92626';
  const stripGlowOpacity = klaxonActive ? 0.55 + klaxonPulse * 0.45 : 0.45;
  const radarAngle = (frame * 4.5) % 360;
  const waveShift = (frame * 4) % 120;

  return (
    <g transform={`translate(${540 * (1 - camScale)}, ${760 * (1 - camScale)}) scale(${camScale})`}>
      <defs>
        <linearGradient id="vLabWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#171F2A" />
          <stop offset="100%" stopColor="#2A3546" />
        </linearGradient>
        <linearGradient id="vLabFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2F3A49" />
          <stop offset="45%" stopColor="#222A36" />
          <stop offset="100%" stopColor="#141A22" />
        </linearGradient>
        <linearGradient id="vSpotlightBeam" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#94F2FF" stopOpacity={0.36} />
          <stop offset="65%" stopColor="#52D9EE" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#52D9EE" stopOpacity={0.02} />
        </linearGradient>
        <linearGradient id="vTubeGlass" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7CF3FF" stopOpacity={0.34} />
          <stop offset="30%" stopColor="#CFFBFF" stopOpacity={0.22} />
          <stop offset="72%" stopColor="#3BC6DE" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#6CEBFF" stopOpacity={0.36} />
        </linearGradient>
        <radialGradient id="vFloorTubePool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67F0FF" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#67F0FF" stopOpacity={0} />
        </radialGradient>
        <clipPath id="vScreenClip">
          <path d="M 225 405 Q 540 440 855 405 L 842 735 Q 540 765 238 735 Z" />
        </clipPath>
        <clipPath id="vWaveBoxClip">
          <rect x={552} y={452} width={256} height={74} rx={5} />
        </clipPath>
      </defs>

      {/* === BACK WALL & TALL VAULTED CEILING === */}
      <rect x={0} y={0} width={1080} height={1140} fill="url(#vLabWallGrad)" />

      {/* Ceiling Perspective Truss */}
      <polygon points="0,0 1080,0 910,330 170,330" fill="#1F2836" stroke={line} strokeWidth={sw} />
      <line x1={220} y1={0} x2={310} y2={330} stroke={line} strokeWidth={sw} />
      <line x1={860} y1={0} x2={770} y2={330} stroke={line} strokeWidth={sw} />
      <polygon points="310,20 355,20 420,290 385,290" fill="#B5D8E2" stroke={line} strokeWidth={2.5} opacity={0.85} />
      <polygon points="725,20 770,20 695,290 660,290" fill="#B5D8E2" stroke={line} strokeWidth={2.5} opacity={0.85} />

      {/* Side Angled Steel Bulkhead Walls */}
      <polygon points="0,0 175,330 175,1120 0,1260" fill="#2A3342" stroke={line} strokeWidth={sw} />
      <polygon points="1080,0 905,330 905,1120 1080,1260" fill="#2A3342" stroke={line} strokeWidth={sw} />

      {/* Crimson LED Strips */}
      <g opacity={stripGlowOpacity}>
        <polygon points="0,420 175,500 175,512 0,436" fill={stripColor} />
        <polygon points="0,1045 175,975 175,986 0,1062" fill={stripColor} />
        <polygon points="1080,420 905,500 905,512 1080,436" fill={stripColor} />
        <polygon points="1080,1045 905,975 905,986 1080,1062" fill={stripColor} />
        <rect x={185} y={498} width={710} height={8} fill={stripColor} opacity={0.65} />
      </g>

      {/* === LEFT WALL: BLAST DOOR + KEYPAD + HIGH AIR VENT === */}
      <g transform="translate(22, 575)">
        <polygon points="0,35 38,0 96,0 128,35 128,455 0,490" fill="#465363" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <polygon points="14,48 44,18 90,18 114,48 114,428 14,458" fill="#546375" stroke={line} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 14 185 L 58 235 L 58 310 L 14 355 M 114 175 L 72 225 L 72 300 L 114 340 M 64 18 L 64 445" fill="none" stroke={line} strokeWidth={3.2} />
      </g>

      {/* Wall Keypad */}
      <g transform="translate(152, 765)">
        <rect x={0} y={0} width={34} height={62} rx={5} fill="#606E7F" stroke={line} strokeWidth={3} />
        <rect x={6} y={7} width={22} height={13} rx={2} fill="#11222B" />
        <circle cx={17} cy={13.5} r={3.2} fill={frame % 24 < 12 ? '#00E676' : '#FF3D00'} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`vkp-${r}-${c}`} x={7 + c * 7.5} y={26 + r * 9.5} width={5.5} height={5.5} rx={1} fill="#B8C4D0" />
          )),
        )}
      </g>

      {/* High Rectangular Air Vent (Center-Left Ceiling so character drops line up cleanly!) */}
      <g transform="translate(65, 165)">
        <polygon points="0,0 160,55 160,135 0,90" fill="#111720" stroke={line} strokeWidth={3.8} strokeLinejoin="round" />
        <g transform={`rotate(${ventOpenDeg}, 80, 28)`}>
          <polygon points="4,4 156,56 156,130 4,86" fill="#4E5B6B" stroke={line} strokeWidth={3} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={16} y1={24 + k * 16} x2={142} y2={68 + k * 16} stroke={line} strokeWidth={3.2} strokeLinecap="round" />
          ))}
        </g>
      </g>

      {/* === ARCH FRAME + CURVED MONITOR === */}
      <path
        d="M 172 1120 L 172 375 L 245 295 L 835 295 L 908 375 L 908 1120 L 856 1120 L 856 392 L 802 342 L 278 342 L 224 392 L 224 1120 Z"
        fill="#445263"
        stroke={line}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <path
        d="M 212 390 Q 540 426 868 390 L 855 752 Q 540 784 225 752 Z"
        fill="#192432"
        stroke={line}
        strokeWidth={4.2}
      />
      <path
        d="M 225 405 Q 540 440 855 405 L 842 735 Q 540 765 238 735 Z"
        fill="#163042"
        stroke="#4AD3E8"
        strokeWidth={2.5}
      />

      {/* Monitor Telemetry Graphics */}
      <g clipPath="url(#vScreenClip)">
        {Array.from({length: 8}).map((_, i) => (
          <line key={`vgx-${i}`} x1={230 + i * 88} y1={395} x2={230 + i * 88} y2={765} stroke="#28536B" strokeWidth={1.5} opacity={0.55} />
        ))}
        {Array.from({length: 6}).map((_, i) => (
          <line key={`vgy-${i}`} x1={220} y1={430 + i * 56} x2={860} y2={430 + i * 56} stroke="#28536B" strokeWidth={1.5} opacity={0.55} />
        ))}

        {/* Radar */}
        <g transform="translate(360, 560)">
          <circle cx={0} cy={0} r={94} fill="none" stroke="#4FE3F7" strokeWidth={3} opacity={0.75} />
          <circle cx={0} cy={0} r={58} fill="none" stroke="#4FE3F7" strokeWidth={2} opacity={0.55} />
          <circle cx={0} cy={0} r={24} fill="none" stroke="#4FE3F7" strokeWidth={2} opacity={0.55} />
          <line x1={-100} y1={0} x2={100} y2={0} stroke="#4FE3F7" strokeWidth={2} opacity={0.45} />
          <line x1={0} y1={-100} x2={0} y2={100} stroke="#4FE3F7" strokeWidth={2} opacity={0.45} />
          <path d="M 0 0 L 92 0 A 92 92 0 0 1 65 65 Z" fill="#4FE3F7" opacity={0.28} transform={`rotate(${radarAngle})`} />
          <circle cx={38} cy={-28} r={5} fill="#FFD60A" opacity={0.5 + 0.5 * Math.sin(frame * 0.2)} />
        </g>

        {/* Equalizer bars */}
        {Array.from({length: 6}).map((_, i) => {
          const h = 24 + Math.abs(Math.sin(frame * 0.14 + i * 0.9)) * 52;
          return <rect key={`veq-${i}`} x={265 + i * 24} y={725 - h} width={14} height={h} rx={2} fill="#4FE3F7" opacity={0.68} />;
        })}

        {/* Oddball City Skyline + Clipped Scrolling ECG */}
        <path
          d="M 555 745 L 555 660 L 590 660 L 590 620 L 625 620 L 625 670 L 665 670 L 665 595 L 705 595 L 705 645 L 745 645 L 745 615 L 785 615 L 785 665 L 830 665 L 830 745 Z"
          fill="#0D1C28"
          opacity={0.85}
        />
        <rect x={550} y={450} width={260} height={78} rx={6} fill="#102534" stroke="#4FE3F7" strokeWidth={2} />
        <g clipPath="url(#vWaveBoxClip)">
          <path
            d={`M ${545 - waveShift} 488 L ${575 - waveShift} 488 L ${590 - waveShift} 462 L ${604 - waveShift} 514 L ${618 - waveShift} 472 L ${632 - waveShift} 488 L ${668 - waveShift} 488 L ${684 - waveShift} 458 L ${698 - waveShift} 518 L ${712 - waveShift} 476 L ${728 - waveShift} 488 L ${765 - waveShift} 488 L ${780 - waveShift} 462 L ${794 - waveShift} 514 L ${808 - waveShift} 472 L ${822 - waveShift} 488 L ${858 - waveShift} 488 L ${874 - waveShift} 458 L ${888 - waveShift} 518 L ${902 - waveShift} 476 L ${918 - waveShift} 488 L ${955 - waveShift} 488`}
            fill="none"
            stroke="#59F2FF"
            strokeWidth={3}
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* === TWIN CONSOLES === */}
      <g transform="translate(230, 865)">
        <polygon points="15,0 185,0 205,54 0,54" fill="#5A6878" stroke={line} strokeWidth={3.5} />
        <polygon points="0,54 205,54 195,125 10,125" fill="#3B4554" stroke={line} strokeWidth={3.5} />
        <polygon points="28,12 95,12 90,42 22,42" fill="#4FDFF2" stroke={line} strokeWidth={2.5} />
        <rect x={120} y={16} width={16} height={10} rx={2} fill={frame % 30 < 15 ? '#FF4040' : '#FFD60A'} />
        <rect x={144} y={16} width={16} height={10} rx={2} fill="#00E676" />
      </g>
      <g transform="translate(645, 865)">
        <polygon points="20,0 190,0 205,54 0,54" fill="#5A6878" stroke={line} strokeWidth={3.5} />
        <polygon points="0,54 205,54 195,125 10,125" fill="#3B4554" stroke={line} strokeWidth={3.5} />
        <polygon points="26,12 95,12 92,42 18,42" fill="#4FDFF2" stroke={line} strokeWidth={2.5} />
        <circle cx={138} cy={24} r={7} fill="#FFD60A" stroke={line} strokeWidth={2} />
        <circle cx={162} cy={24} r={7} fill={frame % 22 < 11 ? '#00E5FF' : '#FF3D00'} stroke={line} strokeWidth={2} />
      </g>

      {/* === DEEP PERSPECTIVE LAB FLOOR (y: 1120..1920) === */}
      <polygon points="0,1260 175,1120 905,1120 1080,1260 1080,1920 0,1920" fill="url(#vLabFloorGrad)" stroke={line} strokeWidth={4} />
      <line x1={350} y1={1120} x2={150} y2={1920} stroke="#19202B" strokeWidth={3} opacity={0.6} />
      <line x1={540} y1={1120} x2={540} y2={1920} stroke="#19202B" strokeWidth={3} opacity={0.6} />
      <line x1={730} y1={1120} x2={930} y2={1920} stroke="#19202B" strokeWidth={3} opacity={0.6} />
      <line x1={80} y1={1380} x2={1000} y2={1380} stroke="#19202B" strokeWidth={3} opacity={0.55} />
      <line x1={0} y1={1620} x2={1080} y2={1620} stroke="#19202B" strokeWidth={3} opacity={0.55} />

      <ellipse cx={540} cy={1135} rx={220} ry={45} fill="url(#vFloorTubePool)" />

      {/* === OVERHEAD SPOTLIGHT & CONTAINMENT TUBE (CENTERED AT x=540) === */}
      <polygon points="465,245 615,245 730,1135 350,1135" fill="url(#vSpotlightBeam)" />
      <ellipse cx={540} cy={205} rx={112} ry={30} fill="#364252" stroke={line} strokeWidth={4} />
      <ellipse cx={540} cy={234} rx={88} ry={22} fill="#506073" stroke={line} strokeWidth={4} />
      <ellipse cx={540} cy={241} rx={64} ry={15} fill="#B8FBFF" stroke={line} strokeWidth={3} />

      <g transform="translate(540, 860)">
        <ellipse cx={0} cy={258} rx={104} ry={24} fill="#2A3340" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={242} rx={90} ry={20} fill="#4A586B" stroke={line} strokeWidth={4} />
        <rect x={-78} y={216} width={156} height={24} rx={8} fill="#5B6B80" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={216} rx={78} ry={17} fill="#8AF4FF" opacity={0.55} stroke={line} strokeWidth={3} />
        <rect x={-72} y={-205} width={144} height={422} fill="url(#vTubeGlass)" stroke="#7FF4FF" strokeWidth={3} />
        <rect x={-52} y={-190} width={16} height={392} rx={6} fill="#FFFFFF" opacity={0.28} />
        {[0, 1, 2, 3, 4].map((b) => {
          const by = 180 - ((frame * (2.0 + b * 0.4) + b * 75) % 360);
          const bx = Math.sin(frame * 0.08 + b * 2) * 30;
          return <circle key={b} cx={bx} cy={by} r={3.5 + (b % 2) * 2} fill="#B5FBFF" opacity={0.55} />;
        })}
        <ellipse cx={0} cy={-205} rx={78} ry={17} fill="#3E4959" stroke={line} strokeWidth={4} />
        <rect x={-84} y={-236} width={168} height={30} rx={10} fill="#526173" stroke={line} strokeWidth={4} />
        <ellipse cx={0} cy={-236} rx={84} ry={17} fill="#66778C" stroke={line} strokeWidth={4} />
      </g>

      {dimFactor > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#080D15" opacity={dimFactor} />}
    </g>
  );
};
