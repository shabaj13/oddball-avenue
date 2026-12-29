import type {Tod} from '../../engine/look/look';
import type {EnvPreset} from '../../engine/look/env';

export const STORE_FX = false;
export const NO_GLOBAL_LIGHTS = true;
export const IBL: EnvPreset = 'golden';
export const IBL_INTENSITY = 0.55;
export const DOF_SCALE = 0;
export const MOTION_BLUR = false;
export const CAPTIONS_V2 = false;
export const SOUND_V2 = false;
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = () => 0.0;