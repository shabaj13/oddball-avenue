import type {Stage} from '../../engine/core/staging';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };

/** Car Z position along Oddball Avenue (m) as function of real time t (s) */
export function carZAt(t: number): number {
  if (t <= 5.40) {
    // Cruises smoothly from -11.6m to +8.95m (stops abruptly at 5.40s!)
    const u = cl(t / 5.40);
    return -11.6 + 20.55 * u;
  }
  // Tiny forward recoil settle over 0.08s
  const dt = t - 5.40;
  return 8.95 + 0.14 * (1 - Math.exp(-dt * 26));
}

/** Car pitch angle (radians, + = nose dips down on 10x brake slam) */
export function carPitchAt(t: number): number {
  if (t < 5.40) return 0.004 * Math.sin(t * 24);
  const dt = t - 5.40;
  if (dt > 1.2) return 0;
  return 0.14 * Math.exp(-dt * 4.5) * Math.sin(dt * 18 + 0.4);
}

/** Mint car cruising behind Bobby and swerving sharply on the dead-stop */
export function mintCarAt(t: number): {x: number; z: number; ry: number} {
  if (t < 5.45) {
    return {x: -1.65, z: carZAt(t) - 7.8, ry: 0};
  }
  const u = sm((t - 5.45) / 1.35);
  return {
    x: -1.65 + 2.45 * u,
    z: 1.2 + 5.8 * u,
    ry: -0.34 * Math.sin(u * Math.PI),
  };
}

/** Jack Miller's position along the crosswalk (walks left->right into lane edge, stops at x=-0.78, z=12.25) */
export function jackPosAt(t: number): [number, number, number] {
  if (t < 3.55) return [-3.2, 0.0, 12.25];
  if (t < 5.20) {
    const u = sm((t - 3.55) / 1.65);
    return [-3.2 + 2.42 * u, 0.0, 12.25];
  }
  return [-0.78, 0.0, 12.25];
}

// Keep engine's stage(f) contract clean with empty legacy card people (Stickman3D mounts in SetAfter)
export function stage(_f: number): Stage {
  return {
    people: [],
    carts: [],
    cars: [],
    meters: [],
    extra: [],
  };
}
