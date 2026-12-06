import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BoxGeometry,
  ConeGeometry,
  DoubleSide,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from 'three'
import { ISLAND_MAP } from '@/config/world'
import { mulberry32, rrange } from '@/lib/random'
import { makeNoise } from '@/lib/noise'
import { createTerrain, type Terrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Waterfall } from '../water/Water'
import { GLSL_NOISE } from '../environment/atmosphere'
import { M } from '../materials'
import { useActivation, useGlow } from '../hooks'
import { BlinkLight, mergeTransformed } from '../parts'
import { ribbonGeometry } from './shared'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

const GATE = { x: 0, z: -4, y: 1.6, r: 9.6 }
const FACILITY = { x: 11, z: 8, y: 1.4 }
const MONOLITHS = [
  { x: -11, z: 2, h: 10, rot: 0.6 },
  { x: -14, z: -8, h: 8, rot: 0.9 },
  { x: -6, z: 12, h: 7.5, rot: 0.2 },
  { x: 12, z: -10, h: 9, rot: -0.7 },
  { x: 17, z: -1, h: 7, rot: -1.1 },
]

function usePortalMaterial() {
  const act = useActivation()
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        toneMapped: false,
        uniforms: { uTime: { value: 0 }, uAct: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uAct; varying vec2 vUv;
          ${GLSL_NOISE}
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float ang = r * 4.2 - uTime * 0.9;
            vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
            float n = fbm(q * 2.6 + vec2(uTime * 0.12, -uTime * 0.07));
            float n2 = fbm(q * 5.0 - vec2(uTime * 0.2));
            vec3 teal = vec3(0.32, 0.95, 0.84);
            vec3 amber = vec3(1.0, 0.6, 0.24);
            vec3 col = mix(teal, amber, smoothstep(0.42, 0.72, n2)) * (0.35 + n * 1.7);
            col += vec3(1.0, 0.92, 0.8) * smoothstep(0.55, 0.0, r) * (0.4 + 0.6 * n);
            float edge = smoothstep(1.0, 0.9, r);
            float a = edge * (0.25 + n * 0.6) * uAct;
            gl_FragColor = vec4(col * (0.32 + uAct * 1.05), a);
          }
        `,
      }),
    [],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uAct.value = Math.min(1, Math.max(0.12, (act.current - 0.1) / 0.6))
  })
  return mat
}

function useFlowMaterial(color: [number, number, number]) {
  const act = useActivation()
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
        uniforms: { uTime: { value: 0 }, uAct: { value: 0 }, uColor: { value: new Vector3(...color) } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uAct; uniform vec3 uColor; varying vec2 vUv;
          void main() {
            float f = fract(vUv.y * 0.09 - uTime * 0.55);
            float pulse = smoothstep(0.0, 0.08, f) * smoothstep(0.5, 0.08, f);
            float c = 1.0 - abs(vUv.x - 0.5) * 2.0;
            c = pow(max(c, 0.0), 1.6);
            float k = (0.25 + pulse * 2.8) * (0.25 + uAct * 1.9);
            gl_FragColor = vec4(uColor * k, c * (0.35 + pulse * 0.65));
          }
        `,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uAct.value = act.current
  })
  return mat
}

function Gateway() {
  const blocks = useMemo(() => {
    const mats: Matrix4[] = []
    const n = 22
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const q = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), a)
      mats.push(new Matrix4().compose(new Vector3(Math.cos(a) * GATE.r, Math.sin(a) * GATE.r, 0), q, new Vector3(1, 1, 1)))
    }
    return mergeTransformed(new BoxGeometry(2.5, 2.45, 2.8), mats)
  }, [])
  const portal = usePortalMaterial()
  const ring = useGlow('#74e4d2', 0.5, 5.5, { delay: 0.05 })
  const seams = useGlow('#ffb45e', 0.2, 3.5, { delay: 0.25 })
  const cy = GATE.r + GATE.y - 0.4
  return (
    <group position={[GATE.x, cy, GATE.z]}>
      <mesh geometry={blocks} material={M.basaltRough} castShadow receiveShadow />
      <mesh material={M.metalDark}>
        <torusGeometry args={[GATE.r - 1.55, 0.38, 10, 96]} />
      </mesh>
      <mesh material={ring}>
        <torusGeometry args={[GATE.r - 1.85, 0.11, 6, 96]} />
      </mesh>
      <mesh position={[0, 0, 1.42]} material={seams}>
        <torusGeometry args={[GATE.r + 0.3, 0.06, 4, 96]} />
      </mesh>
      <mesh material={portal} renderOrder={10}>
        <circleGeometry args={[GATE.r - 1.7, 64]} />
      </mesh>
      {/* Plinth steps */}
      <mesh position={[0, -cy + GATE.y + 0.3, 2.6]} material={M.stoneDark} receiveShadow>
        <boxGeometry args={[10, 0.6, 3]} />
      </mesh>
      <mesh position={[0, -cy + GATE.y + 0.15, 4.2]} material={M.stoneDark} receiveShadow>
        <boxGeometry args={[12, 0.3, 2]} />
      </mesh>
    </group>
  )
}

function Spires({ terrain, seed }: { terrain: Terrain; seed: number }) {
  const geo = useMemo(() => {
    const rnd = mulberry32(seed)
    const N = makeNoise(seed)
    const mats: Matrix4[] = []
    const base = new ConeGeometry(1, 1, 5, 5)
    base.translate(0, 0.5, 0)
    const p = base.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const z = p.getZ(i)
      const k = 1 + N.n3(x * 2, y * 3, z * 2) * 0.35
      p.setXYZ(i, x * k, y, z * k)
    }
    base.computeVertexNormals()
    let tries = 0
    while (mats.length < 11 && tries++ < 200) {
      const a = rnd() * Math.PI * 2
      const f = rrange(rnd, 0.62, 0.92)
      const r = terrain.radiusAt(a) * f
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      if (Math.hypot(x - GATE.x, z - GATE.z) < 12 || Math.hypot(x - FACILITY.x, z - FACILITY.z) < 7) continue
      if (z > 12 && Math.abs(x) < 10) continue
      const hgt = rrange(rnd, 6, 19)
      const rad = rrange(rnd, 1.2, 2.4)
      const q = new Quaternion().setFromAxisAngle(new Vector3(rnd() - 0.5, 0, rnd() - 0.5).normalize(), rrange(rnd, 0, 0.18))
      mats.push(new Matrix4().compose(new Vector3(x, terrain.heightAt(x, z) - 0.6, z), q, new Vector3(rad, hgt, rad)))
    }
    return mergeTransformed(base, mats)
  }, [terrain, seed])
  return <mesh geometry={geo} material={M.basaltRough} castShadow receiveShadow />
}

function Monolith({ x, z, h, rot, terrain, index }: { x: number; z: number; h: number; rot: number; terrain: Terrain; index: number }) {
  const glyphs = [0, 1, 2].map((k) => useGlow('#74e4d2', 0.08, 3.6, { delay: Math.min(0.85, 0.2 + index * 0.09 + k * 0.05) }))
  const y = terrain.heightAt(x, z) - 0.3
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0.03]}>
      <mesh position={[0, h / 2, 0]} material={M.basalt} castShadow>
        <boxGeometry args={[1.7, h, 0.75]} />
      </mesh>
      {glyphs.map((m, k) => (
        <mesh key={k} position={[0, h * (0.35 + k * 0.2), 0.39]} material={m}>
          <boxGeometry args={[k === 1 ? 0.9 : 1.25, 0.07, 0.02]} />
        </mesh>
      ))}
      <mesh position={[0.45, h * 0.5, 0.39]} material={glyphs[0]}>
        <boxGeometry args={[0.06, h * 0.6, 0.02]} />
      </mesh>
    </group>
  )
}

function Facility() {
  const band = useGlow('#74e4d2', 0.35, 3.2, { delay: 0.15 })
  const door = useGlow('#ffcf8f', 0.3, 2.4, { delay: 0.3 })
  return (
    <group position={[FACILITY.x, FACILITY.y, FACILITY.z]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.3, 0]} material={M.stoneDark} receiveShadow>
        <cylinderGeometry args={[5.6, 5.9, 0.6, 6]} />
      </mesh>
      <mesh position={[0, 2.6, 0]} material={M.metalDark} castShadow>
        <cylinderGeometry args={[4.4, 4.7, 4, 6]} />
      </mesh>
      <mesh position={[0, 3.2, 0]} material={band}>
        <cylinderGeometry args={[4.48, 4.6, 0.7, 6, 1, true]} />
      </mesh>
      <mesh position={[0, 5.6, 0]} material={M.glassDark} castShadow>
        <coneGeometry args={[4.9, 2.2, 6]} />
      </mesh>
      <mesh position={[0, 1.4, 4.1]} material={door}>
        <boxGeometry args={[1.6, 2.2, 0.2]} />
      </mesh>
      <mesh position={[0, 8.4, 0]} material={M.metal}>
        <cylinderGeometry args={[0.06, 0.14, 4, 6]} />
      </mesh>
      <BlinkLight position={[0, 10.5, 0]} color="#74e4d2" />
    </group>
  )
}

function Channels({ terrain }: { terrain: Terrain }) {
  const teal = useFlowMaterial([0.35, 0.95, 0.85])
  const amber = useFlowMaterial([1.0, 0.62, 0.28])
  const geos = useMemo(() => {
    const g = GATE
    const list: { geo: ReturnType<typeof ribbonGeometry>['geometry']; warm: boolean }[] = []
    list.push({ geo: ribbonGeometry(terrain, [[FACILITY.x - 3, FACILITY.z - 2], [6, 4], [g.x + 3, g.z + 3]], 0.7, 0.07, 40).geometry, warm: false })
    MONOLITHS.forEach((m, i) => {
      const mid: [number, number] = [(m.x + g.x) / 2 + Math.sin(i * 2) * 2, (m.z + g.z) / 2 + Math.cos(i * 3) * 2]
      list.push({ geo: ribbonGeometry(terrain, [[m.x, m.z], mid, [g.x, g.z + 2]], 0.45, 0.07, 32).geometry, warm: i % 2 === 1 })
    })
    return list
  }, [terrain])
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g.geo} material={g.warm ? amber : teal} renderOrder={7} />
      ))}
    </>
  )
}

export function FrontierIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.frontier
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 606,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 2.4,
        edgeNoise: 0.18,
        detail,
        style: 'rugged',
        stalactites: 7,
        flat: [
          { x: GATE.x, z: GATE.z + 2, r: 7, h: GATE.y, fall: 3 },
          { x: FACILITY.x, z: FACILITY.z, r: 6.2, h: FACILITY.y, fall: 3 },
        ],
      }),
    [cfg, detail],
  )
  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} rugged />
      <Gateway />
      <Facility />
      {MONOLITHS.map((m, i) => (
        <Monolith key={i} {...m} terrain={terrain} index={i} />
      ))}
      <Channels terrain={terrain} />
      <Spires terrain={terrain} seed={66} />
      <Waterfall terrain={terrain} angle={1.4} width={1.8} length={80} />
      <Forest
        terrain={terrain}
        count={Math.round(36 * trees)}
        conifer={0.75}
        bushes={Math.round(24 * trees)}
        rocks={40}
        palette="rugged"
        autumn={0}
        avoid={[
          { x: GATE.x, z: GATE.z, r: 11 },
          { x: FACILITY.x, z: FACILITY.z, r: 6.5 },
          ...MONOLITHS.map((m) => ({ x: m.x, z: m.z, r: 2 })),
        ]}
      />
    </IslandShell>
  )
}
