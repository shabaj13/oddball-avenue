import type {Tod} from '../../engine/look/look';
import type {EnvPreset} from '../../engine/look/env';

export const STORE_FX = false;
// Engine v5 Six-Pillar + Unbroken One-Take + Directional Motion Blur Showcase
export const IBL: EnvPreset = 'golden';
export const IBL_INTENSITY = 0.88;
export const NO_GLOBAL_LIGHTS = true;
export const WORLD_INK = false;
export const CAPTIONS_V2 = true;
export const SOUND_V2 = true;
export const MOTION_BLUR = true;
export const DOF_SCALE = 0.72;

export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = () => 0.0;
