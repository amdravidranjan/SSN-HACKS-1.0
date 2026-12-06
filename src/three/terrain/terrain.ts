import { BufferGeometry, Color, ConeGeometry, Float32BufferAttribute } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { makeNoise } from '@/lib/noise'
import { mulberry32, rrange } from '@/lib/random'
import { clamp, smoothstep } from '@/lib/math'

export interface FlatZone {
  x: number
  z: number
  r: number
  h: number
  fall?: number
}

export type TerrainStyle = 'lush' | 'rugged' | 'stone'

export interface TerrainSpec {
  seed: number
  radius: number
  depth: number
  hill?: number
  edgeNoise?: number
  flat?: FlatZone[]
  style?: TerrainStyle
  detail?: number
  stalactites?: number
}

export interface Terrain {
  spec: TerrainSpec
  heightAt: (x: number, z: number) => number
  radiusAt: (theta: number) => number
  fracAt: (x: number, z: number) => number
  top: BufferGeometry
  body: BufferGeometry
}

const PALETTES: Record<TerrainStyle, { grass: string[]; dirt: string; rock: string[]; deep: string; lip: string }> = {
  lush: {
    grass: ['#6c9645', '#5a873a', '#83a752', '#4b7634', '#93ad5f', '#7a9d48'],
    dirt: '#8b7350',
    rock: ['#caa47a', '#b5845a', '#8f6a4b', '#a58c72', '#c2966b', '#76604f'],
    deep: '#3c322c',
    lip: '#4f6e31',
  },
  rugged: {
    grass: ['#5c6844', '#4c573a', '#6b7150', '#55583e', '#646a4b'],
    dirt: '#5a5148',
    rock: ['#6b635b', '#59524b', '#7b7064', '#4b4540', '#635549', '#3f3a36'],
    deep: '#221f1d',
    lip: '#454f33',
  },
  stone: {
    grass: ['#77a04d', '#649140', '#8cb05c', '#557d39', '#9bb768'],
    dirt: '#9a8463',
    rock: ['#d3b58f', '#c09770', '#a67c5a', '#bba68d', '#cfa77b', '#82705d'],
    deep: '#493d34',
    lip: '#58783a',
  },
}

const tmp = new Color()
const tmp2 = new Color()

export function createTerrain(spec: TerrainSpec): Terrain {
  const N = makeNoise(spec.seed)
  const rnd = mulberry32(spec.seed * 7 + 3)
  const R = spec.radius
  const hill = spec.hill ?? 2.2
  const edge = spec.edgeNoise ?? 0.12
  const style = spec.style ?? 'lush'
  const pal = PALETTES[style]
  const detail = spec.detail ?? 1
  const flats = spec.flat ?? []
  const grass = pal.grass.map((c) => new Color(c))
  const rock = pal.rock.map((c) => new Color(c))
  const dirt = new Color(pal.dirt)
  const deep = new Color(pal.deep)
  const lip = new Color(pal.lip)

  const radiusAt = (t: number) => {
    const c = Math.cos(t)
    const s = Math.sin(t)
    return R * (1 + edge * N.n2(c * 1.15 + 3.1, s * 1.15 - 1.7) + edge * 0.45 * N.n2(c * 3.2 + 9, s * 3.2 + 4))
  }
  const fracAt = (x: number, z: number) => Math.hypot(x, z) / radiusAt(Math.atan2(z, x))

  const heightAt = (x: number, z: number) => {
    const f = Math.min(1.15, fracAt(x, z))
    let h = N.fbm2(x * 0.042, z * 0.042, 4) * hill + hill * 0.55 * (1 - f * f)
    if (style === 'rugged') h += Math.pow(Math.abs(N.n2(x * 0.08 + 7, z * 0.08)), 1.6) * hill * 1.6
    h -= smoothstep(0.84, 1.0, f) * hill * 0.55
    for (const zone of flats) {
      const d = Math.hypot(x - zone.x, z - zone.z)
      const w = 1 - smoothstep(zone.r, zone.r + (zone.fall ?? 3), d)
      h += (zone.h - h) * w
    }
    return h
  }

  const S = Math.max(40, Math.round(96 * detail))
  const J = Math.max(8, Math.round(16 * detail))

  // ---------- Top cap ----------
  const tp: number[] = []
  const tc: number[] = []
  const ti: number[] = []
  const pushTopColor = (x: number, z: number, f: number, y: number) => {
    const n = N.n2(x * 0.07, z * 0.07) * 0.5 + 0.5
    const n2 = N.n2(x * 0.21 + 11, z * 0.21) * 0.5 + 0.5
    const a = grass[Math.floor(n * grass.length) % grass.length]
    const b = grass[Math.floor(n2 * grass.length) % grass.length]
    tmp.copy(a).lerp(b, 0.45)
    // Sun-dried patches on higher ground, dirt near the rim.
    tmp.lerp(tmp2.set('#b3a46a'), clamp((y - hill * 0.9) * 0.12) * 0.35)
    tmp.lerp(dirt, smoothstep(0.9, 1.0, f) * 0.55)
    tc.push(tmp.r, tmp.g, tmp.b)
  }
  tp.push(0, heightAt(0, 0), 0)
  pushTopColor(0, 0, 0, tp[1])
  for (let j = 1; j <= J; j++) {
    const f = Math.pow(j / J, 0.85)
    for (let i = 0; i < S; i++) {
      const t = (i / S) * Math.PI * 2
      const r = f * radiusAt(t)
      const x = Math.cos(t) * r
      const z = Math.sin(t) * r
      const y = heightAt(x, z)
      tp.push(x, y, z)
      pushTopColor(x, z, f, y)
    }
  }
  for (let i = 0; i < S; i++) ti.push(0, 1 + ((i + 1) % S), 1 + i)
  for (let j = 1; j < J; j++) {
    const a0 = 1 + (j - 1) * S
    const b0 = 1 + j * S
    for (let i = 0; i < S; i++) {
      const i1 = (i + 1) % S
      ti.push(a0 + i, a0 + i1, b0 + i, a0 + i1, b0 + i1, b0 + i)
    }
  }
  const top = new BufferGeometry()
  top.setAttribute('position', new Float32BufferAttribute(tp, 3))
  top.setAttribute('color', new Float32BufferAttribute(tc, 3))
  top.setIndex(ti)
  top.computeVertexNormals()

  // ---------- Rock body ----------
  const K = Math.max(10, Math.round(18 * detail))
  const bp: number[] = []
  const bc: number[] = []
  const bi: number[] = []
  const rimY: number[] = []
  for (let i = 0; i < S; i++) {
    const t = (i / S) * Math.PI * 2
    const r = radiusAt(t)
    rimY.push(heightAt(Math.cos(t) * r, Math.sin(t) * r))
  }
  const depth = spec.depth
  for (let k = 0; k <= K; k++) {
    const d = k / K
    for (let i = 0; i < S; i++) {
      const t = (i / S) * Math.PI * 2
      const c = Math.cos(t)
      const s = Math.sin(t)
      const rim = radiusAt(t)
      let r: number
      let y: number
      if (k === 0) {
        r = rim
        y = rimY[i]
      } else if (k === 1) {
        // Turf lip overhanging the cliff.
        r = rim * 1.018
        y = rimY[i] - 0.9 - Math.abs(N.n2(c * 6, s * 6)) * 0.8
      } else {
        const shape = Math.pow(1 - Math.pow(d, 1.35), 0.95)
        const ridges = 0.11 * N.n3(c * 4.5, s * 4.5, d * 5) + 0.05 * N.n3(c * 11, s * 11, d * 9)
        const lumps = 0.2 * N.n3(c * 1.5, s * 1.5, d * 2.4)
        r = rim * shape * (1 + ridges + lumps * d)
        r = Math.max(0.4, r)
        y = rimY[i] - (rimY[i] + depth) * Math.pow(d, 1.05) + N.n3(c * 2, s * 2, d * 3) * depth * 0.07 * Math.sin(Math.PI * d)
      }
      bp.push(c * r, y, s * r)
      // Strata bands with noisy boundaries; darker with depth.
      const band = y * 0.24 + N.n3(c * 2.2, s * 2.2, y * 0.06) * 1.3
      const idx = Math.abs(Math.floor(band)) % rock.length
      const idx2 = (idx + 1) % rock.length
      tmp.copy(rock[idx]).lerp(rock[idx2], (band - Math.floor(band)) * 0.35)
      tmp.lerp(deep, smoothstep(0.35, 1.0, d) * 0.75)
      if (k === 0) tmp.copy(lip).lerp(dirt, 0.2)
      else if (k === 1) tmp.copy(lip).lerp(dirt, 0.45)
      else if (k === 2) tmp.lerp(dirt, 0.5)
      // Hanging moss streaks.
      const moss = smoothstep(0.55, 0.9, N.n2(c * 9 + 2, s * 9)) * (1 - smoothstep(0.1, 0.45, d))
      tmp.lerp(lip, moss * 0.6)
      bc.push(tmp.r, tmp.g, tmp.b)
    }
  }
  const tipIndex = (K + 1) * S
  bp.push(N.n2(1, 2) * R * 0.08, -depth * 1.06, N.n2(3, 4) * R * 0.08)
  bc.push(deep.r, deep.g, deep.b)
  for (let k = 0; k < K; k++) {
    const a0 = k * S
    const b0 = (k + 1) * S
    for (let i = 0; i < S; i++) {
      const i1 = (i + 1) % S
      bi.push(a0 + i, a0 + i1, b0 + i, a0 + i1, b0 + i1, b0 + i)
    }
  }
  for (let i = 0; i < S; i++) bi.push(K * S + i, K * S + ((i + 1) % S), tipIndex)
  let body = new BufferGeometry()
  body.setAttribute('position', new Float32BufferAttribute(bp, 3))
  body.setAttribute('color', new Float32BufferAttribute(bc, 3))
  body.setIndex(bi)

  // Hanging rock spurs beneath the island.
  const spurs: BufferGeometry[] = [body]
  const count = spec.stalactites ?? 4
  for (let n = 0; n < count; n++) {
    const a = rnd() * Math.PI * 2
    const rr = R * rrange(rnd, 0.25, 0.55)
    const len = depth * rrange(rnd, 0.35, 0.7)
    const g = new ConeGeometry(R * rrange(rnd, 0.1, 0.18), len, 6, 3)
    g.rotateX(Math.PI)
    g.translate(Math.cos(a) * rr, -depth * rrange(rnd, 0.32, 0.5) - len * 0.5, Math.sin(a) * rr)
    const pos = g.getAttribute('position')
    const cols: number[] = []
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v)
      const y = pos.getY(v)
      const z = pos.getZ(v)
      const j = N.n3(x * 0.3, y * 0.3, z * 0.3) * R * 0.03
      pos.setXYZ(v, x + j, y, z + j)
      tmp.copy(rock[Math.abs(Math.floor(y * 0.24)) % rock.length]).lerp(deep, 0.55)
      cols.push(tmp.r, tmp.g, tmp.b)
    }
    g.setAttribute('color', new Float32BufferAttribute(cols, 3))
    g.deleteAttribute('uv')
    g.deleteAttribute('normal')
    spurs.push(g)
  }
  const merged = mergeGeometries(spurs)
  if (merged) body = merged
  body.computeVertexNormals()

  return { spec, heightAt, radiusAt, fracAt, top, body }
}

export interface ScatterOpts {
  count: number
  fMin?: number
  fMax?: number
  avoid?: { x: number; z: number; r: number }[]
  minDist?: number
  seed?: number
}

export interface ScatterItem {
  x: number
  y: number
  z: number
  s: number
  rot: number
  f: number
}

export function scatter(terrain: Terrain, opts: ScatterOpts): ScatterItem[] {
  const rnd = mulberry32(opts.seed ?? terrain.spec.seed * 13 + 5)
  const out: ScatterItem[] = []
  const fMin = opts.fMin ?? 0
  const fMax = opts.fMax ?? 0.9
  const minD = opts.minDist ?? 1.7
  const avoid = [...(opts.avoid ?? []), ...(terrain.spec.flat ?? []).map((z) => ({ x: z.x, z: z.z, r: z.r + 0.6 }))]
  let attempts = 0
  while (out.length < opts.count && attempts++ < opts.count * 30) {
    const t = rnd() * Math.PI * 2
    const f = Math.sqrt(fMin * fMin + rnd() * (fMax * fMax - fMin * fMin))
    const r = f * terrain.radiusAt(t)
    const x = Math.cos(t) * r
    const z = Math.sin(t) * r
    let ok = true
    for (const a of avoid) {
      if ((x - a.x) ** 2 + (z - a.z) ** 2 < a.r * a.r) {
        ok = false
        break
      }
    }
    if (!ok) continue
    for (const o of out) {
      if ((x - o.x) ** 2 + (z - o.z) ** 2 < minD * minD) {
        ok = false
        break
      }
    }
    if (!ok) continue
    out.push({ x, y: terrain.heightAt(x, z), z, s: rrange(rnd, 0.75, 1.45), rot: rnd() * Math.PI * 2, f })
  }
  return out
}
