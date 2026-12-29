import {Effect, BlendFunction} from 'postprocessing';
import {Uniform, Vector2} from 'three';

const FRAG = /* glsl */ `
uniform vec2 vel;
uniform float radialVel;
uniform float strength;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float speed = length(vel) + abs(radialVel);
  if (speed < 0.0008 || strength <= 0.001) {
    outputColor = inputColor;
    return;
  }
  vec2 dir = vel + (uv - vec2(0.5)) * radialVel;
  float maxLen = 0.055;
  float len = length(dir);
  if (len > maxLen) dir *= maxLen / len;
  dir *= strength;

  vec4 acc = vec4(0.0);
  const int SAMPLES = 11;
  float totalW = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float fi = (float(i) / float(SAMPLES - 1)) - 0.5;
    float w = 1.0 - abs(fi) * 0.65;
    vec2 suv = clamp(uv + dir * fi, vec2(0.001), vec2(0.999));
    acc += texture2D(inputBuffer, suv) * w;
    totalW += w;
  }
  outputColor = acc / totalW;
}
`;

export class MotionBlurEffect extends Effect {
  constructor() {
    super('MotionBlurEffect', FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, any>([
        ['vel', new Uniform(new Vector2(0, 0))],
        ['radialVel', new Uniform(0)],
        ['strength', new Uniform(1.0)],
      ]),
    });
  }

  setVelocity(vx: number, vy: number, radial = 0, strength = 1.0) {
    (this.uniforms.get('vel')!.value as Vector2).set(vx, vy);
    this.uniforms.get('radialVel')!.value = radial;
    this.uniforms.get('strength')!.value = strength;
  }
}
