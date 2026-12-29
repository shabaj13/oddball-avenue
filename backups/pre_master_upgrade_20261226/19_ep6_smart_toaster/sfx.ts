import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {CRUNCH_T, KABOOM_T, LINE_BOUNDS, SHOT_REAL} from './timeline';

export const SFX: Sfx[] = [
  cue(0.14, 'oddball_ep6_toaster/sfx/toast_slam.wav', 'Bobby slams smoking burnt toast onto the diner counter', 0.30),
  cue(SHOT_REAL.jack_dry, 'oddball_ep6_toaster/sfx/whip.wav', 'Whip pan to Jack dry reaction', 0.24),
  cue(SHOT_REAL.richie_flex, 'oddball_ep6_toaster/sfx/whip.wav', 'Whip pan to Richie flexing at chrome espresso counter', 0.26),
  cue(SHOT_REAL.toaster_error + 0.06, 'oddball_ep6_toaster/sfx/error_buzz.wav', 'Smart toaster LCD flashes SUBSCRIPTION EXPIRED', 0.28),
  cue(SHOT_REAL.timmy_crunch, 'oddball_ep6_toaster/sfx/ding.wav', 'Timmy holds up charcoal toast cheerfully', 0.22),
  cue(CRUNCH_T, 'oddball_ep6_toaster/sfx/crunch.wav', 'Loud rock crunch bite on charcoal toast', 0.32),
  cue(LINE_BOUNDS['06_richie2'][0] - 0.10, 'oddball_ep6_toaster/sfx/phone_buzz.wav', 'Richie phone buzzes with oven renewal alert', 0.28),
  cue(KABOOM_T, 'oddball_ep6_toaster/sfx/kaboom.wav', 'Massive kitchen oven explosion behind counter door', 0.38),
  cue(LINE_BOUNDS['07_jack2'][1] + 0.05, 'oddball_ep6_toaster/sfx/boom.wav', 'Final deadpan sting on Jack Yeah that tracks', 0.26),
];
