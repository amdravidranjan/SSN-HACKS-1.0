import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three'
import type { Terrain } from '../terrain/terrain'
import { M } from '../materials'
import { beamMatrix, mergeTransformed } from '../parts'

/** Flat ribbon that follows terrain height (paths, energy channels). */
export function ribbonGeometry(terrain: Terrain, pts: [number, number][], width: number, lift = 0.08, samples = 48) {
  const curve = new CatmullRomCurve3(pts.map(([x, z]) => new Vector3(x, 0, z)))
  const len = curve.getLength()
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const tan = new Vector3()
  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const p = curve.getPointAt(u)
    curve.getTangentAt(u, tan)
    const sx = -tan.z
    const sz = tan.x
    const n = Math.hypot(sx, sz) || 1
    const lx = p.x + (sx / n) * width * 0.5
    const lz = p.z + (sz / n) * width * 0.5
    const rx = p.x - (sx / n) * width * 0.5
    const rz = p.z - (sz / n) * width * 0.5
    pos.push(lx, terrain.heightAt(lx, lz) + lift, lz, rx, terrain.heightAt(rx, rz) + lift, rz)
    uv.push(0, u * len, 1, u * len)
  }
  for (let i = 0; i < samples; i++) {
    const a = i * 2
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return { geometry: g, length: len }
}

/** Lattice communication tower (single merged mesh). */
export function latticeGeometry(height: number, base = 1.5, top = 0.35) {
  const unit = new CylinderGeometry(0.07, 0.07, 1, 4)
  const mats: Matrix4[] = []
  const corners = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ]
  const at = (c: number[], y: number) => {
    const w = base + (top - base) * (y / height)
    return new Vector3(c[0] * w, y, c[1] * w)
  }
  for (const c of corners) mats.push(beamMatrix(at(c, 0), at(c, height)))
  const levels = Math.round(height / 2.6)
  for (let l = 0; l < levels; l++) {
    const y0 = (l / levels) * height
    const y1 = ((l + 1) / levels) * height
    for (let k = 0; k < 4; k++) {
      const a = corners[k]
      const b = corners[(k + 1) % 4]
      mats.push(beamMatrix(at(a, y0), at(b, y1)))
      mats.push(beamMatrix(at(b, y0), at(a, y1)))
      mats.push(beamMatrix(at(a, y1), at(b, y1)))
    }
  }
  return mergeTransformed(unit, mats)
}

/** Gently sagging plank bridge with rope handrails. */
export function RopeBridge({
  a,
  b,
  sag = 1.6,
  width = 1.6,
  plank = M.wood,
  rope = M.rope,
}: {
  a: Vector3
  b: Vector3
  sag?: number
  width?: number
  plank?: Material
  rope?: Material
}) {
  const ref = useRef<InstancedMesh>(null)
  const { mats, ropes, posts } = useMemo(() => {
    const dist = a.distanceTo(b)
    const count = Math.max(4, Math.round(dist / 0.62))
    const deck = (u: number) => new Vector3().lerpVectors(a, b, u).add(new Vector3(0, -Math.sin(Math.PI * u) * sag, 0))
    const dir = new Vector3().subVectors(b, a).setY(0).normalize()
    const side = new Vector3(-dir.z, 0, dir.x)
    const mats: Matrix4[] = []
    for (let i = 0; i <= count; i++) {
      const u = i / count
      const p = deck(u)
      const p2 = deck(Math.min(1, u + 0.01))
      const t = new Vector3().subVectors(p2, p).normalize()
      const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), t.lengthSq() ? t : dir)
      mats.push(new Matrix4().compose(p, q, new Vector3(1, 1, 1)))
    }
    const ropes = [-1, 1].map((s) => {
      const pts: Vector3[] = []
      for (let i = 0; i <= 16; i++) {
        const u = i / 16
        pts.push(deck(u).add(new Vector3(0, 1.0 - Math.sin(Math.PI * u) * 0.25, 0)).addScaledVector(side, (s * width) / 2))
      }
      return new TubeGeometry(new CatmullRomCurve3(pts), 32, 0.05, 4)
    })
    const posts = [a, b].flatMap((p) => [-1, 1].map((s) => p.clone().addScaledVector(side, (s * width) / 2)))
    return { mats, ropes, posts }
  }, [a, b, sag, width])
  const plankGeo = useMemo(() => new BoxGeometry(width, 0.1, 0.42), [width])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    mats.forEach((mat, i) => m.setMatrixAt(i, mat))
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [mats])
  return (
    <group>
      <instancedMesh ref={ref} args={[plankGeo, plank, mats.length]} castShadow />
      {ropes.map((g, i) => (
        <mesh key={i} geometry={g} material={rope} />
      ))}
      {posts.map((p, i) => (
        <mesh key={i} position={[p.x, p.y + 0.6, p.z]} material={plank}>
          <cylinderGeometry args={[0.09, 0.11, 1.4, 6]} />
        </mesh>
      ))}
    </group>
  )
}
