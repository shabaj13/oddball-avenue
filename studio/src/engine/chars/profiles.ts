/**
 * Oddball Avenue — Character Silhouette Proportions, Identity & Personality Rig Profiles
 *
 * Preserves locked Phase 3 CHARACTER_BIBLE.md colors, outfits, accessories, and head designs
 * while giving every character:
 *   1. Distinct silhouette proportions (recognizable in pure black silhouette!)
 *   2. Individual personality-driven movement, blink, posture & reaction timings
 */

export type CastWho = 'mr_zero' | 'richie' | 'lexi' | 'timmy' | 'bobby' | 'jack' | 'vincenzo';

export type SilhouetteSpec = {
  /** Overall height scale matching CHARACTER_BIBLE head-height ratios */
  heightScale: number;
  /** Head scale [x, y, z] */
  headScale: [number, number, number];
  /** Torso capsule radius & cylinder length */
  torsoRadius: number;
  torsoLen: number;
  /** Extra horizontal shoulder broadening multiplier (suit pads / stocky build) */
  torsoWidthMul: number;
  /** Torso depth multiplier */
  torsoDepthMul: number;
  /** Shoulder socket X & Y relative to hip pivot */
  shoulderX: number;
  shoulderY: number;
  /** Torso center Y relative to hip pivot */
  torsoY: number;
  /** Head pivot Y relative to hip pivot */
  headY: number;
  /** Hip pivot height above ground (controls leg length!) */
  hipY: number;
  /** Leg socket X spacing */
  hipX: number;
  /** Limb stroke radii */
  armRadius: number;
  legRadius: number;
  /** Hand sphere radius */
  handRadius: number;
  /** Shoe scale [x, y, z] */
  shoeScale: [number, number, number];
  /** Whether character displays clean side ears */
  ears: boolean;
  /** Locked signature palette (for reference sheets & material consistency) */
  palette: {
    name: string;
    role: string;
    headsTall: string;
    primary: string;
    secondary: string;
    accent: string;
    hair: string;
    shoe: string;
  };
};

export type PersonalityRig = {
  /** Default gesture transition blend duration (s) — lower = snappier */
  defaultBlend: number;
  /** Cartoon back-out overshoot amount */
  overshoot: number;
  /** Idle breathing frequency (rad/s) */
  breathFreq: number;
  /** Lateral weight-shift sway amplitude (m) */
  swayAmp: number;
  /** Idle vertical bob amplitude (m) */
  bobAmp: number;
  /** Speaking vertical bounce amplitude (m) */
  talkBobAmp: number;
  /** Speaking bounce frequency (rad/s) */
  talkFreq: number;
  /** Speaking head nod amplitude (rad) */
  headNodAmp: number;
  /** Hand fidget jitter scale */
  handJitter: number;
  /** Default resting torso tilt [pitch, yaw, roll] */
  baseLean: [number, number, number];
  /** Default resting head tilt [pitch, yaw, roll] */
  baseHead: [number, number, number];
  /** Auto-blink frequency multiplier (lower = slower tired blinks) */
  blinkScale: number;
  /** Squash-and-stretch multiplier */
  squashScale: number;
  /** Micro-tremble intensity during angry/frustrated/rage */
  angryShake: number;
  /** Short personality tagline */
  personality: string;
};

export type CharacterProfile = {
  id: CastWho;
  silhouette: SilhouetteSpec;
  rig: PersonalityRig;
};

/**
 * Controlled silhouette variation — every character reads differently even as a pure black cutout:
 *   Timmy  (~3.00 heads): Shortest, big round head, compact hoodie, bouncy stance
 *   Lexi   (~3.20 heads): Sleek medium-compact, ponytail silhouette, poised hip stance
 *   Bobby  (~3.25 heads): Stocky broader hoodie, thicker arms/hands, chunky sneakers, backwards cap brim + tuft
 *   Jack   (~3.25 heads): Relaxed lean casual build, gentle slump, unhurried posture
 *   Richie (~3.35 heads): Tall, broad tailored suit shoulders, longest sleek legs, pompadour, sunglasses
 *   Mr. Zero (~3.50 heads): Tallest, slim elongated coat silhouette
 */
export const CHARACTER_PROFILES: Record<CastWho, CharacterProfile> = {
  bobby: {
    id: 'bobby',
    silhouette: {
      heightScale: 0.97,
      headScale: [1.02, 0.93, 0.95],
      torsoRadius: 0.178,
      torsoLen: 0.22,
      torsoWidthMul: 1.08,
      torsoDepthMul: 1.04,
      shoulderX: 0.180,
      shoulderY: 0.41,
      torsoY: 0.24,
      headY: 0.675,
      hipY: 0.515,
      hipX: 0.088,
      armRadius: 0.030,
      legRadius: 0.029,
      handRadius: 0.064,
      shoeScale: [1.04, 0.74, 1.62],
      ears: true,
      palette: {
        name: 'Bobby Brown',
        role: 'The Dramatic Hothead',
        headsTall: '~3.25 heads',
        primary: '#E62E2D',
        secondary: '#F27D16',
        accent: '#2F353B',
        hair: '#3B281B',
        shoe: '#E62E2D',
      },
    },
    rig: {
      defaultBlend: 0.13,
      overshoot: 1.75,
      breathFreq: 3.0,
      swayAmp: 0.016,
      bobAmp: 0.011,
      talkBobAmp: 0.003,
      talkFreq: 4.0,
      headNodAmp: 0.012,
      handJitter: 0.35,
      baseLean: [0.04, 0, 0],
      baseHead: [0.02, 0, 0],
      blinkScale: 1.15,
      squashScale: 1.32,
      angryShake: 0.012,
      personality: 'Easily frustrated, quick sharp reactions, aggressive pointing, exaggerated gestures',
    },
  },

  jack: {
    id: 'jack',
    silhouette: {
      heightScale: 1.00,
      headScale: [0.99, 0.93, 0.94],
      torsoRadius: 0.155,
      torsoLen: 0.255,
      torsoWidthMul: 0.96,
      torsoDepthMul: 0.95,
      shoulderX: 0.148,
      shoulderY: 0.425,
      torsoY: 0.255,
      headY: 0.695,
      hipY: 0.545,
      hipX: 0.076,
      armRadius: 0.024,
      legRadius: 0.025,
      handRadius: 0.052,
      shoeScale: [0.90, 0.65, 1.54],
      ears: true,
      palette: {
        name: 'Jack Miller',
        role: 'The Sarcastic Straight-Man',
        headsTall: '~3.25 heads',
        primary: '#0077E6',
        secondary: '#FF6B00',
        accent: '#3B4248',
        hair: '#4A3525',
        shoe: '#0077E6',
      },
    },
    rig: {
      defaultBlend: 0.34,
      overshoot: 0.25,
      breathFreq: 1.55,
      swayAmp: 0.008,
      bobAmp: 0.004,
      talkBobAmp: 0.002,
      talkFreq: 3.5,
      headNodAmp: 0.008,
      handJitter: 0.20,
      baseLean: [0.03, 0, -0.02],
      baseHead: [0.04, 0, -0.03],
      blinkScale: 0.72,
      squashScale: 0.42,
      angryShake: 0.0,
      personality: 'Tired & sarcastic, deadpan expressions, slow heavy reactions, side-eye darts, subtle shrugs',
    },
  },

  richie: {
    id: 'richie',
    silhouette: {
      heightScale: 1.06,
      headScale: [0.95, 0.91, 0.93],
      torsoRadius: 0.168,
      torsoLen: 0.275,
      torsoWidthMul: 1.15,
      torsoDepthMul: 0.94,
      shoulderX: 0.192,
      shoulderY: 0.45,
      torsoY: 0.265,
      headY: 0.725,
      hipY: 0.59,
      hipX: 0.082,
      armRadius: 0.025,
      legRadius: 0.025,
      handRadius: 0.056,
      shoeScale: [0.84, 0.58, 1.72],
      ears: true,
      palette: {
        name: 'Richie Rich',
        role: 'The Arrogant Show-Off',
        headsTall: '~3.35 heads',
        primary: '#6A28C6',
        secondary: '#F2B705',
        accent: '#FFFFFF',
        hair: '#18181C',
        shoe: '#1A1A22',
      },
    },
    rig: {
      defaultBlend: 0.28,
      overshoot: 0.55,
      breathFreq: 1.75,
      swayAmp: 0.011,
      bobAmp: 0.005,
      talkBobAmp: 0.002,
      talkFreq: 3.6,
      headNodAmp: 0.010,
      handJitter: 0.22,
      baseLean: [-0.05, 0, 0.01],
      baseHead: [-0.04, 0, 0.03],
      blinkScale: 0.85,
      squashScale: 0.68,
      angryShake: 0.003,
      personality: 'Overconfident manipulative salesman, slow deliberate glides, smug posture, signature shades lift on shock',
    },
  },

  timmy: {
    id: 'timmy',
    silhouette: {
      heightScale: 0.90,
      headScale: [1.07, 0.97, 0.98],
      torsoRadius: 0.156,
      torsoLen: 0.20,
      torsoWidthMul: 0.95,
      torsoDepthMul: 1.02,
      shoulderX: 0.146,
      shoulderY: 0.375,
      torsoY: 0.215,
      headY: 0.635,
      hipY: 0.465,
      hipX: 0.072,
      armRadius: 0.024,
      legRadius: 0.024,
      handRadius: 0.054,
      shoeScale: [0.98, 0.70, 1.44],
      ears: true,
      palette: {
        name: 'Timmy',
        role: 'The Clumsy Wildcard',
        headsTall: '~3.0 heads',
        primary: '#1FA84F',
        secondary: '#C2A679',
        accent: '#FFFFFF',
        hair: '#B68D5C',
        shoe: '#1FA84F',
      },
    },
    rig: {
      defaultBlend: 0.15,
      overshoot: 1.85,
      breathFreq: 3.3,
      swayAmp: 0.022,
      bobAmp: 0.016,
      talkBobAmp: 0.003,
      talkFreq: 4.2,
      headNodAmp: 0.014,
      handJitter: 0.35,
      baseLean: [0.02, 0, 0.02],
      baseHead: [-0.02, 0, 0.04],
      blinkScale: 1.25,
      squashScale: 1.42,
      angryShake: 0.006,
      personality: 'Enthusiastic & naive, bouncy quick reactions, expressive hands, energetic prop & phone interactions',
    },
  },

  lexi: {
    id: 'lexi',
    silhouette: {
      heightScale: 0.98,
      headScale: [1.0, 0.93, 0.95],
      torsoRadius: 0.150,
      torsoLen: 0.23,
      torsoWidthMul: 0.96,
      torsoDepthMul: 0.94,
      shoulderX: 0.146,
      shoulderY: 0.40,
      torsoY: 0.235,
      headY: 0.665,
      hipY: 0.535,
      hipX: 0.072,
      armRadius: 0.022,
      legRadius: 0.023,
      handRadius: 0.050,
      shoeScale: [0.88, 0.64, 1.48],
      ears: true,
      palette: {
        name: 'Lexi',
        role: 'The Fearless Strategist',
        headsTall: '~3.2 heads',
        primary: '#6E1FA8',
        secondary: '#2D303A',
        accent: '#FFFFFF',
        hair: '#1A1A1F',
        shoe: '#6E1FA8',
      },
    },
    rig: {
      defaultBlend: 0.22,
      overshoot: 0.70,
      breathFreq: 2.1,
      swayAmp: 0.010,
      bobAmp: 0.006,
      talkBobAmp: 0.002,
      talkFreq: 3.8,
      headNodAmp: 0.010,
      handJitter: 0.28,
      baseLean: [-0.01, 0, 0],
      baseHead: [0, 0, 0.02],
      blinkScale: 0.95,
      squashScale: 0.75,
      angryShake: 0.004,
      personality: 'Sharp, confident, poised strategist',
    },
  },

  mr_zero: {
    id: 'mr_zero',
    silhouette: {
      heightScale: 1.10,
      headScale: [0.94, 0.92, 0.93],
      torsoRadius: 0.158,
      torsoLen: 0.30,
      torsoWidthMul: 1.06,
      torsoDepthMul: 0.92,
      shoulderX: 0.174,
      shoulderY: 0.47,
      torsoY: 0.275,
      headY: 0.755,
      hipY: 0.61,
      hipX: 0.076,
      armRadius: 0.023,
      legRadius: 0.023,
      handRadius: 0.052,
      shoeScale: [0.84, 0.58, 1.74],
      ears: true,
      palette: {
        name: 'Mr. Zero',
        role: 'The Smooth Mastermind',
        headsTall: '~3.5 heads',
        primary: '#18191C',
        secondary: '#D61F26',
        accent: '#3A3D42',
        hair: '#141418',
        shoe: '#141519',
      },
    },
    rig: {
      defaultBlend: 0.38,
      overshoot: 0.15,
      breathFreq: 1.35,
      swayAmp: 0.005,
      bobAmp: 0.003,
      talkBobAmp: 0.001,
      talkFreq: 3.2,
      headNodAmp: 0.006,
      handJitter: 0.12,
      baseLean: [-0.02, 0, 0],
      baseHead: [0.02, 0, 0],
      blinkScale: 0.60,
      squashScale: 0.35,
      angryShake: 0.0,
      personality: 'Calm, unhurried, unsettlingly polite mastermind',
    },
  },

  vincenzo: {
    id: 'vincenzo',
    silhouette: {
      heightScale: 0.96,
      headScale: [1.01, 0.93, 0.96],
      torsoRadius: 0.162,
      torsoLen: 0.24,
      torsoWidthMul: 1.00,
      torsoDepthMul: 1.04,
      shoulderX: 0.158,
      shoulderY: 0.415,
      torsoY: 0.245,
      headY: 0.685,
      hipY: 0.525,
      hipX: 0.080,
      armRadius: 0.025,
      legRadius: 0.027,
      handRadius: 0.055,
      shoeScale: [0.96, 0.72, 1.58],
      ears: true,
      palette: {
        name: 'Vincenzo',
        role: '1911 Louvre Handyman',
        headsTall: '~3.18 heads',
        primary: '#F4F1E8',
        secondary: '#6B8BA4',
        accent: '#3A2B24',
        hair: '#2B1D16',
        shoe: '#4B3629',
      },
    },
    rig: {
      defaultBlend: 0.20,
      overshoot: 1.05,
      breathFreq: 2.55,
      swayAmp: 0.015,
      bobAmp: 0.008,
      talkBobAmp: 0.002,
      talkFreq: 3.8,
      headNodAmp: 0.010,
      handJitter: 0.30,
      baseLean: [0.06, 0, 0],
      baseHead: [0.02, 0, -0.02],
      blinkScale: 1.25,
      squashScale: 0.92,
      angryShake: 0.006,
      personality: 'Polite, shifty, quietly stubborn 1911 Italian handyman with handlebar mustache & flat cap',
    },
  },
};
