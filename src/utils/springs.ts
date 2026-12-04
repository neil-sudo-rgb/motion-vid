/**
 * Pure closed-form analytical spring step responses & Hyperframes easing curves.
 * Zero state carried between frames — every value is a pure function of time `t`.
 */

export type SpringParams = {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass?: number;
};

/**
 * Analytical closed-form unit step response for a damped harmonic oscillator (0 -> 1).
 */
export const springStep = (
  dt: number,
  params: SpringParams
): number => {
  if (dt <= 0) return 0;
  const m = params.mass ?? 1;
  const k = params.stiffness;
  const c = params.damping;
  const w0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  if (Math.abs(zeta - 1) < 1e-4) {
    // Critically damped — zero overshoot
    return 1 - (1 + w0 * dt) * Math.exp(-w0 * dt);
  }

  if (zeta < 1) {
    // Underdamped — subtle controlled overshoot
    const sqrtTerm = Math.sqrt(1 - zeta * zeta);
    const wd = w0 * sqrtTerm;
    return (
      1 -
      Math.exp(-zeta * w0 * dt) *
        (Math.cos(wd * dt) + (zeta / sqrtTerm) * Math.sin(wd * dt))
    );
  }

  // Overdamped — smooth non-overshooting settle
  const sqrtTerm = Math.sqrt(zeta * zeta - 1);
  const r1 = -w0 * (zeta - sqrtTerm);
  const r2 = -w0 * (zeta + sqrtTerm);
  return 1 - (r2 * Math.exp(r1 * dt) - r1 * Math.exp(r2 * dt)) / (r2 - r1);
};

export type SpringTargetChange = {
  readonly at: number;
  readonly to: number;
  readonly params: SpringParams;
};

/**
 * Pure multi-target spring chain: sum of one closed-form spring per target change.
 */
export const springChain = (
  t: number,
  initial: number,
  changes: readonly SpringTargetChange[]
): number => {
  let value = initial;
  let prevTarget = initial;
  for (const ch of changes) {
    const delta = ch.to - prevTarget;
    value += delta * springStep(t - ch.at, ch.params);
    prevTarget = ch.to;
  }
  return value;
};

/**
 * Critically damped press feedback pulse (0 -> peak ~1 -> 0).
 */
export const critPressPulse = (
  t: number,
  clickAt: number,
  holdSec = 0.11
): number => {
  // Fast critically damped press down (zeta = 1: c = 2 * sqrt(k))
  const down = springStep(t - clickAt, { stiffness: 1200, damping: 69.28 });
  const up = springStep(t - (clickAt + holdSec), {
    stiffness: 680,
    damping: 52.15,
  });
  return Math.max(0, down - up);
};

/**
 * Interpolate between two equal-length 2D polygon point lists for smooth SVG morphing.
 */
export const morphPolygonPoints = (
  progress: number,
  fromPts: readonly (readonly [number, number])[],
  toPts: readonly (readonly [number, number])[]
): string => {
  const p = Math.max(0, Math.min(1, progress));
  return fromPts
    .map(([x1, y1], i) => {
      const [x2, y2] = toPts[i];
      const x = x1 + (x2 - x1) * p;
      const y = y1 + (y2 - y1) * p;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
};

// Exact Hyperframes cut-the-curve mirrored easing primitives
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const power3In = (p: number): number => {
  const c = clamp01(p);
  return c * c * c;
};
export const power4In = (p: number): number => {
  const c = clamp01(p);
  return c * c * c * c;
};
export const power4Out = (p: number): number => {
  const c = 1 - clamp01(p);
  return 1 - c * c * c * c;
};
export const expoOut = (p: number): number => {
  const c = clamp01(p);
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
};
