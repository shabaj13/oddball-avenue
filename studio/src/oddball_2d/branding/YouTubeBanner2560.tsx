import React from 'react';
import {
  Bobby2D,
  ChromeToaster2D,
  Jack2D,
  Lexi2D,
  MrZero2D,
  Richie2D,
  Timmy2D,
} from '../index';

/**
 * Official YouTube Channel Banner (2560x1440) for Oddball Avenue.
 * - Mobile/All-Devices Safe Zone: center 1546x423 (x: 507..2053, y: 508.5..931.5)
 * - Desktop Strip: 2560x423 (y: 508.5..931.5)
 * - TV Full Canvas: 2560x1440
 * All 6 Phase 3 cast members + glowing toaster + ODDBALL AVENUE emblem sit cleanly inside the 1546x423 safe box!
 */
export const YouTubeBanner2560: React.FC = () => {
  const line = '#141B26';

  return (
    <svg width={2560} height={1440} viewBox="0 0 2560 1440" style={{backgroundColor: '#0E192D'}}>
      <defs>
        <linearGradient id="ytSkyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#091324" />
          <stop offset="48%" stopColor="#173056" />
          <stop offset="100%" stopColor="#264C7D" />
        </linearGradient>
        <radialGradient id="ytCenterGlow" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#2979FF" stopOpacity={0.38} />
          <stop offset="65%" stopColor="#142C52" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#091324" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ytToasterAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.78} />
          <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ytGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A3240" />
          <stop offset="100%" stopColor="#121720" />
        </linearGradient>
        <clipPath id="safeCastClip">
          {/* Clips lower legs cleanly at bottom of desktop/mobile safe strip (y=932) while keeping TV sky lush */}
          <rect x={0} y={495} width={2560} height={437} />
        </clipPath>
        <radialGradient id="ytCastGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4A8FE2" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#142C52" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* === TV FULL SKY & RADIAL SUNBURST (2560x1440) === */}
      <rect x={0} y={0} width={2560} height={1440} fill="url(#ytSkyGrad)" />
      <rect x={0} y={0} width={2560} height={1440} fill="url(#ytCenterGlow)" />

      {/* Subtle Comic Sunburst Rays centered at (1280, 720) */}
      {Array.from({length: 20}).map((_, i) => {
        const angle = i * 18;
        const colors = ['#0077E6', '#FF6B00', '#1FA84F', '#6E1FA8', '#E62E2D'];
        return (
          <polygon
            key={i}
            points="1280,720 1170,-400 1390,-400"
            fill={colors[i % colors.length]}
            opacity={0.10}
            transform={`rotate(${angle}, 1280, 720)`}
          />
        );
      })}

      {/* Stylized Cartoon Clouds + Crescent Moon (TV Upper Region) */}
      <circle cx={2160} cy={230} r={78} fill="#FFE999" opacity={0.88} />
      <circle cx={2195} cy={210} r={70} fill="#0F213D" />
      {[
        {x: 360, y: 260, s: 1.15},
        {x: 920, y: 210, s: 0.9},
        {x: 1680, y: 245, s: 1.05},
      ].map((c, idx) => (
        <g key={idx} transform={`translate(${c.x}, ${c.y}) scale(${c.s})`} opacity={0.22}>
          <ellipse cx={0} cy={12} rx={120} ry={34} fill="#9BC4FF" />
          <circle cx={-45} cy={-4} r={38} fill="#9BC4FF" />
          <circle cx={15} cy={-16} r={48} fill="#9BC4FF" />
          <circle cx={68} cy={-2} r={30} fill="#9BC4FF" />
        </g>
      ))}

      {/* === ODDBALL CITY VECTOR SKYLINE & DESKTOP STOREFRONTS (fills 2560px Desktop Strip cleanly!) === */}
      {/* Distant City Silhouette */}
      <path
        d="M 0 920 L 0 600 L 110 600 L 110 530 L 220 530 L 220 620 L 340 620 L 340 490 L 470 490 L 470 570 L 620 570 L 620 515 L 780 515 L 780 590 L 1780 590 L 1780 510 L 1940 510 L 1940 575 L 2090 575 L 2090 480 L 2230 480 L 2230 565 L 2380 565 L 2380 520 L 2560 520 L 2560 920 Z"
        fill="#11223B"
        stroke={line}
        strokeWidth={3}
      />

      {/* Left Desktop Wing: ODD GOODS & JAVA JOE'S Storefronts (x: 40..480, visible on Desktop & TV!) */}
      <g transform="translate(45, 515)">
        <rect x={0} y={40} width={225} height={370} fill="#8C3B2B" stroke={line} strokeWidth={4} />
        <rect x={225} y={80} width={205} height={330} fill="#365973" stroke={line} strokeWidth={4} />
        {/* Striped Awning */}
        <polygon points="-10,165 235,165 245,205 -20,205" fill="#E62E2D" stroke={line} strokeWidth={3.5} />
        {[15, 75, 135, 195].map((sx, idx) => (
          <rect key={idx} x={sx} y={168} width={28} height={34} fill="#FFF7EB" />
        ))}
        {/* ODD GOODS Sign */}
        <rect x={20} y={62} width={185} height={54} rx={8} fill="#FFD60A" stroke={line} strokeWidth={3.5} />
        <text x={112} y={99} textAnchor="middle" fill="#111111" fontFamily="Impact, Arial Black, sans-serif" fontSize={32} letterSpacing={1.5}>
          ODD GOODS
        </text>
        {/* Warm glowing shop windows */}
        <rect x={25} y={225} width={175} height={120} rx={8} fill="#FCE49C" stroke={line} strokeWidth={3.5} opacity={0.85} />
        <rect x={250} y={195} width={155} height={140} rx={8} fill="#8FE8F7" stroke={line} strokeWidth={3.5} opacity={0.65} />
        {/* JAVA JOE'S Sign */}
        <rect x={245} y={108} width={165} height={48} rx={8} fill="#1FA84F" stroke={line} strokeWidth={3.5} />
        <text x={327} y={142} textAnchor="middle" fill="#FFFFFF" fontFamily="Impact, Arial Black, sans-serif" fontSize={28} letterSpacing={1.2}>
          JAVA JOE&apos;S
        </text>
      </g>

      {/* Right Desktop Wing: ODD CORNER DINER + MR. ZERO LAB TOWER (x: 2075..2515, visible on Desktop & TV!) */}
      <g transform="translate(2085, 515)">
        <rect x={0} y={70} width={210} height={340} fill="#44305E" stroke={line} strokeWidth={4} />
        <rect x={210} y={25} width={220} height={385} fill="#25303F" stroke={line} strokeWidth={4} />
        {/* Neon Diner Sign */}
        <rect x={16} y={95} width={178} height={54} rx={10} fill="#FF6B00" stroke={line} strokeWidth={3.5} />
        <text x={105} y={132} textAnchor="middle" fill="#FFFFFF" fontFamily="Impact, Arial Black, sans-serif" fontSize={28} letterSpacing={1}>
          ODD DINER
        </text>
        <rect x={24} y={195} width={162} height={135} rx={8} fill="#FFE394" stroke={line} strokeWidth={3.5} opacity={0.85} />
        {/* Zero Corp Sleek Windows */}
        <rect x={242} y={72} width={156} height={38} rx={6} fill="#18191C" stroke="#E62E2D" strokeWidth={3} />
        <text x={320} y={100} textAnchor="middle" fill="#E62E2D" fontFamily="Impact, Arial Black, sans-serif" fontSize={24} letterSpacing={2}>
          ZERO LABS
        </text>
        {[140, 215, 290].map((wy, i) => (
          <rect key={i} x={242} y={wy} width={156} height={42} rx={6} fill="#38D1E6" opacity={0.45} stroke={line} strokeWidth={3} />
        ))}
      </g>

      {/* === TV LOWER SIDEWALK & STREET BAND (y: 932..1440) === */}
      <rect x={0} y={928} width={2560} height={512} fill="url(#ytGroundGrad)" stroke={line} strokeWidth={4} />
      <rect x={0} y={928} width={2560} height={32} fill="#505C6E" stroke={line} strokeWidth={3} />
      {/* Dashed Yellow Road Markings (TV Bottom Area) */}
      {Array.from({length: 11}).map((_, i) => (
        <rect key={i} x={90 + i * 235} y={1140} width={120} height={18} rx={6} fill="#F2B705" opacity={0.68} />
      ))}

      {/* Soft Twilight Rim Glows behind Left & Right Cast Trios so dark hair pops! */}
      <ellipse cx={730} cy={760} rx={275} ry={185} fill="url(#ytCastGlow)" />
      <ellipse cx={1845} cy={760} rx={275} ry={185} fill="url(#ytCastGlow)" />

      {/* === ALL 6 LOCKED CHARACTERS INSIDE 1546x423 MOBILE-SAFE BAND! === */}
      {/* Safe Area Box: x = 507..2053, y = 508.5..931.5 */}
      <g clipPath="url(#safeCastClip)">
        {/* LEFT TRIO (x = 550..905) */}
        <Timmy2D
          x={578}
          y={970}
          scale={0.73}
          facing={1}
          viseme="closed"
          happy
          blink={false}
          leftArmDeg={10}
          rightArmDeg={-28}
        />
        {/* Glowing Cyan Toaster held by Timmy */}
        <g transform="translate(625, 805)">
          <circle cx={0} cy={-6} r={54} fill="url(#ytToasterAura)" />
          <ChromeToaster2D x={0} y={0} scale={0.56} glowing leverDown glowPulse={0.95} />
        </g>

        <Lexi2D
          x={728}
          y={975}
          scale={0.79}
          facing={1}
          viseme="closed"
          blink={false}
          hipHand
          rightBrowLift={3}
        />

        <Jack2D
          x={868}
          y={985}
          scale={0.82}
          facing={1}
          viseme="closed"
          blink={false}
          shrugArmDeg={22}
          shrugElbowDeg={-38}
          rightBrowLiftPx={6}
          eyeLookX={2}
        />

        {/* RIGHT TRIO (x = 1690..2000) */}
        <Bobby2D
          x={1705}
          y={985}
          scale={0.82}
          facing={-1}
          viseme="open"
          blink={false}
          pointArmAngleDeg={58}
          fistArmAngleDeg={12}
          browPressPx={6}
          eyeLookX={2}
        />

        <Richie2D
          x={1845}
          y={990}
          scale={0.82}
          facing={-1}
          viseme="closed"
          headTiltDeg={-3}
        />

        <MrZero2D
          x={1980}
          y={1000}
          scale={0.83}
          facing={-1}
          viseme="closed"
          blink={false}
          handsInPockets
          rightBrowLift={4}
        />
      </g>

      {/* === CENTER BRANDING LOCKUP (DEAD-CENTER IN 1546x423 SAFE ZONE) === */}
      <g transform="translate(1280, 695)">
        {/* Comic Shadow + Main Yellow Plaque */}
        <rect x={-305} y={-114} width={610} height={162} rx={24} fill="#111111" transform="translate(10, 12)" />
        <rect x={-305} y={-114} width={610} height={162} rx={24} fill="#FFD60A" stroke="#111111" strokeWidth={8} />
        <circle cx={-281} cy={-90} r={5} fill="#111111" />
        <circle cx={281} cy={-90} r={5} fill="#111111" />
        <circle cx={-281} cy={24} r={5} fill="#111111" />
        <circle cx={281} cy={24} r={5} fill="#111111" />

        <text
          x={0}
          y={-38}
          textAnchor="middle"
          fill="#111111"
          fontFamily="Impact, Arial Black, sans-serif"
          fontSize={70}
          letterSpacing={4}
        >
          ODDBALL
        </text>
        <text
          x={0}
          y={28}
          textAnchor="middle"
          fill="#0077E6"
          stroke="#111111"
          strokeWidth={3.5}
          paintOrder="stroke"
          fontFamily="Impact, Arial Black, sans-serif"
          fontSize={64}
          letterSpacing={5}
        >
          AVENUE
        </text>

        {/* Official Tagline Pill (ample padding inside red pill!) */}
        <g transform="translate(0, 92)">
          <rect x={-315} y={-28} width={630} height={54} rx={16} fill="#111111" transform="translate(6, 7)" />
          <rect x={-315} y={-28} width={630} height={54} rx={16} fill="#E62E2D" stroke="#111111" strokeWidth={5.5} />
          <text
            x={0}
            y={7}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial Black, sans-serif"
            fontSize={19.5}
            letterSpacing={1.2}
          >
            BIG PERSONALITIES • RIDICULOUS SITUATIONS
          </text>
        </g>

        {/* Format Badge below Tagline */}
        <g transform="translate(0, 152)">
          <rect x={-225} y={-20} width={450} height={40} rx={12} fill="#111824" stroke="#4FE3F7" strokeWidth={3} />
          <text
            x={0}
            y={7}
            textAnchor="middle"
            fill="#8AF4FF"
            fontFamily="Arial Black, sans-serif"
            fontSize={18}
            letterSpacing={1.8}
          >
            ORIGINAL 2D CARTOONS &amp; SHORTS
          </text>
        </g>
      </g>

      {/* === TV FOOTER BADGE (Visible on TV below desktop strip, y > 980) === */}
      <text
        x={1280}
        y={1045}
        textAnchor="middle"
        fill="#CBD7E8"
        opacity={0.75}
        fontFamily="Arial Black, sans-serif"
        fontSize={26}
        letterSpacing={4}
      >
        NEW EPISODES &amp; SHORTS • SEASON 1 NOW PLAYING
      </text>
    </svg>
  );
};
