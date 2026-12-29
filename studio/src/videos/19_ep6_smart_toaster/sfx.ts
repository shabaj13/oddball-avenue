import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {CRUNCH_T, KABOOM_T, LINE_BOUNDS, SHOT_REAL} from './timeline';

export const SFX: Sfx[] = [
  // Hook: burnt toast slam + toaster fee beep + $4.99 payment chime
  cue(0.14, 'oddball_ep6_toaster/sfx/toast_slam.wav', 'Bobby slams smoking burnt toast onto the diner counter', 0.28),
  cue(0.45, 'oddball_ep6_toaster/sfx/toaster_beep.wav', 'Smart toaster electronic beep', 0.22),
  cue(2.70, 'oddball_ep6_toaster/sfx/payment_chime.wav', 'Electronic $4.99 payment charge chime', 0.24),

  // Jack reaction whip
  cue(SHOT_REAL.jack_dry, 'oddball_ep6_toaster/sfx/whip.wav', 'Cut/whip to Jack dry reaction', 0.20),

  // Richie entrance + receipt flick + bagel button insert beep
  cue(SHOT_REAL.richie_flex, 'oddball_ep6_toaster/sfx/whip.wav', 'Whip to Richie sliding in confidently', 0.24),
  cue(9.35, 'oddball_ep6_toaster/sfx/receipt_flick.wav', 'Richie snaps up paper receipt on tax-deductible', 0.22),
  cue(13.05, 'oddball_ep6_toaster/sfx/toaster_beep.wav', 'Glowing Bagel button insert beep', 0.24),
  cue(13.30, 'oddball_ep6_toaster/sfx/toast_pop.wav', 'Toaster mechanical spring pop on bagel gag', 0.22),

  // Subscription expired buzzer + toaster overheat vibration before smoke
  cue(SHOT_REAL.toaster_error + 0.04, 'oddball_ep6_toaster/sfx/error_buzz.wav', 'Smart toaster LCD flashes SUBSCRIPTION EXPIRED', 0.28),
  cue(SHOT_REAL.toaster_error + 0.45, 'oddball_ep6_toaster/sfx/vibrate_hum.wav', 'Toaster mechanical overheat vibration before smoke', 0.22),

  // Timmy crunch beat
  cue(SHOT_REAL.timmy_crunch, 'oddball_ep6_toaster/sfx/ding.wav', 'Timmy holds up charcoal toast cheerfully', 0.20),
  cue(CRUNCH_T, 'oddball_ep6_toaster/sfx/crunch.wav', 'Loud rock crunch bite on charcoal toast', 0.30),

  // Richie buzzing phone -> massive KABOOM + pressurized smoke burst hiss
  cue(LINE_BOUNDS['06_richie2'][0] - 0.10, 'oddball_ep6_toaster/sfx/phone_buzz.wav', 'Richie phone buzzes with oven renewal alert', 0.28),
  cue(KABOOM_T, 'oddball_ep6_toaster/sfx/kaboom.wav', 'Massive kitchen oven explosion behind counter door', 0.36),
  cue(KABOOM_T + 0.12, 'oddball_ep6_toaster/sfx/smoke_hiss.wav', 'Pressurized smoke burst hissing out of kitchen door', 0.24),

  // Final deadpan sting
  cue(LINE_BOUNDS['07_jack2'][1] + 0.05, 'oddball_ep6_toaster/sfx/boom.wav', 'Final deadpan sting on Jack Yeah that tracks', 0.24),
];
