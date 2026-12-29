import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {LINE_BOUNDS, SHOT_REAL} from './timeline';

export const SFX: Sfx[] = [
  cue(0.05, 'oddball_ep8_emu/sfx/boom.wav', 'Opening hook boom sting', 0.24),
  cue(SHOT_REAL.hattie_farm + 0.05, 'oddball_ep8_emu/sfx/wheat_rustle.wav', 'Wheat rustle at Hattie Farm', 0.22),
  cue(LINE_BOUNDS['02_hattie_crops'][0] + 0.55, 'oddball_ep8_emu/sfx/sack_thud.wav', 'Empty grain sack thud', 0.28),
  cue(LINE_BOUNDS['02_hattie_crops'][0] + 1.55, 'oddball_ep8_emu/sfx/sweat_plink.wav', 'Hattie sweat drop', 0.22),
  cue(SHOT_REAL.army_camp + 0.12, 'oddball_ep8_emu/sfx/megaphone_bark.wav', 'Major megaphone bark', 0.24),
  cue(LINE_BOUNDS['03_major_send'][1] - 0.55, 'oddball_ep8_emu/sfx/desk_slam.wav', 'Major slams command desk', 0.34),
  cue(SHOT_REAL.duke_checkpoint + 0.05, 'oddball_ep8_emu/sfx/rifle_bolt.wav', 'Duke clutches rifle bolt click', 0.26),
  cue(LINE_BOUNDS['04_duke_fast'][0] + 0.95, 'oddball_ep8_emu/sfx/sweat_plink.wav', 'Duke nervous sweat drop', 0.22),
  cue(SHOT_REAL.emu_field + 0.10, 'oddball_ep8_emu/sfx/emu_flutter.wav', 'Rigged emus sprint flutter', 0.28),
  cue(SHOT_REAL.emu_field + 0.65, 'oddball_ep8_emu/sfx/running_steps.wav', 'Duke running & stumbling', 0.26),
  cue(LINE_BOUNDS['05_nora_chase'][1] - 0.55, 'oddball_ep8_emu/sfx/gun_jam.wav', 'Machine gun jams dry', 0.32),
  cue(SHOT_REAL.army_camp_2 + 0.10, 'oddball_ep8_emu/sfx/megaphone_bark.wav', 'Angry Major megaphone buzz', 0.28),
  cue(LINE_BOUNDS['06_major_feath'][0] + 0.6, 'oddball_ep8_emu/sfx/desk_slam.wav', 'Angry desk slam', 0.26),
  cue(SHOT_REAL.hattie_farm_2 + 0.12, 'oddball_ep8_emu/sfx/emu_flutter.wav', 'Extra emus enter pecking', 0.28),
  cue(LINE_BOUNDS['07_hattie_back'][0] + 0.4, 'oddball_ep8_emu/sfx/crop_peck.wav', 'Emus peck at crops', 0.28),
  cue(SHOT_REAL.duke_checkpoint_2 + 0.20, 'oddball_ep8_emu/sfx/flag_snap.wav', 'White surrender flag snap', 0.30),
  cue(LINE_BOUNDS['09_nora_end'][1] + 0.04, 'oddball_ep8_emu/sfx/boom.wav', 'Final undefeated boom sting', 0.30),
];
