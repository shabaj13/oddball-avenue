import React from 'react';

/**
 * Unified Downtown Oddball Avenue 2D flat-vector backdrop - v3 Upgrade:
 * - Lighter, colored muted outlines (#5C4D48) + slightly desaturated environment so characters pop
 * - Unified top-left -> down-right cast shadows on awnings, buildings, signs, and ground
 * - Lived-in storefront interiors (pendant lamps, shelves, posters, potted plants, subtle shop signage)
 * - Deep forest-teal/cream contrast behind Jack's close-up (zero white-on-white awning merge!)
 * - Larger purple-and-gold car grounded with strong shadow & perspective-matched two parking spaces
 * - Bigger, brighter lock-chirp sparkle rays
 */
export const UnifiedDowntownStreet: React.FC<{
  cloudOffsetPx: number;
  chirpPulse: number; // 0..1 for bright lock-chirp starburst
}> = ({cloudOffsetPx, chirpPulse}) => {
  const bgLine = '#5C4D48';

  return (
    <g>
      <defs>
        <linearGradient id="oaSkyV3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72BBE8" />
          <stop offset="100%" stopColor="#C4E1F5" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={2600} height={1500} fill="url(#oaSkyV3)" />

      {/* Drifting Cartoon Clouds */}
      <g transform={`translate(${cloudOffsetPx}, 0)`} fill="#F7FBFF" opacity={0.9}>
        <path d="M 110 250 Q 110 205 160 205 Q 185 170 235 182 Q 285 175 305 210 Q 345 215 340 250 Z" />
        <path d="M 760 190 Q 760 152 805 152 Q 832 120 880 134 Q 928 132 944 165 Q 978 170 972 190 Z" />
        <path d="M 1290 245 Q 1290 210 1332 210 Q 1360 182 1405 196 Q 1448 192 1462 222 Q 1490 226 1485 245 Z" />
      </g>

      {/* === LEFT 1-STORY CORNER SHOP (ODDBALL BAKERY) === */}
      <g stroke={bgLine} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={-60} y={470} width={450} height={510} fill="#A95C4A" />
        {/* Right-side shadow face from top-left sun */}
        <rect x={365} y={470} width={25} height={510} fill="#874536" stroke="none" />
        <rect x={-70} y={445} width={470} height={34} fill="#D9CBB2" />
        {/* Cornice drop shadow */}
        <rect x={-60} y={479} width={450} height={10} fill="#7B3E31" opacity={0.35} stroke="none" />

        {/* Storefront display window with warm interior & bakery props */}
        <rect x={28} y={670} width={295} height={245} rx={6} fill="#6C8C9E" />
        {/* Muted warm interior shelf + pendant lamp + potted plant */}
        <rect x={44} y={770} width={160} height={140} fill="#8E7963" opacity={0.55} stroke="none" />
        <rect x={54} y={795} width={115} height={12} rx={3} fill="#D7C4A3" opacity={0.65} stroke="none" />
        <circle cx={155} cy={712} r={14} fill="#F2D07E" opacity={0.75} stroke="none" />
        <line x1={155} y1={672} x2={155} y2={698} stroke="#4C5F6B" strokeWidth={3} />
        {/* Small window poster & plant */}
        <rect x={225} y={745} width={68} height={82} rx={4} fill="#D9CBB2" opacity={0.8} stroke={bgLine} strokeWidth={2} />
        <circle cx={259} cy={778} r={14} fill="#D48B59" opacity={0.85} stroke="none" />
        <path d="M 55 885 L 95 885 L 88 913 L 62 913 Z" fill="#B56D4A" />
        <circle cx={75} cy={872} r={18} fill="#4D8F55" />
        {/* Glass reflection lines */}
        <line x1={82} y1={686} x2={44} y2={762} stroke="#BFD9E8" strokeWidth={6} strokeLinecap="round" opacity={0.55} />
        <line x1={116} y1={686} x2={52} y2={812} stroke="#BFD9E8" strokeWidth={4} strokeLinecap="round" opacity={0.45} />

        {/* Awning cast shadow onto wall/window */}
        <path d="M 0 675 L 368 675 L 382 695 L 10 695 Z" fill="#3D312E" opacity={0.35} stroke="none" />
        {/* Muted sage-teal awning behind Bobby (contrasts cleanly with red hoodie & orange cap!) */}
        <path d="M 12 605 L 348 605 L 368 675 L -6 675 Z" fill="#2A8479" />
        {[35, 110, 185, 260].map((ax, i) => (
          <path key={i} d={`M ${ax} 607 L ${ax + 38} 607 L ${ax + 44} 673 L ${ax - 2} 673 Z`} fill="#D8E5E2" stroke="none" />
        ))}
        <path d="M 12 605 L 348 605 L 368 675 L -6 675 Z" fill="none" stroke={bgLine} strokeWidth={2.5} />
      </g>

      {/* === MAIN 2-STORY DOWNTOWN BRICK BLOCK (CORNER COFFEE & ODD GOODS) === */}
      <g stroke={bgLine} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={385} y={330} width={760} height={650} fill="#B5604C" />
        {/* Right-edge building shadow side */}
        <rect x={1115} y={330} width={30} height={650} fill="#8F4838" stroke="none" />
        <rect x={375} y={302} width={780} height={36} fill="#D9CBB2" />
        <rect x={385} y={338} width={760} height={11} fill="#7B3E31" opacity={0.32} stroke="none" />

        {/* Brick mortar accents */}
        <g stroke="#8F4838" strokeWidth={2} opacity={0.5}>
          <line x1={430} y1={390} x2={475} y2={390} />
          <line x1={740} y1={410} x2={795} y2={410} />
          <line x1={1035} y1={380} x2={1085} y2={380} />
        </g>

        {/* 2nd-story windows with sill shadows */}
        {[465, 650, 835, 995].map((wx, idx) => (
          <g key={idx}>
            <rect x={wx + 5} y={400} width={96} height={140} rx={4} fill="#7B3E31" opacity={0.32} stroke="none" />
            <rect x={wx} y={395} width={96} height={140} rx={4} fill="#7395A8" />
            <line x1={wx + 12} y1={412} x2={wx + 32} y2={450} stroke="#B8D4E3" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
            <line x1={wx} y1={465} x2={wx + 96} y2={465} stroke="#D9CBB2" strokeWidth={5} />
            <rect x={wx - 6} y={530} width={108} height={15} fill="#D9CBB2" />
          </g>
        ))}

        {/* Left Bay Signboard + Muted Coral-Tan Awning + Cafe Window */}
        <rect x={445} y={585} width={330} height={58} rx={4} fill="#D9CBB2" />
        <text x={610} y={623} textAnchor="middle" fill="#5C4238" stroke="none" fontFamily="Arial Black, sans-serif" fontSize="24" fontWeight="900">
          ODD GOODS
        </text>
        <path d="M 424 712 L 808 712 L 822 732 L 434 732 Z" fill="#3D312E" opacity={0.38} stroke="none" />
        <path d="M 435 645 L 792 645 L 808 712 L 420 712 Z" fill="#C4665E" />
        {[472, 548, 624, 700].map((ax, i) => (
          <path key={i} d={`M ${ax} 647 L ${ax + 38} 647 L ${ax + 42} 710 L ${ax - 4} 710 Z`} fill="#E8DAD5" stroke="none" />
        ))}
        <path d="M 435 645 L 792 645 L 808 712 L 420 712 Z" fill="none" stroke={bgLine} strokeWidth={2.5} />

        {/* Cafe window with warm muted interior */}
        <rect x={460} y={712} width={220} height={268} fill="#5C7685" />
        <rect x={480} y={795} width={175} height={180} fill="#7B6B58" opacity={0.45} stroke="none" />
        <circle cx={570} cy={755} r={14} fill="#E6C373" opacity={0.75} stroke="none" />
        <rect x={505} y={840} width={52} height={64} rx={3} fill="#D9CBB2" opacity={0.72} stroke={bgLine} strokeWidth={1.8} />
        <rect x={702} y={732} width={96} height={248} fill="#6E4634" />
        <rect x={718} y={752} width={64} height={115} fill="#658394" />

        {/* RIGHT BAY BEHIND JACK (Shifted cleanly inside Beat 1 edge so "JAVA JOE" is 100% readable!) */}
        <rect x={822} y={585} width={206} height={58} rx={4} fill="#D9CBB2" />
        <text x={925} y={623} textAnchor="middle" fill="#2A4D48" stroke="none" fontFamily="Arial Black, sans-serif" fontSize="22" fontWeight="900">
          JAVA JOE
        </text>
        <path d="M 818 712 L 1110 712 L 1122 732 L 828 732 Z" fill="#3D312E" opacity={0.38} stroke="none" />
        {/* Deep teal & sage awning — clean value separation behind Jack */}
        <path d="M 822 645 L 1096 645 L 1110 712 L 814 712 Z" fill="#1E736C" />
        {[862, 932, 1002].map((ax, i) => (
          <path key={i} d={`M ${ax} 647 L ${ax + 34} 647 L ${ax + 38} 710 L ${ax - 2} 710 Z`} fill="#4FA198" stroke="none" />
        ))}
        <path d="M 822 645 L 1096 645 L 1110 712 L 814 712 Z" fill="none" stroke={bgLine} strokeWidth={2.5} />
        {/* Warm sunlit golden-amber café interior behind Jack (brighter & richer in close-up!) */}
        <rect x={838} y={712} width={245} height={268} fill="#87735B" />
        <rect x={858} y={808} width={205} height={172} fill="#6B5946" opacity={0.55} stroke="none" />
        <circle cx={960} cy={755} r={16} fill="#FFD97D" opacity={0.85} stroke="none" />
        <rect x={902} y={838} width={66} height={76} rx={4} fill="#E6D8BE" opacity={0.78} stroke={bgLine} strokeWidth={1.8} />
        <line x1={865} y1={724} x2={848} y2={768} stroke="#C8DCE6" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      </g>

      {/* === FAR-RIGHT MATCHING BRICK BUILDING (WITH CAST SHADOW FROM TALLER 2-STORY BLOCK!) === */}
      <g stroke={bgLine} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={1145} y={405} width={620} height={575} fill="#A35440" />
        {/* Directional cast shadow thrown down-right by 2-story neighbor */}
        <polygon points="1145,405 1235,405 1315,975 1145,975" fill="#5E2D23" opacity={0.42} stroke="none" />
        <rect x={1135} y={378} width={640} height={32} fill="#D9CBB2" />
        {[1215, 1380].map((wx, idx) => (
          <rect key={idx} x={wx} y={455} width={88} height={125} rx={4} fill="#6F8FA1" />
        ))}
        <path d="M 1185 645 L 1545 645 L 1560 712 L 1170 712 Z" fill="#C4665E" />
        <rect x={1205} y={712} width={315} height={268} fill="#6C8C9E" />
      </g>

      {/* === CONTINUOUS CONCRETE SIDEWALK + WALL BASE SHADOW + STEPPED CURB === */}
      <rect x={-200} y={975} width={2400} height={240} fill="#C8CDD4" stroke={bgLine} strokeWidth={2.5} />
      {/* Directional building-to-sidewalk cast shadow strip */}
      <rect x={-200} y={976} width={2400} height={36} fill="#5C6470" opacity={0.34} stroke="none" />
      <g stroke="#A3AAB5" strokeWidth={2.5}>
        <line x1={120} y1={975} x2={40} y2={1215} />
        <line x1={430} y1={975} x2={380} y2={1215} />
        <line x1={760} y1={975} x2={750} y2={1215} />
        <line x1={1090} y1={975} x2={1125} y2={1215} />
      </g>
      <rect x={-200} y={1210} width={2400} height={34} fill="#8E96A3" stroke={bgLine} strokeWidth={2.5} />

      {/* === SIDEWALK PROPS (With angled down-right cast shadows matching top-left sun) === */}
      <g transform="translate(52, 0)" stroke={bgLine} strokeWidth={2.5}>
        <polygon points="94,1037 108,1037 165,1072 148,1074" fill="#141921" opacity={0.28} stroke="none" />
        <rect x={92} y={585} width={14} height={453} fill="#848D99" />
        <rect x={36} y={582} width={182} height={48} rx={6} fill="#1F7D53" />
        <text x={127} y={614} textAnchor="middle" fill="#FFFFFF" stroke="none" fontFamily="Arial Black, sans-serif" fontSize="20" fontWeight="900">
          ODDBALL AVE
        </text>
      </g>

      <g transform="translate(210, 915)" stroke={bgLine} strokeWidth={2.5}>
        <ellipse cx={36} cy={90} rx={34} ry={9} fill="#141921" opacity={0.34} stroke="none" />
        <rect x={8} y={24} width={28} height={58} rx={8} fill="#C43B3D" />
        <path d="M 4 26 Q 22 4 40 26 Z" fill="#C43B3D" />
        <rect x={0} y={40} width={10} height={14} rx={3} fill="#B0B8C2" />
        <rect x={34} y={40} width={10} height={14} rx={3} fill="#B0B8C2" />
        <rect x={4} y={76} width={36} height={12} rx={3} fill="#9E2D2F" />
      </g>

      {/* === ASPHALT ROAD + PERSPECTIVE-ALIGNED DOUBLE PARKING SPACES === */}
      <rect x={-200} y={1244} width={2400} height={850} fill="#444A54" stroke={bgLine} strokeWidth={2.5} />
      {/* Curb shadow onto asphalt */}
      <rect x={-200} y={1244} width={2400} height={18} fill="#1E2229" opacity={0.38} stroke="none" />

      {/* Dashed yellow centerline */}
      <g fill="#E5B92D">
        <rect x={-40} y={1790} width={180} height={24} rx={4} />
        <rect x={240} y={1790} width={180} height={24} rx={4} />
        <rect x={520} y={1790} width={180} height={24} rx={4} />
        <rect x={800} y={1790} width={180} height={24} rx={4} />
        <rect x={1080} y={1790} width={180} height={24} rx={4} />
      </g>

      {/* TWO CLEAR PERSPECTIVE-MATCHED WHITE PARKING SPACES (Both stalls 100% visible inside Beat 1 frame!) */}
      <g stroke="#F0F3F7" strokeWidth={13} strokeLinecap="round" opacity={0.94}>
        {/* Left stall */}
        <line x1={195} y1={1345} x2={135} y2={1690} />
        {/* CENTER DIVIDING LINE — unmistakably straddled right under the middle of Richie's car! */}
        <line x1={570} y1={1345} x2={538} y2={1690} />
        {/* Right stall */}
        <line x1={945} y1={1345} x2={965} y2={1690} />
        {/* Outer stall bottom line */}
        <line x1={135} y1={1690} x2={965} y2={1690} />
      </g>

      {/* === BIGGER, GROUNDED RICHIE RICH PURPLE & GOLD CAR STRADDLING BOTH SPACES === */}
      <g transform="translate(550, 1495) scale(1.22) rotate(-4.5)">
        {/* Strong dual-layer contact shadow (soft wide + tight dark core right under tires/chassis) */}
        <ellipse cx={26} cy={62} rx={295} ry={48} fill="#101318" opacity={0.62} />
        <ellipse cx={6} cy={52} rx={245} ry={28} fill="#090B0E" opacity={0.65} />

        {/* Car Tires */}
        <circle cx={-165} cy={46} r={52} fill="#1A1D22" stroke="#111111" strokeWidth={6} />
        <circle cx={-165} cy={46} r={27} fill="#F2B705" stroke="#111111" strokeWidth={4} />
        <circle cx={165} cy={46} r={52} fill="#1A1D22" stroke="#111111" strokeWidth={6} />
        <circle cx={165} cy={46} r={27} fill="#F2B705" stroke="#111111" strokeWidth={4} />

        {/* Sleek Royal Purple Sports Car Body (#6A28C6) */}
        <path
          d="M -270 36 Q -280 -22 -215 -34 L -130 -44 L -62 -106 L 85 -106 L 165 -42 L 245 -28 Q 285 -12 276 38 Q 245 48 215 46 A 54 54 0 0 0 115 46 L -115 46 A 54 54 0 0 0 -215 46 Q -255 46 -270 36 Z"
          fill="#6A28C6"
          stroke="#111111"
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Luxury Gold Trim Stripe */}
        <path d="M -262 6 L 266 6 L 264 20 L -260 20 Z" fill="#F2B705" stroke="#111111" strokeWidth={3.5} />
        {/* Side Windows */}
        <path d="M -105 -42 L -56 -92 L 10 -92 L 10 -42 Z" fill="#9FD6EE" stroke="#111111" strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M 24 -92 L 78 -92 L 142 -42 L 24 -42 Z" fill="#9FD6EE" stroke="#111111" strokeWidth={4.5} strokeLinejoin="round" />
        {/* Blank Gold Medallion Door Crest */}
        <circle cx={-10} cy={-16} r={18} fill="#F2B705" stroke="#111111" strokeWidth={3.5} />
        {/* Headlight & Taillight */}
        <ellipse cx={255} cy={-12} rx={18} ry={11} fill="#FFF3B0" stroke="#111111" strokeWidth={3.5} />
        <rect x={-268} y={-20} width={22} height={18} rx={4} fill="#E62E2D" stroke="#111111" strokeWidth={3.5} />

        {/* BRIGHT FROM FRAME 1 Lock-Chirp Starburst (full opacity, scale-animated — never muddy grey-olive!) */}
        {chirpPulse > 0 && (
          <g transform={`translate(235, -45) scale(${chirpPulse})`}>
            <circle cx={0} cy={0} r={42} fill="none" stroke="#FFF475" strokeWidth={7} />
            <path
              d="M 0 -56 L 13 -19 L 52 -25 L 23 4 L 48 40 L 8 23 L -19 52 L -15 15 L -52 2 L -15 -15 Z"
              fill="#FFE94A"
              stroke="#111111"
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={0} r={14} fill="#FFFFFF" />
          </g>
        )}
      </g>
    </g>
  );
};
