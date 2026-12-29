import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
  scoreMode: 'gauntlet' | 'open' | 'locked';
  alarmRed: boolean;
  vortexRings: boolean;
  turbineJam: boolean;
  cashShredded: boolean;
  jar01Visible: boolean;
  ghost01Out: boolean;
  lasersOn: boolean;
  liftOpen: boolean;
  trapTubeX: number;
  trapTubeY: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];

  let scoreMode: 'gauntlet' | 'open' | 'locked' = 'gauntlet';
  let alarmRed = true;
  let vortexRings = false;
  let turbineJam = false;
  let cashShredded = false;
  let jar01Visible = s.name === 'shot4' || s.name === 'shot4_ghost';
  let ghost01Out = false;
  let lasersOn = false;
  let liftOpen = false;
  let trapTubeX = -0.15;
  let trapTubeY = 6.0;

  switch (s.name) {
    case 'shot1': {
      // 0-4.17s Frame-1 Chaos: Ink-Extractor vortex pulls Bobby violently left while Jack shouts warning!
      vortexRings = true;
      const slide = Math.min(0.65, lf * 0.008);
      P.push(
        {who: 'jack', p: [0.25, 0, 7.05], ...seq(lf, [[0, 'shrug', 'surprised'], [45, 'flex', 'worried']]), talk: true, sweat: true, gaze: [-0.85, 1.0, 6.8]},
        {who: 'bobby', p: [-0.55 - slide, 0, 6.8], act: 'pull', expr: 'angry', flap: Math.sin(lf * 0.7) * 0.75, sweat: true, gaze: [-2.1, 1.1, 6.35]},
      );
      break;
    }
    case 'shot2': {
      // 4.17-7.55s: Tight FS on Mr. Zero on catwalk gripping Ink-Extractor beneath "$2,000,000 DOUBLE OR NOTHING"
      P.push(
        {who: 'mrzero', p: [0, 2.18, 4.15], act: 'present', expr: 'smug', prop: 'extractor', talk: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot2_lift': {
      // 7.55-10.47s ("Reach that lift—or join jar one."): Tight FS on spinning red lasers + Freight Lift!
      lasersOn = true;
      P.push(
        {who: 'jack', p: [-0.35, 0, 6.95], act: 'slump', expr: 'worried', sweat: true, gaze: [2.35, 1.2, 5.45]},
        {who: 'bobby', p: [0.45, 0, 7.0], act: 'flex', expr: 'angry', gaze: [2.35, 1.2, 5.45]},
      );
      break;
    }
    case 'shot3': {
      // 10.47-14.42s: Richie Rich gripping stacked cash flexing next to Vacuum Turbine -> shredded!
      vortexRings = true;
      cashShredded = lf > 42;
      turbineJam = cashShredded;
      P.push(
        {who: 'richie', p: [-0.85, 0, 6.7], ...seq(lf, [[0, 'proud', 'smug'], [42, 'shrug', 'surprised']]), prop: cashShredded ? undefined : 'cash', talk: true, sweat: cashShredded, gaze: 'cam'},
      );
      break;
    }
    case 'shot4': {
      // 14.42-16.50s: Tight MS on Lexi pointing at cracked Jar #01!
      P.push(
        {who: 'lexi', p: [0.3, 0, 6.2], act: 'point', expr: 'angry', talk: true, gaze: [-0.45, 1.0, 5.45]},
      );
      break;
    }
    case 'shot4_ghost': {
      // 16.50-19.37s: #01 Shadow Cartoon Hero escapes shattered Jar #01 glowing cyan while Lexi calls it out!
      ghost01Out = true;
      alarmRed = false;
      P.push(
        {who: 'lexi', p: [0.42, 0, 6.2], act: 'shrug', expr: 'surprised', talk: true, gaze: [-0.3, 1.35, 5.55]},
      );
      break;
    }
    case 'shot5': {
      // 19.37-22.76s: Tight MCU on Jack commanding Timmy ("fold paper-thin right now!")
      lasersOn = true;
      P.push(
        {who: 'jack', p: [-0.3, 0, 6.9], act: 'point', expr: 'angry', talk: true, sweat: true, gaze: [0.55, 1.1, 6.9]},
        {who: 'timmy', p: [0.55, 0, 6.9], act: 'idle', expr: 'happy', gaze: [-0.3, 1.2, 6.9]},
      );
      break;
    }
    case 'shot6': {
      // 22.76-24.80s: Tight MCU on Timmy turning 90° flat ("Bet! Tell my mom my grades were a skill issue!")
      lasersOn = true;
      P.push(
        {who: 'timmy', p: [-0.8, 0, 6.6], act: 'bounce', expr: 'happy', flat: Math.min(0.95, lf / 28), talk: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot6_fly': {
      // 24.80-27.16s: Paper-thin Timmy zips cleanly across spinning red lasers and slams Override Switch!
      const flyP = Math.min(1, lf / 48);
      liftOpen = flyP > 0.85;
      lasersOn = !liftOpen;
      alarmRed = !liftOpen;
      scoreMode = liftOpen ? 'open' : 'gauntlet';
      const tx = -0.8 + flyP * 2.25;
      const ty = Math.sin(flyP * Math.PI) * 0.65;
      P.push(
        {who: 'timmy', p: [tx, ty, 6.35], act: flyP > 0.85 ? 'push' : 'idle', expr: 'happy', flat: 0.96, talk: lf < 38, gaze: 'cam'},
      );
      break;
    }
    case 'shot6b': {
      // 27.16-31.16s: Lasers dead! Bobby cheers & sprints toward open green Freight Lift!
      liftOpen = true;
      alarmRed = false;
      scoreMode = 'open';
      const run = Math.min(1.6, lf * 0.015);
      P.push(
        {who: 'bobby', p: [-0.3 + run * 0.85, 0, 6.65 - run * 0.45], ...seq(lf, [[0, 'cheer', 'happy'], [42, 'walk', 'happy']]), talk: true, gaze: [2.35, 1.2, 5.45]},
        {who: 'lexi', p: [0.45 + run * 0.85, 0, 6.45 - run * 0.45], act: 'walk', expr: 'smirk', gaze: [2.35, 1.2, 5.45]},
      );
      break;
    }
    case 'shot7': {
      // 31.16-34.89s: TRAP! Armored Quartz Cylinder #04 slams straight down around Jack!
      scoreMode = 'locked';
      alarmRed = true;
      trapTubeX = -0.15;
      trapTubeY = Math.max(0, 3.2 - Math.min(1, lf / 14) * 3.2);
      P.push(
        {who: 'jack', p: [-0.15, 0, 6.95], ...seq(lf, [[0, 'walk', 'surprised'], [14, 'shrug', 'worried']]), talk: true, sweat: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot8': {
      // 34.89-37.10s: Tight MS on Lexi & Bobby pounding armored glass around Jack!
      scoreMode = 'locked';
      trapTubeX = -0.15;
      trapTubeY = 0;
      P.push(
        {who: 'lexi', p: [-1.0, 0, 6.95], act: 'push', expr: 'angry', talk: true, gaze: [-0.15, 1.15, 6.95]},
        {who: 'bobby', p: [0.72, 0, 6.95], act: 'push', expr: 'angry', sweat: true, gaze: [-0.15, 1.15, 6.95]},
      );
      break;
    }
    case 'shot8_lock': {
      // 37.10-39.63s: Tight close-up on Jack trapped inside glowing SPECIMEN #04: LOCKED cylinder as Lexi yells!
      scoreMode = 'locked';
      trapTubeX = -0.15;
      trapTubeY = 0;
      P.push(
        {who: 'jack', p: [-0.15, 0, 6.95], view: 'front', act: 'slump', expr: 'worried', sweat: true, gaze: 'cam'},
        {who: 'lexi', p: [-1.0, 0, 6.95], act: 'point', expr: 'angry', talk: true, gaze: [-0.15, 1.15, 6.95]},
      );
      break;
    }
    case 'shot9': {
      // 39.63-43.20s: Mr. Zero tight FS aiming Ink-Extractor forward beneath SPECIMEN #04: LOCKED board!
      scoreMode = 'locked';
      trapTubeX = -0.15;
      trapTubeY = 0;
      P.push(
        {who: 'mrzero', p: [0, 2.18, 4.15], view: 'front', act: 'present', expr: 'smug', prop: 'extractor', talk: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot9b': {
      // 43.20-45.40s: Crimson horror cliffhanger on trapped Jack inside glass jar #04 as Zero fires ("Starting with you.")
      scoreMode = 'locked';
      lasersOn = true;
      trapTubeX = -0.15;
      trapTubeY = 0;
      P.push(
        {who: 'jack', p: [-0.15, 0, 6.95], view: 'front', act: 'slump', expr: 'surprised', sweat: true, gaze: 'cam'},
      );
      break;
    }
  }

  autoGaze(P, []);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: [],
    things: {},
    clock: 22.1 + f / 30 / 60,
    nStoryCars: 0,
    scoreMode,
    alarmRed,
    vortexRings,
    turbineJam,
    cashShredded,
    jar01Visible,
    ghost01Out,
    lasersOn,
    liftOpen,
    trapTubeX,
    trapTubeY,
  };
}
