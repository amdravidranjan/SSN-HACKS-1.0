import { Vector3 } from 'three'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt))
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * Smooth lower limit: values above `floor + band` pass through unchanged, values below are eased
 * towards (but never past) `floor`. Continuous in value and slope, so a camera never "hits" it.
 */
export const softFloor = (v: number, floor: number, band: number) =>
  v >= floor + band ? v : floor + band * Math.exp((v - floor - band) / band)

/** Cubic Hermite easing where v0/v1 are normalised end velocities (0 = hold, 1 = pass through). */
export const hermite = (u: number, v0: number, v1: number) =>
  (v0 + v1 - 2) * u * u * u + (3 - 2 * v0 - v1) * u * u + v0 * u

const _a1 = new Vector3()
const _a2 = new Vector3()
const _a3 = new Vector3()
const _b1 = new Vector3()
const _b2 = new Vector3()

/** Centripetal Catmull–Rom interpolation between p1 and p2. */
export function catmullRom(p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, u: number, out: Vector3) {
  const tj = (ti: number, a: Vector3, b: Vector3) => ti + Math.max(Math.sqrt(a.distanceTo(b)), 1e-3)
  const t0 = 0
  const t1 = tj(t0, p0, p1)
  const t2 = tj(t1, p1, p2)
  const t3 = tj(t2, p2, p3)
  const t = lerp(t1, t2, u)
  _a1.copy(p0).multiplyScalar((t1 - t) / (t1 - t0)).addScaledVector(p1, (t - t0) / (t1 - t0))
  _a2.copy(p1).multiplyScalar((t2 - t) / (t2 - t1)).addScaledVector(p2, (t - t1) / (t2 - t1))
  _a3.copy(p2).multiplyScalar((t3 - t) / (t3 - t2)).addScaledVector(p3, (t - t2) / (t3 - t2))
  _b1.copy(_a1).multiplyScalar((t2 - t) / (t2 - t0)).addScaledVector(_a2, (t - t0) / (t2 - t0))
  _b2.copy(_a2).multiplyScalar((t3 - t) / (t3 - t1)).addScaledVector(_a3, (t - t1) / (t3 - t1))
  return out.copy(_b1).multiplyScalar((t2 - t) / (t2 - t1)).addScaledVector(_b2, (t - t1) / (t2 - t1))
}
