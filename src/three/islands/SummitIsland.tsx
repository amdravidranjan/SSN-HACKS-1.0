import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BackSide,
  DodecahedronGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Shape,
  Vector3,
} from 'three'
import { ISLAND_MAP } from '@/config/world'
import { mulberry32, rrange } from '@/lib/random'
import { createTerrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Waterfall } from '../water/Water'
import { getGlowTexture } from '../environment/cloudTexture'
import { M } from '../materials'
import { useActivation, useGlow } from '../hooks'
import { BlinkLight, makeBeamMaterial } from '../parts'
import { summitDisplayTexture } from '../textures'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

const PLAZA_Y = 1.8
const TIERS = [
  { r: 17, h: 1.6 },
  { r: 12.8, h: 1.8 },
  { r: 9.4, h: 2.0 },
]
const Y0 = PLAZA_Y + TIERS.reduce((a, t) => a + t.h, 0)
const H = 120
export const CROWN_Y = Y0 + H + 6

const outerR = (h: number) => 1.7 + 7.8 * Math.pow(1 - h / H, 2.2)
const coreR = (h: number) => 0.9 + 0.9 * (1 - h / H)

function finGeometry() {
  const s = new Shape()
  s.moveTo(coreR(0) + 0.05, 0)
  for (let h = 0; h <= H; h += 4) s.lineTo(outerR(h), h)
  s.lineTo(outerR(H) - 0.2, H + 3)
  s.lineTo(coreR(H) + 0.05, H)
  s.lineTo(coreR(0) + 0.05, 0)
  const g = new ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1, curveSegments: 4 })
  g.translate(0, 0, -0.45)
  return g
}

function Band({ h, index, total }: { h: number; index: number; total: number }) {
  const mat = useGlow('#ffb45e', 0.08, 4.2, { delay: Math.min(0.92, 0.08 + (index / total) * 0.8) })
  return (
    <mesh position={[0, Y0 + h, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
      <torusGeometry args={[outerR(h) + 0.28, 0.13, 6, 64]} />
    </mesh>
  )
}

function Spire() {
  const act = useActivation()
  const fin = useMemo(() => finGeometry(), [])
  const core = useGlow('#8ff5e6', 0.6, 4.6)
  const coreSphere = useGlow('#ffd49a', 2.2, 9, { flicker: 0.06, speed: 1.3 })
  const glowTex = getGlowTexture()
  const halo = useMemo(
    () => new MeshBasicMaterial({ map: glowTex, color: '#ffb766', transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    [glowTex],
  )
  const beam = useMemo(() => makeBeamMaterial([1.0, 0.74, 0.4]), [])
  const crown = useRef<Group>(null)
  const crown2 = useRef<Group>(null)
  const shards = useRef<Group>(null)
  const haloMesh = useRef<Mesh>(null)
  const bands = useMemo(() => Array.from({ length: 14 }, (_, i) => 8 + i * 8), [])

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime
    const a = act.current
    if (crown.current) {
      crown.current.rotation.y += dt * 0.12
      crown.current.position.y = CROWN_Y + Math.sin(t * 0.5) * 0.6
    }
    if (crown2.current) {
      crown2.current.rotation.y -= dt * 0.2
      crown2.current.rotation.x = 0.5 + Math.sin(t * 0.3) * 0.1
      crown2.current.position.y = CROWN_Y + Math.sin(t * 0.5) * 0.6
    }
    if (shards.current) shards.current.rotation.y += dt * 0.35
    if (haloMesh.current) {
      haloMesh.current.quaternion.copy(camera.quaternion)
      const k = 0.35 + a * 1.4
      halo.color.setRGB(1.0 * k, 0.7 * k, 0.4 * k)
      haloMesh.current.scale.setScalar(36 + a * 30)
    }
    beam.uniforms.uOpacity.value = Math.max(0, (a - 0.55) / 0.45) * 0.55
    beam.uniforms.uTime.value = t
  })

  return (
    <group>
      {/* Terraces */}
      {TIERS.map((tier, i) => {
        const y = PLAZA_Y + TIERS.slice(0, i).reduce((s, x) => s + x.h, 0)
        return (
          <group key={i}>
            <mesh position={[0, y + tier.h / 2, 0]} rotation={[0, Math.PI / 8, 0]} material={M.stone} castShadow receiveShadow>
              <cylinderGeometry args={[tier.r, tier.r + 0.4, tier.h, 8]} />
            </mesh>
            <mesh position={[0, y + tier.h - 0.1, 0]} rotation={[0, Math.PI / 8, 0]} material={M.gold}>
              <cylinderGeometry args={[tier.r + 0.1, tier.r + 0.1, 0.22, 8, 1, true]} />
            </mesh>
          </group>
        )
      })}
      {/* Front stair */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0, PLAZA_Y + 0.45 + i * 0.9, 17.6 - i * 1.4]} material={M.stoneWarm} castShadow receiveShadow>
          <boxGeometry args={[6, 0.9, 1.6]} />
        </mesh>
      ))}
      {/* Light column and fins */}
      <mesh position={[0, Y0 + H / 2, 0]} material={core}>
        <cylinderGeometry args={[coreR(H), coreR(0), H, 16]} />
      </mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} geometry={fin} position={[0, Y0, 0]} rotation={[0, (k * Math.PI) / 2 + Math.PI / 4, 0]} material={M.metal} castShadow receiveShadow />
      ))}
      {bands.map((h, i) => (
        <Band key={h} h={h} index={i} total={bands.length} />
      ))}
      {/* Crown */}
      <group ref={crown} position={[0, CROWN_Y, 0]} rotation={[0.08, 0, 0.05]}>
        <mesh material={M.gold} castShadow>
          <torusGeometry args={[9.6, 0.55, 12, 96]} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 9.6, Math.sin(a) * 9.6, 0]} material={M.gold}>
              <sphereGeometry args={[0.75, 12, 8]} />
            </mesh>
          )
        })}
      </group>
      <group ref={crown2} position={[0, CROWN_Y, 0]}>
        <mesh material={M.gold}>
          <torusGeometry args={[6.8, 0.3, 10, 80]} />
        </mesh>
      </group>
      <mesh position={[0, CROWN_Y, 0]} material={coreSphere}>
        <icosahedronGeometry args={[2.7, 3]} />
      </mesh>
      <group ref={shards} position={[0, CROWN_Y, 0]}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 4.6, Math.sin(a * 2) * 0.8, Math.sin(a) * 4.6]} rotation={[a, a, 0]} material={core}>
              <octahedronGeometry args={[0.42, 0]} />
            </mesh>
          )
        })}
      </group>
      <mesh ref={haloMesh} position={[0, CROWN_Y, 0]} material={halo} renderOrder={14} raycast={() => null}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, CROWN_Y + 450, 0]} material={beam} renderOrder={13} raycast={() => null}>
        <cylinderGeometry args={[3.2, 1.0, 900, 24, 1, true]} />
      </mesh>
      <BlinkLight position={[0, Y0 + H + 3.6, 0]} color="#ff6a3d" size={0.35} />
    </group>
  )
}

function Display({ angle, kind }: { angle: number; kind: 'fame' | 'prize' | 'results' }) {
  const act = useActivation()
  const tex = useMemo(() => summitDisplayTexture(kind), [kind])
  const mat = useMemo(() => new MeshBasicMaterial({ map: tex, toneMapped: false }), [tex])
  useFrame(() => {
    const b = 0.25 + act.current * 1.15
    mat.color.setRGB(b, b, b)
  })
  const R = 24.5
  const len = 0.84
  const start = angle - len / 2
  return (
    <group position={[0, PLAZA_Y, 0]}>
      <mesh position={[0, 5.6, 0]} material={mat}>
        <cylinderGeometry args={[R, R, 5.2, 40, 1, true, start, len]} />
      </mesh>
      <mesh position={[0, 5.6, 0]}>
        <cylinderGeometry args={[R - 0.15, R - 0.15, 5.6, 40, 1, true, start - 0.01, len + 0.02]} />
        <meshStandardMaterial color="#26282b" metalness={0.7} roughness={0.4} side={BackSide} />
      </mesh>
      {[8.35, 2.85].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={M.gold}>
          <cylinderGeometry args={[R + 0.06, R + 0.06, 0.28, 40, 1, true, start - 0.012, len + 0.024]} />
        </mesh>
      ))}
      {[start + 0.06, angle, start + len - 0.06].map((a) => (
        <mesh key={a} position={[Math.sin(a) * (R - 0.4), 1.4, Math.cos(a) * (R - 0.4)]} material={M.metalDark}>
          <boxGeometry args={[0.4, 2.8, 0.4]} />
        </mesh>
      ))}
    </group>
  )
}

function OrbitRocks({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null)
  const group = useRef<Group>(null)
  const geo = useMemo(() => new DodecahedronGeometry(1, 0), [])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const rnd = mulberry32(77)
    const mat = new Matrix4()
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd() * 0.1
      const r = rrange(rnd, 62, 82)
      const s = rrange(rnd, 0.6, 2.8)
      mat.compose(
        new Vector3(Math.sin(a) * r, rrange(rnd, -24, 6), Math.cos(a) * r),
        new Quaternion().setFromAxisAngle(new Vector3(rnd(), rnd(), rnd()).normalize(), rnd() * 6),
        new Vector3(s, s * rrange(rnd, 0.6, 1.1), s),
      )
      m.setMatrixAt(i, mat)
    }
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [count])
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.008
  })
  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[geo, undefined, count]} castShadow>
        <meshStandardMaterial color="#9c8670" roughness={0.95} flatShading />
      </instancedMesh>
    </group>
  )
}

function PlazaInlay() {
  const inner = useGlow('#74e4d2', 0.3, 2.4, { delay: 0.1 })
  return (
    <group position={[0, PLAZA_Y + 0.05, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.stone} receiveShadow>
        <circleGeometry args={[26.5, 72]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={inner}>
        <ringGeometry args={[20.2, 20.4, 96]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={inner}>
        <ringGeometry args={[26.1, 26.3, 96]} />
      </mesh>
    </group>
  )
}

export function SummitIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.summit
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 707,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 3.0,
        detail: Math.max(0.8, detail),
        style: 'stone',
        stalactites: 7,
        flat: [{ x: 0, z: 0, r: 27.5, h: PLAZA_Y, fall: 5 }],
      }),
    [cfg, detail],
  )
  return (
    <IslandShell cfg={cfg} bob={0}>
      <IslandTerrain terrain={terrain} />
      <PlazaInlay />
      <Spire />
      <Display angle={0} kind="prize" />
      <Display angle={(Math.PI * 2) / 3} kind="fame" />
      <Display angle={(Math.PI * 4) / 3} kind="results" />
      {[0.75, 2.3, 3.9, 5.45].map((a) => (
        <Waterfall key={a} terrain={terrain} angle={a} width={4} length={98} />
      ))}
      <Forest
        terrain={terrain}
        count={Math.round(240 * trees)}
        conifer={0.3}
        bushes={Math.round(90 * trees)}
        rocks={30}
        fMin={0.66}
        minDist={2}
        palette="summit"
        autumn={0.08}
        scale={1.15}
      />
      <OrbitRocks count={Math.round(56 * Math.max(0.5, trees))} />
    </IslandShell>
  )
}
