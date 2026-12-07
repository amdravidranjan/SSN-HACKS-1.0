import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { catmullRom, clamp, damp, easeInOutCubic, hermite, lerp, smoothstep, softFloor, wrapAngle } from './math'
import { mulberry32, rpick, rrange } from './random'

describe('clamp / lerp / smoothstep', () => {
  it('clamps to 0..1 by default', () => {
    expect(clamp(-1)).toBe(0)
    expect(clamp(2)).toBe(1)
    expect(clamp(0.4)).toBe(0.4)
    expect(clamp(5, 0, 3)).toBe(3)
  })

  it('lerps between endpoints', () => {
    expect(lerp(10, 20, 0)).toBe(10)
    expect(lerp(10, 20, 1)).toBe(20)
    expect(lerp(10, 20, 0.25)).toBe(12.5)
  })

  it('smoothstep is flat outside the range and 0.5 in the middle', () => {
    expect(smoothstep(0, 1, -3)).toBe(0)
    expect(smoothstep(0, 1, 3)).toBe(1)
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5)
  })
})

describe('damp', () => {
  it('moves towards the goal without overshooting', () => {
    const v = damp(0, 10, 5, 1 / 60)
    expect(v).toBeGreaterThan(0)
    expect(v).toBeLessThan(10)
  })

  // The camera relies on this: two half-steps must equal one full step,
  // otherwise motion depends on frame rate and looks jittery.
  it('is frame-rate independent', () => {
    const one = damp(0, 10, 5, 1 / 30)
    const two = damp(damp(0, 10, 5, 1 / 60), 10, 5, 1 / 60)
    expect(two).toBeCloseTo(one, 10)
  })
})

describe('easing', () => {
  it('easeInOutCubic hits its endpoints and midpoint', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5)
  })

  it('hermite starts at 0 and ends at 1 for any end velocities', () => {
    for (const [v0, v1] of [[0, 0], [1, 1], [0, 1], [1, 0]]) {
      expect(hermite(0, v0, v1)).toBeCloseTo(0)
      expect(hermite(1, v0, v1)).toBeCloseTo(1)
    }
  })

  it('hermite with v=1 at both ends is linear', () => {
    expect(hermite(0.3, 1, 1)).toBeCloseTo(0.3)
  })
})

describe('wrapAngle', () => {
  it('wraps into -PI..PI', () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI)
    expect(wrapAngle(-Math.PI / 2)).toBeCloseTo(-Math.PI / 2)
    expect(Math.abs(wrapAngle(4 * Math.PI))).toBeCloseTo(0)
  })
})

describe('softFloor', () => {
  it('passes values above the band through unchanged', () => {
    expect(softFloor(5, -42, 10)).toBe(5)
    expect(softFloor(-32, -42, 10)).toBe(-32)
  })

  it('never goes below the floor', () => {
    // (Far below the floor the result rounds to exactly -42 in floating point, hence >=.)
    for (const v of [-35, -42, -60, -500]) expect(softFloor(v, -42, 10)).toBeGreaterThanOrEqual(-42)
  })

  it('is continuous and monotonic, so the camera never hits a wall', () => {
    let prev = softFloor(-200, -42, 10)
    for (let v = -199.9; v < 0; v += 0.1) {
      const f = softFloor(v, -42, 10)
      expect(f).toBeGreaterThanOrEqual(prev)
      expect(f - prev).toBeLessThan(0.1 + 1e-9)
      prev = f
    }
  })
})

describe('catmullRom', () => {
  const p0 = new Vector3(-10, 0, 0)
  const p1 = new Vector3(0, 0, 0)
  const p2 = new Vector3(10, 5, 0)
  const p3 = new Vector3(20, 5, 0)

  it('passes through p1 at u=0 and p2 at u=1', () => {
    expect(catmullRom(p0, p1, p2, p3, 0, new Vector3()).distanceTo(p1)).toBeCloseTo(0)
    expect(catmullRom(p0, p1, p2, p3, 1, new Vector3()).distanceTo(p2)).toBeCloseTo(0)
  })

  it('does not produce NaN when control points coincide', () => {
    const out = catmullRom(p1, p1, p2, p2, 0.5, new Vector3())
    expect(Number.isFinite(out.x) && Number.isFinite(out.y) && Number.isFinite(out.z)).toBe(true)
  })
})

describe('seeded random', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 5; i++) expect(a()).toBe(b())
  })

  it('stays in [0, 1)', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 1000; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('rrange and rpick respect their bounds', () => {
    const r = mulberry32(1)
    for (let i = 0; i < 200; i++) {
      const v = rrange(r, 5, 9)
      expect(v).toBeGreaterThanOrEqual(5)
      expect(v).toBeLessThan(9)
      expect(['a', 'b', 'c']).toContain(rpick(r, ['a', 'b', 'c']))
    }
  })
})
