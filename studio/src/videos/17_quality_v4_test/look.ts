import type {Tod} from '../../engine/look/look';
import type {EnvPreset} from '../../engine/look/env';

export const STORE_FX = false;
// Engine v4 Six-Pillar Quality Showcase flags:
export const IBL: EnvPreset = 'golden';
export const IBL_INTENSITY = 0.92;
export const NO_GLOBAL_LIGHTS = true; // SetBefore provides calibrated warm-golden key + cool sky rim without double-wash
export const WORLD_INK = false;       // Clean PBR 3D realism on world props while 2D characters retain bold black outlines!
export const CAPTIONS_V2 = true;      // Active word highlight + spring pop
export const SOUND_V2 = true;         // Voice-sidechained music + stereo ambience + higher SFX punch ceiling
export const DOF_SCALE = 0.68;        // Rich shallow depth-of-field bokeh on background buildings & trees

export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = () => 0.0;
