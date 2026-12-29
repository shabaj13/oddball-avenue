import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  cue(0.62, 'whoosh_soft', 'Camera flies smoothly through open car window into cabin', 0.24),
  cue(1.86, 'pop_soft', 'Bobby nervous blink and sweat drop in cabin close-up', 0.16),
  cue(3.62, 'whoosh', 'Camera pulls back out of car window to reveal crosswalk', 0.25),
  cue(4.92, 'click', 'Bobby taps glowing 10X brake trigger on wheel', 0.26),
  cue(R.esc_slam + 0.02, 'impact', '10X brake locks wheels dead in half an inch', 0.30),
  cue(R.esc_slam + 0.06, 'slide', 'Brief tire skid and chassis pitch bounce', 0.20),
  cue(8.30, 'boing', 'Bobby launches straight through windshield onto hood', 0.26),
  cue(8.48, 'shutter', 'Windshield crack punch on impact', 0.22),
  cue(9.35, 'ding', 'Sign flips to 0 days as camera cranes up', 0.22),
];
