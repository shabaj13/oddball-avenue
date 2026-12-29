import type {Tod} from '../../engine/look/look';
import type {EnvPreset} from '../../engine/look/env';
import type {GradeParams} from '../../engine/look/ink';

export const STORE_FX = false;
export const NO_GLOBAL_LIGHTS = true;
export const IBL: EnvPreset = 'night';
export const IBL_INTENSITY = 0.14;
export const DOF_SCALE = 0.90;
export const MOTION_BLUR = true;
export const CAPTIONS_V2 = true;
export const SOUND_V2 = true;
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = () => 0.06;

/** Ep7 calibrated grade matched to v4_009.5s / v4_050.0s:
 *  - Deeper shadow curve (lit/shadow ~2.5x–3.2x contrast)
 *  - Explicit BT.709 violet shadow tint (+Cb=0.060, +Cr=0.022 -> RGB +9/-6/+28, hue ~260°)
 *  - Warm amber highlight lift (-Cb, +Cr)
 *  - Calmer gallery saturation (no candy-red clipping) & framing vignette */
export const GRADE: GradeParams = {
  ky: [0.0, 0.095, 0.255, 0.54, 0.80, 0.935, 0.99],
  sat: [0.82, 0.88, 0.96],
  tintS: [0.048, 0.016],
  tintM: [0.008, 0.003],
  tintH: [-0.014, 0.010],
  vig: [0.42, 0.32],
};
export const GRADE_BLACK: [number, number, number] = [14 / 255, 10 / 255, 32 / 255];