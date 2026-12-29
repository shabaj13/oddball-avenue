import type {Tod} from '../../engine/look/look';
import type {EnvPreset} from '../../engine/look/env';
import type {GradeParams} from '../../engine/look/ink';

export const STORE_FX = false;
export const NO_GLOBAL_LIGHTS = true;
export const IBL: EnvPreset = 'golden';
export const IBL_INTENSITY = 0.26;
export const DOF_SCALE = 0.65;
export const MOTION_BLUR = false;
export const CAPTIONS_V2 = true;
export const SOUND_V2 = true;
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = () => 0.05;

export const GRADE: GradeParams = {
  ky: [0.0, 0.070, 0.235, 0.56, 0.82, 0.945, 0.99],
  sat: [0.88, 0.96, 1.04],
  tintS: [0.044, 0.016],
  tintM: [0.006, 0.004],
  tintH: [-0.018, 0.012],
  vig: [0.40, 0.28],
};
export const GRADE_BLACK: [number, number, number] = [20 / 255, 13 / 255, 36 / 255];
