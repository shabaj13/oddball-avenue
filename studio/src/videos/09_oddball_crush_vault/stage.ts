import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

type HudJarCard = {
  leftPct: number; topPct: number; widthPct: number;
  num: string; name: string; status: string; tone: 'cyan' | 'red' | 'blue'; pulse?: number;
};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
  pressY: number;
  crushedSafe: boolean;
  buttonPressed: boolean;
  lasersOn: boolean;
  goldTrophy: boolean;
  trophySliced: boolean;
  cashVault: boolean;
  jarsRevealed: boolean;
  heroJar04?: V3;
  drainBlue: boolean;
  scoreMode: 'vault' | 'laser' | 'win' | 'harvest' | 'drainBlue';
  alarmRed: boolean;
  hud?: {jars?: HudJarCard[]; part2?: boolean};
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];

  let pressY = 2.65;
  let crushedSafe = true;
  let buttonPressed = false;
  let lasersOn = false;
  let goldTrophy = false;
  let trophySliced = false;
  let cashVault = false;
  let jarsRevealed = false;
  let heroJar04: V3 | undefined;
  let drainBlue = false;
  let scoreMode: 'vault' | 'laser' | 'win' | 'harvest' | 'drainBlue' = 'vault';
  let alarmRed = false;
  let hud: {jars?: HudJarCard[]; part2?: boolean} | undefined;

  switch (s.name) {
    case 'shot1': {
      // Req #1 (0-1.35s): Open on press ALREADY falling on Frame 1, Jack & Timmy (#B68D5C) in close-up reaction (50-75% frame)!
      const fall = Math.min(1, lf / 38);
      pressY = 2.15 - fall * 0.62;
      crushedSafe = false;
      P.push(
        {who: 'jack', p: [-0.36, 0, 7.2], ...seq(lf, [[0, 'slump', 'surprised'], [18, 'shrug', 'smirk']]), talk: true, sweat: true, gaze: 'cam'},
        {who: 'timmy', p: [0.38, 0, 7.25], act: 'bounce', expr: 'surprised', sweat: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot1_slam': {
      // 1.35-2.67s: Quick slam cut crushing safe beside Bobby
      const slam = Math.min(1, lf / 10);
      pressY = 2.1 - slam * 0.56;
      P.push(
        {who: 'bobby', p: [0.55, 0, 7.2], act: 'flex', expr: 'angry', sweat: true, gaze: [-1.05, 0.4, 6.95]},
        {who: 'jack', p: [-0.2, 0, 7.2], act: 'shrug', expr: 'smirk', talk: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot1b': {
      pressY = 1.62 - Math.min(0.18, lf * 0.003);
      P.push({who: 'jack', p: [0, 0, 7.2], act: 'point', pointUp: true, expr: 'smirk', talk: true, sweat: true, gaze: 'cam'});
      break;
    }
    case 'shot2': {
      pressY = 6.2;
      P.push({who: 'mrzero', p: [0, 2.18, 4.15], act: 'point', expr: 'smug', talk: true, gaze: 'cam'});
      break;
    }
    case 'shot2_rule2': {
      pressY = 2.05 - Math.min(0.65, (lf / 55) * 0.65);
      P.push(
        {who: 'jack', p: [-0.35, 0, 6.7], act: 'slump', expr: 'worried', sweat: true, gaze: [0, 2.4, 4.15]},
        {who: 'bobby', p: [0.45, 0, 6.75], act: 'flex', expr: 'angry', sweat: true, gaze: [0, 2.4, 4.15]},
      );
      break;
    }
    case 'shot2b': {
      pressY = 2.2;
      P.push(
        {who: 'bobby', p: [0.65, 0, 5.1], ...seq(lf, [[0, 'push', 'angry'], [35, 'flex', 'angry'], [75, 'point', 'angry']]), talk: true, sweat: true, gaze: 'cam'},
        {who: 'jack', p: [-0.35, 0, 5.4], act: 'cross', expr: 'smirk', gaze: [0.65, 1.2, 5.1]},
      );
      break;
    }
    case 'shot3': {
      pressY = 2.15;
      P.push({who: 'timmy', p: [0.3, 0, 4.7], ...seq(lf, [[0, 'point', 'happy'], [55, 'think', 'happy']]), pointUp: true, talk: true, gaze: [0.1, 1.65, 3.28]});
      break;
    }
    case 'shot3b': {
      pressY = 2.15;
      buttonPressed = lf > 18;
      alarmRed = buttonPressed;
      scoreMode = buttonPressed ? 'laser' : 'vault';
      P.push({who: 'timmy', p: [0.45, 0, 4.5], ...seq(lf, [[0, 'cheer', 'happy'], [18, 'push', 'happy']]), talk: true, gaze: [1.1, 0.95, 4.4]});
      break;
    }
    case 'shot4': {
      buttonPressed = true;
      lasersOn = true;
      alarmRed = true;
      scoreMode = 'laser';
      pressY = 1.88;
      P.push({who: 'jack', p: [-0.2, 0, 6.75], ...seq(lf, [[0, 'slump', 'surprised'], [28, 'shrug', 'angry']]), talk: true, sweat: true, gaze: 'cam'});
      break;
    }
    case 'shot5': {
      buttonPressed = true;
      lasersOn = true;
      goldTrophy = true;
      alarmRed = true;
      scoreMode = 'laser';
      pressY = 1.78;
      trophySliced = lf > 48;
      P.push({who: 'richie', p: [0.55, 0, 6.95], ...seq(lf, [[0, 'proud', 'smug'], [48, 'shrug', 'worried']]), prop: 'phone', talk: true, sweat: trophySliced, gaze: 'cam'});
      break;
    }
    case 'shot6': {
      buttonPressed = true;
      lasersOn = true;
      alarmRed = true;
      scoreMode = 'laser';
      pressY = 1.65;
      P.push(
        {who: 'lexi', p: [-0.35, 0, 6.65], act: 'point', expr: 'angry', talk: true, gaze: 'cam'},
        {who: 'jack', p: [0.45, 0, 6.7], act: 'idle', expr: 'worried', gaze: [-0.35, 1.3, 6.65]},
      );
      break;
    }
    case 'shot6b': {
      // Req #3 (29.2-32.0s): Close side-on razor-thin 90-deg snap of Jack sliding into floor seam beside falling press!
      buttonPressed = true;
      lasersOn = true;
      alarmRed = true;
      scoreMode = 'laser';
      const flat = Math.min(0.98, lf / 12);
      const dropY = lf < 30 ? 0 : -Math.min(0.55, ((lf - 30) / 28) * 0.55);
      pressY = lf < 30 ? 1.65 : Math.max(0.52, 1.65 - ((lf - 30) / 24) * 1.13);
      P.push(
        {who: 'jack', p: [0, dropY, 6.65], act: 'idle', expr: 'smirk', flat, gaze: 'cam'},
        {who: 'lexi', p: [-0.95, dropY, 6.65], act: 'idle', expr: 'angry', flat, talk: lf < 68, gaze: 'cam'},
      );
      break;
    }
    case 'shot6c': {
      // 32.0-33.69s: Press slams shut on floor seam!
      buttonPressed = true;
      scoreMode = 'laser';
      pressY = 0.42;
      P.push(
        {who: 'jack', p: [0, -0.68, 6.65], act: 'idle', expr: 'smirk', flat: 0.98, gaze: 'cam'},
      );
      break;
    }
    case 'shot7': {
      crushedSafe = false;
      buttonPressed = true;
      cashVault = true;
      scoreMode = 'win';
      pressY = 2.95;
      P.push(
        {who: 'bobby', p: [-0.75, 0, 6.85], ...seq(lf, [[0, 'cheer', 'happy'], [35, 'push', 'happy']]), talk: true, gaze: [0, 0.95, 6.8]},
        {who: 'timmy', p: [0.85, 0, 6.9], act: 'cheer', expr: 'happy', gaze: [0, 0.95, 6.8]},
      );
      break;
    }
    case 'shot8': {
      crushedSafe = false;
      cashVault = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push(
        {who: 'lexi', p: [-0.72, 0, 6.95], act: 'push', expr: 'angry', talk: true, gaze: [0.78, 1.15, 6.95]},
        {who: 'bobby', p: [0.78, 0, 6.95], act: 'slump', expr: 'surprised', gaze: [-0.72, 1.15, 6.95]},
      );
      break;
    }
    case 'shot8_jars': {
      // Req #2 Angle 1 (38.65-40.35s): Lexi (high ponytail + purple tie) points at glowing Extraction Jars!
      crushedSafe = false;
      jarsRevealed = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push(
        {who: 'lexi', p: [-1.05, 0, 6.65], act: 'point', expr: 'angry', talk: true, gaze: [0, 1.15, 5.75]},
        {who: 'jack', p: [0.95, 0, 6.7], act: 'slump', expr: 'worried', gaze: [0.78, 1.15, 5.75]},
      );
      hud = {
        jars: [
          {leftPct: 37, topPct: 47, widthPct: 24, num: '#01', name: 'TIM-01', status: 'HARVESTED', tone: 'cyan'},
          {leftPct: 63, topPct: 47, widthPct: 24, num: '#04', name: 'JACK MILLER', status: 'LOCKED', tone: 'red'},
        ],
      };
      break;
    }
    case 'shot8_jar_cu': {
      // Req #2 Angle 2 (40.35-41.96s): Close-up on Jars #01-#03 missing cartoons + crisp code overlay labels!
      crushedSafe = false;
      jarsRevealed = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push(
        {who: 'lexi', p: [-1.05, 0, 6.65], act: 'point', expr: 'angry', talk: true, gaze: [-0.26, 1.18, 5.75]},
      );
      hud = {
        jars: [
          {leftPct: 28, topPct: 48, widthPct: 28, num: '#01', name: 'MISSING #01', status: '2D INK HARVESTED', tone: 'cyan'},
          {leftPct: 72, topPct: 48, widthPct: 28, num: '#03', name: 'MISSING #03', status: '2D INK HARVESTED', tone: 'cyan'},
        ],
      };
      break;
    }
    case 'shot8b_jack': {
      // Req #2 Angle 3 (41.96-43.35s): Tight close-up on Jack's shocked face synced to "Quick question: why does jar four..."
      crushedSafe = false;
      jarsRevealed = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push({who: 'jack', p: [0, 0, 7.25], view: 'front', act: 'shrug', expr: 'worried', talk: true, sweat: true, gaze: 'cam'});
      break;
    }
    case 'shot8b_drain': {
      // Req #2 Angle 4 (43.35-44.88s): Drain starting on Jar #04 w/ crisp code overlay SPECIMEN #04 / JACK MILLER!
      crushedSafe = false;
      jarsRevealed = true;
      drainBlue = true;
      scoreMode = 'drainBlue';
      pressY = 6.2;
      heroJar04 = [0.22, 1.18, 7.85];
      P.push({who: 'jack', p: [-0.55, 0, 7.2], view: 'front', act: 'shrug', expr: 'surprised', talk: true, gaze: 'cam'});
      hud = {
        jars: [
          {leftPct: 62, topPct: 48, widthPct: 44, num: '#04', name: 'JACK MILLER', status: 'DRAIN STARTING...', tone: 'blue', pulse: 0.7},
        ],
      };
      break;
    }
    case 'shot9': {
      crushedSafe = false;
      jarsRevealed = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push({who: 'mrzero', p: [0, 2.18, 4.15], view: 'front', act: 'present', expr: 'smug', prop: 'extractor', talk: true, gaze: 'cam'});
      break;
    }
    case 'shot9b': {
      crushedSafe = false;
      jarsRevealed = true;
      lasersOn = true;
      alarmRed = true;
      scoreMode = 'harvest';
      pressY = 6.2;
      P.push(
        {who: 'mrzero', p: [0, 2.18, 4.15], view: 'front', act: 'point', expr: 'smug', prop: 'extractor', talk: true, gaze: 'cam'},
      );
      break;
    }
    case 'shot10_jar': {
      // Req #5 New Final 5s (pt 1, 3.0s): Full-frame pulsing BLUE Jar #04 + Jack whisper + Code Overlay + "PART 2 ->"
      crushedSafe = false;
      drainBlue = true;
      scoreMode = 'drainBlue';
      pressY = 6.2;
      heroJar04 = [0, 1.25, 8.2];
      P.push({who: 'jack', p: [0, 0.36, 7.75], view: 'front', act: 'slump', expr: 'worried', talk: true, sweat: true, gaze: 'cam'});
      hud = {
        jars: [
          {
            leftPct: 50,
            topPct: 26,
            widthPct: 58,
            num: '#04',
            name: 'JACK MILLER',
            status: `INK DRAIN: ${Math.min(89, Math.round(24 + (lf / 90) * 65))}%`,
            tone: 'blue',
            pulse: 0.5 + 0.5 * Math.sin(f * 0.45),
          },
        ],
        part2: true,
      };
      break;
    }
    case 'shot10_loop': {
      // Req #5 New Final 5s (pt 2, 2.0s): Pulsing blue Jar #04 + "PART 2 ->", then pressing steel ceiling drops into Frame-1 loop pose!
      crushedSafe = false;
      drainBlue = true;
      scoreMode = 'drainBlue';
      const loopDrop = Math.max(0, (lf - 36) / 24);
      pressY = 3.2 - loopDrop * 1.05; // Lands right on y = 2.15 matching Frame 1 (shot1)!
      heroJar04 = [0, 1.25, 8.2];
      P.push({who: 'jack', p: [0, 0.36, 7.75], view: 'front', act: 'slump', expr: 'surprised', sweat: true, gaze: 'cam'});
      hud = {
        jars: [
          {
            leftPct: 50,
            topPct: 26,
            widthPct: 58,
            num: '#04',
            name: 'JACK MILLER',
            status: 'DRAINING... 99%',
            tone: 'blue',
            pulse: 0.5 + 0.5 * Math.sin(f * 0.55),
          },
        ],
        part2: true,
      };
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
    clock: 22.0 + f / 30 / 60,
    nStoryCars: 0,
    pressY,
    crushedSafe,
    buttonPressed,
    lasersOn,
    goldTrophy,
    trophySliced,
    cashVault,
    jarsRevealed,
    heroJar04,
    drainBlue,
    scoreMode,
    alarmRed,
    hud,
  };
}
