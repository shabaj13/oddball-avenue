import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {evalShotSequence, type ShotDef} from '../../engine/camera/presets';
import type {ImpactHit} from '../../engine/camera/motion';
import {CRUNCH_T, END_REAL, KABOOM_T, SHOT_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'bobby_hook', why: 'Ep6 v2 reusable cinematic preset shot sequence', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, END_REAL, 44)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

export function impactAt(rt: number) {
  const dt = rt - KABOOM_T;
  return dt >= 0 && dt < 0.35 ? Math.exp(-dt * 9.5) * 0.9 : 0;
}
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

/** Declarative 13-shot cinematic edit using reusable 9:16 camera presets (zero static monologue holds!). */
const EP6_SHOTS: ShotDef[] = [
  // 0–2.45s: Two-shot establishing Smart Toaster ($4.99 fee) + angry Bobby slamming burnt toast
  {
    id: 'establish_toast',
    start: 0.0,
    end: 2.45,
    preset: 'twoShot',
    target: [0.80, 1.05, -0.26],
    offset: [0.02, 0.04, -0.10],
    move: [0.08, -0.06, -0.34],
    fov: 48,
    fovEnd: 46,
    cInf: 11,
  },
  // 2.45–4.92s: Tight reaction push-in on furious Bobby ("charge me $4.99 to burn my bread?!")
  {
    id: 'bobby_react_hook',
    start: 2.45,
    end: SHOT_REAL.jack_dry,
    preset: 'reaction',
    target: [1.26, 1.12, -0.10],
    offset: [0.16, 0.02, 0.06],
    move: [-0.08, -0.04, -0.22],
    fov: 41,
    fovEnd: 38,
    cInf: 15,
    rackFrom: [0.42, 0.96, -0.33],
    rackDur: 0.38,
  },
  // 4.92–8.57s: Dry Jack medium -> subtle push-in close-up ("Lightly Golden tier. Classic rookie mistake.")
  {
    id: 'jack_dry',
    start: SHOT_REAL.jack_dry,
    end: SHOT_REAL.richie_flex,
    preset: 'closeup',
    target: [-0.56, 1.06, -1.04],
    offset: [-0.02, 0.08, 0.62],
    move: [0.0, -0.04, -0.36],
    fov: 41,
    fovEnd: 38.5,
    cInf: 15,
    whipIn: 0.24,
  },
  // 8.57–11.80s: Richie confident entrance holding paper receipt ("Relax, it's tax-deductible.")
  {
    id: 'richie_receipt',
    start: SHOT_REAL.richie_flex,
    end: 11.80,
    preset: 'medium',
    target: [3.42, 1.08, -1.18],
    offset: [0.04, 0.04, 0.05],
    move: [-0.06, -0.04, -0.24],
    fov: 44,
    fovEnd: 42,
    cInf: 13,
    whipIn: 0.30,
  },
  // 11.80–13.70s: Insert shot straight onto Blender's glowing BAGEL button & Smart Toaster slots!
  {
    id: 'bagel_insert',
    start: 11.80,
    end: 13.70,
    preset: 'insert',
    target: [0.43, 0.92, -0.18],
    offset: [0.0, 0.06, 0.22],
    move: [0.02, -0.03, -0.18],
    fov: 39,
    fovEnd: 36,
    cInf: 18,
  },
  // 13.70–14.35s: Quick comedic Bobby suspicious/unimpressed reaction beat
  {
    id: 'bobby_blink_beat',
    start: 13.70,
    end: 14.35,
    preset: 'closeup',
    target: [1.28, 1.12, -0.10],
    offset: [0.0, 0.02, 0.14],
    fov: 39,
    cInf: 16,
  },
  // 14.35–15.40s: Richie smug finish ("Lightwork.")
  {
    id: 'richie_lightwork',
    start: 14.35,
    end: SHOT_REAL.toaster_error,
    preset: 'closeup',
    target: [3.42, 1.10, -1.18],
    offset: [0.0, 0.04, 0.18],
    move: [0.0, 0.0, -0.18],
    fov: 38,
    fovEnd: 36,
    cInf: 16,
  },
  // 15.40–17.05s: Dramatic insert push onto flashing SUBSCRIPTION EXPIRED!! screen
  {
    id: 'toaster_error',
    start: SHOT_REAL.toaster_error,
    end: 17.05,
    preset: 'insert',
    target: [0.42, 0.96, -0.17],
    offset: [0.0, 0.02, -0.10],
    move: [0.0, 0.0, -0.16],
    fov: 36,
    fovEnd: 33.5,
    cInf: 17,
    whipIn: 0.24,
  },
  // 17.05–18.98s: Low-angle furious Bobby raising both hands ("holding my breakfast hostage!")
  {
    id: 'bobby_hostage',
    start: 17.05,
    end: SHOT_REAL.timmy_crunch,
    preset: 'lowAngle',
    target: [1.26, 1.08, -0.10],
    offset: [0.02, 0.04, 0.22],
    move: [0.02, 0.04, -0.18],
    roll: -0.025,
    fov: 45,
    fovEnd: 42,
    cInf: 15,
  },
  // 18.98–21.44s: Timmy cheerful medium shot chewing charcoal toast ("free crunch upgrade!")
  {
    id: 'timmy_crunch',
    start: SHOT_REAL.timmy_crunch,
    end: SHOT_REAL.richie_phone,
    preset: 'medium',
    target: [-1.34, 1.00, -0.22],
    offset: [-0.02, 0.04, -0.02],
    move: [0.03, -0.02, -0.22],
    fov: 42,
    fovEnd: 39.5,
    cInf: 14,
    whipIn: 0.26,
  },
  // 21.44–24.23s: Richie startled checking buzzing phone ("oven renewal?"), kitchen door framed behind!
  {
    id: 'richie_phone',
    start: SHOT_REAL.richie_phone,
    end: SHOT_REAL.kaboom_payoff,
    preset: 'medium',
    target: [3.46, 1.06, -1.20],
    offset: [-0.14, 0.02, 0.06],
    move: [-0.04, 0.0, -0.24],
    fov: 44,
    fovEnd: 42,
    cInf: 13,
    whipIn: 0.26,
  },
  // 24.23–25.82s: Pull-back on kitchen explosion, turbulent smoke & flying sparks behind stunned Richie
  {
    id: 'kaboom_payoff',
    start: SHOT_REAL.kaboom_payoff,
    end: 25.82,
    preset: 'medium',
    target: [3.62, 1.18, -1.45],
    offset: [-0.28, 0.06, 0.55],
    move: [-0.12, 0.08, 0.55],
    fov: 47,
    fovEnd: 51,
    cInf: 11,
  },
  // 25.82–27.82s: Tight punchline close-up on deadpan Jack ("Yeah, that tracks.")
  {
    id: 'jack_punchline',
    start: 25.82,
    end: END_REAL,
    preset: 'closeup',
    target: [-0.56, 1.06, -1.04],
    offset: [-0.02, 0.06, 0.42],
    move: [0.0, -0.02, -0.24],
    fov: 39,
    fovEnd: 36.5,
    cInf: 16,
    whipIn: 0.24,
  },
];

const EP6_IMPACTS: ImpactHit[] = [
  {t: 0.14, amp: 0.028},
  {t: 13.30, amp: 0.018},
  {t: SHOT_REAL.toaster_error + 0.05, amp: 0.022},
  {t: 17.98, amp: 0.026},
  {t: CRUNCH_T, amp: 0.024},
  {t: KABOOM_T, amp: 0.068, roll: 0.045},
  {t: 26.55, amp: 0.016},
];

export function customCamAt(rt: number): Cam {
  return evalShotSequence(EP6_SHOTS, rt, EP6_IMPACTS);
}
