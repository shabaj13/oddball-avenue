const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const popSpring = (u: number) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 + Math.exp(-u * 9) * Math.sin(u * 22) * 0.25 - (1 - u) * Math.exp(-u * 12);
};

/** Richie's purple coupe cruising to Odd Corner Diner (x = -3.4) */
export function richieCarZ(t: number): number {
  if (t <= 4.75) {
    const u = sm(t / 4.75);
    return -10.5 + 21.5 * u; // parks smoothly at z = 11.0
  }
  return 11.0;
}

/** Richie's dynamic shoe magnification (1x -> 5.5x -> 14.0x -> 34.0x -> 1x snap!) */
export function richieShoeScale(t: number): number {
  // Lie #1 ("benched a school bus"): pops at 9.1s -> 5.5x
  const g1 = t >= 9.05 ? popSpring((t - 9.05) / 0.45) * 4.5 : 0;
  // Lie #2 ("three satellites"): pops at 14.7s -> 14.0x
  const g2 = t >= 14.70 ? popSpring((t - 14.70) / 0.45) * 8.5 : 0;
  // Lie #3 ("sparkling water"): pops at 22.8s -> 34.0x spanning all 4 lanes!
  const g3 = t >= 22.80 ? popSpring((t - 22.80) / 0.50) * 20.0 : 0;
  const grown = 1.0 + g1 + g2 + g3;
  // Truth snap ("terrified of pigeons"): snaps cleanly at 42.1s back to 1.0!
  if (t >= 42.05) {
    const snapU = cl((t - 42.05) / 0.22);
    return grown * (1 - snapU) + 1.0 * snapU;
  }
  return grown;
}

/** Bobby's crimson sedan in center/right lane heading -Z toward Richie's giant shoe wall at z=12.4 */
export function bobbyCarZ(t: number): number {
  if (t < 19.5) return 32.0;
  if (t < 24.45) {
    const u = cl((t - 19.5) / 4.95);
    return 32.0 - 17.3 * u; // reaches bumper z = 14.7 - 2.1 = 12.6 right against giant loafer!
  }
  if (t < 42.1) {
    // Trying to push giant shoe during 27.3s..30.3s -> tiny shudder against colossal loafer!
    const ram = t >= 27.3 && t <= 30.3 ? -0.18 * Math.abs(Math.sin((t - 27.3) * 18)) : 0;
    return 14.7 + ram;
  }
  // Shoes snap away at 42.1s -> Bobby's idling car rolls cleanly past!
  const peelU = sm((t - 42.15) / 2.2);
  return 14.7 - 11.5 * peelU;
}

export function stage(_f: number): any {
  return {people: [], carts: [], cars: [], meters: [], extra: []};
}
