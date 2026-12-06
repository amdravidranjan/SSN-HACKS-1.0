import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  Quaternion,
  Vector3,
} from 'three'
import { ISLANDS, ISLAND_MAP, localToWorld } from '@/config/world'
import { useWorld } from '@/state/world'
import { mulberry32, rrange } from '@/lib/random'
import { damp, smoothstep, wrapAngle } from '@/lib/math'
import { runtime } from '@/world/runtime'
import { createTerrain } from '../terrain/terrain'
import { M } from '../materials'
import { useGlow } from '../hooks'
import { BlinkLight } from '../parts'
import { getShipGeometry } from './shipGeometry'

// ---------------------------------------------------------------- Flying vessels

function ringPath(radius: number, y: number, amp: number, k: number, phase = 0) {
  const pts: Vector3[] = []
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    pts.push(new Vector3(Math.sin(a) * radius, y + Math.sin(a * k + phase) * amp, Math.cos(a) * radius))
  }
  return new CatmullRomCurve3(pts, true, 'centripetal')
}

function through(ids: (keyof typeof ISLAND_MAP)[], lift: number) {
  const pts = ids.map((id) => {
    const c = ISLAND_MAP[id]
    return new Vector3(c.position[0] * 1.08, c.position[1] + lift + c.radius * 0.4, c.position[2] * 1.08)
  })
  return new CatmullRomCurve3(pts, true, 'centripetal')
}

export function Vessels({ density = 1 }: { density?: number }) {
  const geo = getShipGeometry()
  const glow = useMemo(() => new MeshBasicMaterial({ color: new Color('#ffb869').multiplyScalar(4), toneMapped: false }), [])
  const lanes = useMemo(() => {
    const list = [
      { curve: ringPath(222, 40, 16, 3), speed: 0.0105, count: 3, scale: 1.1 },
      { curve: ringPath(84, 92, 9, 2, 1), speed: 0.017, count: 2, scale: 0.9 },
      { curve: through(['discovery', 'summit', 'frontier', 'arrival'], 26), speed: 0.012, count: 1, scale: 1 },
      { curve: through(['commerce', 'arena', 'community', 'summit'], 30), speed: 0.011, count: 1, scale: 1 },
      { curve: ringPath(300, 70, 22, 2, 2), speed: 0.006, count: 2, scale: 1.4 },
    ]
    return list.map((l) => ({ ...l, count: Math.max(1, Math.round(l.count * density)) }))
  }, [density])
  const ships = useMemo(() => lanes.flatMap((l, li) => Array.from({ length: l.count }, (_, k) => ({ li, offset: k / l.count, roll: 0 }))), [lanes])
  const hull = useRef<InstancedMesh>(null)
  const canopy = useRef<InstancedMesh>(null)
  const glows = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])
  const a = useMemo(() => new Vector3(), [])
  const b = useMemo(() => new Vector3(), [])

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    ships.forEach((s, i) => {
      const lane = lanes[s.li]
      const u = (t * lane.speed + s.offset + s.li * 0.21) % 1
      lane.curve.getPointAt(u, dummy.position)
      lane.curve.getTangentAt(u, a)
      lane.curve.getTangentAt((u + 0.01) % 1, b)
      const turn = wrapAngle(Math.atan2(b.x, b.z) - Math.atan2(a.x, a.z))
      s.roll = damp(s.roll, Math.max(-0.6, Math.min(0.6, turn * 7)), 2, dt)
      dummy.lookAt(dummy.position.x + a.x, dummy.position.y + a.y, dummy.position.z + a.z)
      dummy.rotateZ(-s.roll)
      dummy.scale.setScalar(lane.scale)
      dummy.updateMatrix()
      hull.current?.setMatrixAt(i, dummy.matrix)
      canopy.current?.setMatrixAt(i, dummy.matrix)
      glows.current?.setMatrixAt(i, dummy.matrix)
    })
    for (const m of [hull.current, canopy.current, glows.current]) if (m) m.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={hull} args={[geo.hull, M.hull, ships.length]} frustumCulled={false} castShadow />
      <instancedMesh ref={canopy} args={[geo.canopy, M.glassDark, ships.length]} frustumCulled={false} />
      <instancedMesh ref={glows} args={[geo.glow, glow, ships.length]} frustumCulled={false} />
    </group>
  )
}

/** The vessel that approaches the Gateway dock as the camera descends (Scene 03). */
export function ArrivalVessel() {
  const geo = getShipGeometry()
  const group = useRef<Group>(null)
  const engine = useGlow('#ffb869', 2, 6, { flicker: 0.1, speed: 9 })
  const path = useMemo(
    () =>
      new CatmullRomCurve3(
        [
          localToWorld('arrival', [190, 80, 160]),
          localToWorld('arrival', [95, 40, 92]),
          localToWorld('arrival', [42, 16, 46]),
          localToWorld('arrival', [18, 8.5, 22]),
          localToWorld('arrival', [11, 5.8, 15]),
        ],
        false,
        'centripetal',
      ),
    [],
  )
  const u = useRef(0)
  const tan = useMemo(() => new Vector3(), [])
  const look = useMemo(() => new Vector3(), [])
  const q = useMemo(() => new Quaternion(), [])
  const m = useMemo(() => new Matrix4(), [])

  useFrame(({ clock }, dt) => {
    const g = group.current
    if (!g) return
    const s = useWorld.getState()
    let target = 0
    if (s.mode === 'explore') target = 1
    else if (s.started) target = smoothstep(0.1, 0.262, runtime.progress)
    u.current = damp(u.current, target, 2.4, dt)
    const k = Math.min(0.9999, u.current)
    path.getPointAt(k, g.position)
    g.position.y += Math.sin(clock.elapsedTime * 1.2) * 0.12
    path.getTangentAt(Math.min(0.97, k), tan)
    // Level out as it settles over the pad.
    tan.y *= 1 - smoothstep(0.85, 1, k)
    look.copy(g.position).add(tan)
    m.lookAt(look, g.position, new Vector3(0, 1, 0))
    q.setFromRotationMatrix(m)
    g.quaternion.slerp(q, 1 - Math.exp(-dt * 4))
    g.visible = s.started
  })

  return (
    <group ref={group} scale={2.3}>
      <mesh geometry={geo.hull} material={M.hull} castShadow />
      <mesh geometry={geo.canopy} material={M.glassDark} />
      <mesh geometry={geo.glow} material={engine} />
    </group>
  )
}

// ---------------------------------------------------------------- Islets and platforms

export function Islets({ density = 1 }: { density?: number }) {
  const variants = useMemo(
    () => [11, 23, 37].map((seed) => createTerrain({ seed, radius: 1, depth: 2.3, hill: 0.05, detail: 0.42, edgeNoise: 0.2, stalactites: 1 })),
    [],
  )
  const items = useMemo(() => {
    const rnd = mulberry32(99)
    const out: { pos: Vector3; s: number; rot: number; v: number; phase: number }[] = []
    const target = Math.round(34 * density)
    let guard = 0
    while (out.length < target && guard++ < 3000) {
      const near = rnd() < 0.45
      const r = near ? rrange(rnd, 70, 150) : rrange(rnd, 230, 560)
      const a = rnd() * Math.PI * 2
      const pos = new Vector3(Math.sin(a) * r, rrange(rnd, -38, 58), Math.cos(a) * r)
      let ok = true
      for (const isl of ISLANDS) {
        const d = Math.hypot(pos.x - isl.position[0], pos.z - isl.position[2])
        if (d < isl.radius + 26) ok = false
      }
      if (!ok) continue
      if (Math.abs(pos.x) < 30 && pos.z > 300) continue
      out.push({ pos, s: rrange(rnd, 2.4, near ? 6 : 12), rot: rnd() * Math.PI * 2, v: out.length % 3, phase: rnd() * 6 })
    }
    return out
  }, [density])
  const refs = useRef<(InstancedMesh | null)[]>([])
  const dummy = useMemo(() => new Object3D(), [])
  const groups = useMemo(() => [0, 1, 2].map((v) => items.filter((i) => i.v === v)), [items])

  const write = (t: number) => {
    groups.forEach((list, v) => {
      const top = refs.current[v * 2]
      const body = refs.current[v * 2 + 1]
      list.forEach((it, i) => {
        dummy.position.copy(it.pos)
        dummy.position.y += Math.sin(t * 0.32 + it.phase) * 0.9
        dummy.rotation.set(0, it.rot + Math.sin(t * 0.05 + it.phase) * 0.05, 0)
        dummy.scale.setScalar(it.s)
        dummy.updateMatrix()
        top?.setMatrixAt(i, dummy.matrix)
        body?.setMatrixAt(i, dummy.matrix)
      })
      if (top) top.instanceMatrix.needsUpdate = true
      if (body) body.instanceMatrix.needsUpdate = true
    })
  }
  useLayoutEffect(() => write(0))
  useFrame(({ clock }) => {
    if (!useWorld.getState().reducedMotion) write(clock.elapsedTime)
  })

  return (
    <group>
      {groups.map((list, v) =>
        list.length ? (
          <group key={v}>
            <instancedMesh ref={(el) => void (refs.current[v * 2] = el)} args={[variants[v].top, M.terrainTop, list.length]} frustumCulled={false} receiveShadow />
            <instancedMesh ref={(el) => void (refs.current[v * 2 + 1] = el)} args={[variants[v].body, M.terrainBody, list.length]} frustumCulled={false} castShadow />
          </group>
        ) : null,
      )}
    </group>
  )
}

function Platform({ position, phase }: { position: Vector3; phase: number }) {
  const ring = useGlow('#74e4d2', 1.4, 1.4, { flicker: 0.3, speed: 1.4, phase })
  const g = useRef<Group>(null)
  const rock = useMemo(() => new ConeGeometry(2.6, 7, 6, 2).rotateX(Math.PI), [])
  useFrame(({ clock }) => {
    if (g.current) g.current.position.y = position.y + Math.sin(clock.elapsedTime * 0.4 + phase) * 0.6
  })
  return (
    <group ref={g} position={position}>
      <mesh material={M.metalDark} castShadow receiveShadow>
        <cylinderGeometry args={[3.4, 3.1, 0.8, 6]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ring}>
        <ringGeometry args={[2.6, 2.75, 6]} />
      </mesh>
      <mesh geometry={rock} position={[0, -4, 0]} material={M.basaltRough} />
      <mesh position={[2.2, 2.0, 0]} material={M.metal}>
        <cylinderGeometry args={[0.06, 0.1, 3.4, 6]} />
      </mesh>
      <BlinkLight position={[2.2, 3.8, 0]} color="#ffb45e" phase={phase} />
    </group>
  )
}

export function Platforms() {
  const list = useMemo(
    () =>
      [30, 90, 150, 210, 270, 330].map((deg, i) => {
        const a = (deg * Math.PI) / 180
        const r = 205 + (i % 2) * 22
        return { pos: new Vector3(Math.sin(a) * r, 18 + (i % 3) * 12, Math.cos(a) * r), phase: i * 1.3 }
      }),
    [],
  )
  return (
    <>
      {list.map((p, i) => (
        <Platform key={i} position={p.pos} phase={p.phase} />
      ))}
    </>
  )
}
