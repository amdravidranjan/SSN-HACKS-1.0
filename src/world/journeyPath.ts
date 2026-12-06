import { Vector3 } from 'three'
import { KEYFRAMES } from '@/config/journey'
import { catmullRom, clamp, hermite, lerp, smoothstep } from '@/lib/math'

export interface Pose {
  pos: Vector3
  target: Vector3
  fov: number
}

const UP = new Vector3(0, 1, 0)
const _fwd = new Vector3()
const _right = new Vector3()
const _p0 = new Vector3()
const _p3 = new Vector3()

function point(list: Vector3[], i: number, out: Vector3) {
  if (i < 0) return out.copy(list[0]).multiplyScalar(2).sub(list[1])
  if (i >= list.length) return out.copy(list[list.length - 1]).multiplyScalar(2).sub(list[list.length - 2])
  return out.copy(list[i])
}

const POS = KEYFRAMES.map((k) => k.pos)
const TGT = KEYFRAMES.map((k) => k.target)

/** Evaluates the designed camera path for a scroll progress value (0..1). */
export function journeyPose(pRaw: number, aspect: number, out: Pose): Pose {
  const p = clamp(pRaw)
  let i = 0
  while (i < KEYFRAMES.length - 2 && p > KEYFRAMES[i + 1].p) i++
  const a = KEYFRAMES[i]
  const b = KEYFRAMES[i + 1]
  const local = clamp((p - a.p) / Math.max(1e-5, b.p - a.p))
  const u = hermite(local, a.hold ? 0 : 1, b.hold ? 0 : 1)

  catmullRom(point(POS, i - 1, _p0), POS[i], POS[i + 1], point(POS, i + 2, _p3), u, out.pos)
  catmullRom(point(TGT, i - 1, _p0), TGT[i], TGT[i + 1], point(TGT, i + 2, _p3), u, out.target)
  const su = smoothstep(0, 1, local)
  out.fov = lerp(a.fov, b.fov, su)

  // Frame the subject off-centre so content cards can sit beside it.
  const shift = lerp(a.shift ?? 0, b.shift ?? 0, su)
  if (shift > 0) {
    const wide = clamp((aspect - 0.95) / 0.7)
    _fwd.subVectors(out.target, out.pos).normalize()
    _right.crossVectors(_fwd, UP).normalize()
    out.target.addScaledVector(_right, -shift * wide)
    out.target.y -= shift * 0.55 * (1 - wide)
  }
  if (aspect < 1) out.fov += (1 - aspect) * 26
  return out
}

export const makePose = (): Pose => ({ pos: new Vector3(), target: new Vector3(), fov: 50 })
