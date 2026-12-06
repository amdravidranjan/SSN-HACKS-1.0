import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BoxGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { BRIDGES, ISLAND_MAP, ROUTES, type IslandId } from '@/config/world'
import { useWorld } from '@/state/world'
import { damp } from '@/lib/math'
import { M } from '../materials'
import { beamMatrix } from '../parts'

const UP = new Vector3(0, 1, 0)

function rimPoint(id: IslandId, toward: Vector3, frac: number, y: number) {
  const cfg = ISLAND_MAP[id]
  const c = new Vector3(...cfg.position)
  const dir = toward.clone().sub(c).setY(0).normalize()
  return c.addScaledVector(dir, cfg.radius * frac).add(new Vector3(0, y, 0))
}

const isSelected = (ids: IslandId[]) => {
  const s = useWorld.getState()
  return ids.some((id) => s.travelTarget === id || s.hovered === id)
}

// ---------------------------------------------------------------- Energy routes

function energyMaterial(color: string, len: number, opacity: number) {
  const c = new Color(color)
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uLen: { value: len },
      uOpacity: { value: opacity },
      uColor: { value: new Vector3(c.r, c.g, c.b) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uBoost; uniform float uLen; uniform float uOpacity; uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float d = fract(vUv.x * uLen / 24.0 - uTime * (0.45 + uBoost * 0.6));
        float pulse = smoothstep(0.0, 0.03, d) * (1.0 - smoothstep(0.03, 0.28, d));
        float k = 0.3 + uBoost * 0.9 + pulse * (1.5 + uBoost * 3.5);
        gl_FragColor = vec4(uColor * k, (0.45 + pulse * 0.55) * uOpacity);
      }
    `,
  })
}

export function EnergyRoutes() {
  const routes = useMemo(
    () =>
      ROUTES.map((r) => {
        const A = new Vector3(...ISLAND_MAP[r.from].position)
        const B = new Vector3(...ISLAND_MAP[r.to].position)
        const start = rimPoint(r.from, B, 0.93, 2.4)
        const end = rimPoint(r.to, A, 0.93, 2.4)
        const p1 = start.clone().lerp(end, 0.33).add(new Vector3(0, r.arc, 0))
        const p2 = start.clone().lerp(end, 0.66).add(new Vector3(0, r.arc * 0.9, 0))
        const curve = new CatmullRomCurve3([start, p1, p2, end])
        const len = curve.getLength()
        const spoke = r.to === 'summit'
        const core = energyMaterial(spoke ? '#7ff0dc' : '#ffbe73', len, 1)
        const sheath = energyMaterial(spoke ? '#7ff0dc' : '#ffbe73', len, 0.16)
        return {
          ...r,
          curve,
          len,
          start,
          end,
          core,
          sheath,
          coreGeo: new TubeGeometry(curve, 160, spoke ? 0.2 : 0.14, 6),
          sheathGeo: new TubeGeometry(curve, 80, spoke ? 0.85 : 0.55, 8),
        }
      }),
    [],
  )
  const podRef = useRef<InstancedMesh>(null)
  const pods = useMemo(() => routes.flatMap((r, ri) => Array.from({ length: r.pods }, (_, k) => ({ ri, offset: k / r.pods }))), [routes])
  const podGeo = useMemo(() => new CapsuleGeometry(0.42, 1.6, 4, 10).rotateX(Math.PI / 2), [])
  const podMat = useMemo(() => new MeshBasicMaterial({ color: new Color('#fff1dc').multiplyScalar(2.4), toneMapped: false }), [])
  const dummy = useMemo(() => new Object3D(), [])
  const tmp = useMemo(() => new Vector3(), [])

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    for (const r of routes) {
      const boost = isSelected([r.from, r.to]) ? 1 : 0
      r.core.uniforms.uBoost.value = damp(r.core.uniforms.uBoost.value, boost, 4, dt)
      r.sheath.uniforms.uBoost.value = r.core.uniforms.uBoost.value
      r.core.uniforms.uTime.value = t
      r.sheath.uniforms.uTime.value = t
    }
    const m = podRef.current
    if (!m) return
    pods.forEach((p, i) => {
      const r = routes[p.ri]
      const speed = 12 / r.len
      const u = (t * speed + p.offset + p.ri * 0.13) % 1
      r.curve.getPointAt(u, dummy.position)
      r.curve.getPointAt(Math.min(0.999, u + 0.002), tmp)
      dummy.lookAt(tmp)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <group userData={{ noShadow: true }}>
      {routes.map((r, i) => (
        <group key={i}>
          <mesh geometry={r.coreGeo} material={r.core} renderOrder={9} raycast={() => null} />
          <mesh geometry={r.sheathGeo} material={r.sheath} renderOrder={9} raycast={() => null} />
          {[r.start, r.end].map((p, k) => (
            <group key={k} position={p}>
              <mesh position={[0, -1.4, 0]} material={M.metalDark}>
                <cylinderGeometry args={[0.18, 0.32, 2.8, 8]} />
              </mesh>
              <mesh material={M.gold}>
                <torusGeometry args={[0.7, 0.1, 6, 24]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <instancedMesh ref={podRef} args={[podGeo, podMat, pods.length]} frustumCulled={false} />
    </group>
  )
}

// ---------------------------------------------------------------- Grand bridges

function GrandBridge({ from, to }: { from: IslandId; to: IslandId }) {
  const data = useMemo(() => {
    const A = new Vector3(...ISLAND_MAP[from].position)
    const B = new Vector3(...ISLAND_MAP[to].position)
    const a = rimPoint(from, B, 0.9, 1.4)
    const b = rimPoint(to, A, 0.9, 2.2)
    const dist = a.distanceTo(b)
    const sag = dist * 0.045
    const dir = b.clone().sub(a).setY(0).normalize()
    const side = new Vector3(-dir.z, 0, dir.x)
    const deck = (u: number) => a.clone().lerp(b, u).add(new Vector3(0, -Math.sin(Math.PI * u) * sag, 0))
    const cable = (u: number, s: number) =>
      a
        .clone()
        .lerp(b, u)
        .add(new Vector3(0, 10 - Math.sin(Math.PI * u) * (sag + 8.2), 0))
        .addScaledVector(side, s * 1.95)
    const planks: Matrix4[] = []
    const count = Math.round(dist / 1.2)
    for (let i = 0; i <= count; i++) {
      const u = i / count
      const p = deck(u)
      const t = deck(Math.min(1, u + 0.005)).sub(deck(Math.max(0, u - 0.005))).normalize()
      planks.push(new Matrix4().compose(p, new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), t), new Vector3(1, 1, 1)))
    }
    const hangers: Matrix4[] = []
    const lights: Matrix4[] = []
    const hangerCount = Math.round(dist / 2.6)
    for (let i = 1; i < hangerCount; i++) {
      const u = i / hangerCount
      for (const s of [-1, 1]) {
        const d = deck(u).addScaledVector(side, s * 1.95)
        hangers.push(beamMatrix(d, cable(u, s)))
        if (i % 2 === 0) lights.push(new Matrix4().makeTranslation(d.x, d.y + 0.95, d.z))
      }
    }
    const rails = [-1, 1].map((s) => {
      const pts = Array.from({ length: 24 }, (_, i) => deck(i / 23).addScaledVector(side, s * 1.95).add(new Vector3(0, 0.95, 0)))
      return new TubeGeometry(new CatmullRomCurve3(pts), 64, 0.07, 5)
    })
    const cables = [-1, 1].map((s) => {
      const pts = Array.from({ length: 24 }, (_, i) => cable(i / 23, s))
      return new TubeGeometry(new CatmullRomCurve3(pts), 80, 0.13, 6)
    })
    const pylons = [a, b].flatMap((p) => [-1, 1].map((s) => p.clone().addScaledVector(side, s * 1.95)))
    const yaw = Math.atan2(dir.x, dir.z)
    return { a, b, planks, hangers, lights, rails, cables, pylons, yaw }
  }, [from, to])

  const plankRef = useRef<InstancedMesh>(null)
  const hangerRef = useRef<InstancedMesh>(null)
  const lightRef = useRef<InstancedMesh>(null)
  const plankGeo = useMemo(() => new BoxGeometry(3.7, 0.32, 1.08), [])
  const hangerGeo = useMemo(() => new CylinderGeometry(0.035, 0.035, 1, 4), [])
  const lightGeo = useMemo(() => new SphereGeometry(0.13, 8, 6), [])
  const lightMat = useMemo(() => new MeshBasicMaterial({ color: '#ffcf8f', toneMapped: false }), [])
  const base = useMemo(() => new Color('#ffcf8f'), [])
  const level = useRef(0)

  useLayoutEffect(() => {
    const set = (m: InstancedMesh | null, list: Matrix4[]) => {
      if (!m) return
      list.forEach((x, i) => m.setMatrixAt(i, x))
      m.instanceMatrix.needsUpdate = true
      m.computeBoundingSphere()
    }
    set(plankRef.current, data.planks)
    set(hangerRef.current, data.hangers)
    set(lightRef.current, data.lights)
  }, [data])

  useFrame((_, dt) => {
    level.current = damp(level.current, isSelected([from, to]) ? 1 : 0, 3, dt)
    lightMat.color.copy(base).multiplyScalar(1.0 + level.current * 4.5)
  })

  return (
    <group>
      <instancedMesh ref={plankRef} args={[plankGeo, M.stone, data.planks.length]} castShadow receiveShadow />
      <instancedMesh ref={hangerRef} args={[hangerGeo, M.metal, data.hangers.length]} />
      <instancedMesh ref={lightRef} args={[lightGeo, lightMat, data.lights.length]} />
      {data.rails.map((g, i) => (
        <mesh key={`r${i}`} geometry={g} material={M.metal} />
      ))}
      {data.cables.map((g, i) => (
        <mesh key={`c${i}`} geometry={g} material={M.metal} />
      ))}
      {data.pylons.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 5, 0]} material={M.stone} castShadow>
            <boxGeometry args={[0.7, 10.6, 0.7]} />
          </mesh>
          <mesh position={[0, 10.5, 0]} material={M.gold}>
            <coneGeometry args={[0.55, 1.1, 4]} />
          </mesh>
        </group>
      ))}
      {[data.a, data.b].map((p, i) => (
        <group key={`abut${i}`} position={p} rotation={[0, data.yaw, 0]}>
          <mesh position={[0, -3.2, 0]} material={M.stone} castShadow receiveShadow>
            <boxGeometry args={[5.4, 6.4, 4.2]} />
          </mesh>
          <mesh position={[0, 9.4, 0]} material={M.stone} castShadow>
            <boxGeometry args={[4.6, 0.6, 0.8]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Bridges() {
  return (
    <>
      {BRIDGES.map(([a, b]) => (
        <GrandBridge key={`${a}-${b}`} from={a} to={b} />
      ))}
    </>
  )
}

export { UP }
