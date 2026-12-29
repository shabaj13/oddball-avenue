import {type Sfx, cue} from '../../engine/audio/sfx_api';

// Layered Engine v4 SFX Mix:
// - Pre-cut whooshes lead visual whips by ~0.12s
// - Sub-bass chest booms reinforce comedic impacts cleanly at -14 LUFS master
export const SFX: Sfx[] = [
  cue(0.10, 'oddball_quality_v4/sfx/skid.wav', 'Richie purple coupe screeches onto crosswalk curb', 0.42),
  cue(0.22, 'oddball_quality_v4/sfx/boom.wav', 'Impact sub hit as tire taps Bobby red sneaker', 0.55),
  cue(2.82, 'oddball_quality_v4/sfx/whoosh.wav', 'Snap whip-pan over to cafe espresso counter', 0.46),
  cue(4.95, 'oddball_quality_v4/sfx/clink.wav', 'Jack drops steaming espresso cup onto oak bar', 0.48),
  cue(6.62, 'oddball_quality_v4/sfx/whoosh.wav', 'Fast whip-cut to heated Bobby reaction', 0.42),
  cue(6.78, 'oddball_quality_v4/sfx/slam.wav', 'Bobby slaps both hands on cafe wood bar', 0.56),
  cue(8.18, 'oddball_quality_v4/sfx/ding.wav', 'Bright punchline chime on Jack deadpan deliver', 0.44),
  cue(8.88, 'oddball_quality_v4/sfx/boom.wav', 'Final bass sting on "Yeah, that tracks."', 0.58),
];
