export const cl01 = (x: number) => Math.max(0, Math.min(1, x));

export const sm01 = (x: number) => {
  const t = cl01(x);
  return t * t * (3 - 2 * t);
};

/** Fast launch + snappy deceleration overshoot settle (great for whip pans & snap zooms). */
export function backOut(x: number, s = 1.65): number {
  const t = cl01(x);
  const k = t - 1;
  return 1 + (s + 1) * k * k * k + s * k * k;
}

/** Smooth spring settle returning 0 -> 1 with damped harmonic overshoot. */
export function springOut(x: number, cycles = 1.8, decay = 6.2): number {
  const t = cl01(x);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-decay * t) * Math.cos(t * Math.PI * 2 * cycles);
}

/** Organic multi-frequency handheld micro-float (non-robotic). */
export function handheldDrift(rt: number, amp = 1.0): {pitch: number; yaw: number; roll: number} {
  const pitch =
    (Math.sin(rt * 1.9) * 0.0014 + Math.sin(rt * 4.3 + 1.1) * 0.0007) * amp;
  const yaw =
    (Math.cos(rt * 1.5 + 0.6) * 0.0016 + Math.sin(rt * 3.7 + 2.3) * 0.0008) * amp;
  const roll =
    (Math.sin(rt * 1.2 + 0.4) * 0.0020 + Math.cos(rt * 2.9 + 1.8) * 0.0009) * amp;
  return {pitch, yaw, roll};
}

export type ImpactHit = {t: number; amp: number; roll?: number};

/** Crisp exponentially-damped camera shake & slight lens tilt kick on beats/impacts. */
export function impactShake(
  rt: number,
  hits: ImpactHit[],
): {pitch: number; yaw: number; roll: number; kickIntensity: number} {
  let pitch = 0;
  let yaw = 0;
  let roll = 0;
  let kickIntensity = 0;

  for (const h of hits) {
    const dt = rt - h.t;
    if (dt >= 0 && dt < 0.42) {
      const dec = Math.exp(-dt * 11.5);
      pitch += Math.sin(dt * 54) * h.amp * dec;
      yaw += Math.cos(dt * 43 + 0.7) * h.amp * 0.72 * dec;
      roll += Math.sin(dt * 37) * (h.roll ?? h.amp * 1.1) * dec;
      kickIntensity = Math.max(kickIntensity, dec * Math.min(1, h.amp / 0.035));
    }
  }
  return {pitch, yaw, roll, kickIntensity};
}

/** Volume-preserving character squash-and-stretch impulse [sx, sy, sz] at impact `tHit`. */
export function squashCurve(
  rt: number,
  tHit: number,
  strength = 0.16,
  dur = 0.34,
): [number, number, number] {
  const dt = rt - tHit;
  if (dt < 0 || dt > dur) return [1, 1, 1];
  const u = dt / dur;
  const wave = Math.sin(u * Math.PI * 2.5) * Math.exp(-u * 4.5);
  const sy = 1 - wave * strength;
  const sx = 1 / Math.sqrt(Math.max(0.65, sy));
  return [sx, sy, sx];
}

/** Natural double-or-single blink scheduler (~2.9s cycle). */
export function autoBlink(rt: number, phase = 0): 'blink' | 'halfblink' | null {
  const cyc = (rt + phase) % 3.1;
  if (cyc > 2.86 && cyc < 2.91) return 'halfblink';
  if (cyc >= 2.91 && cyc < 2.98) return 'blink';
  if (cyc >= 2.98 && cyc < 3.02) return 'halfblink';
  return null;
}
