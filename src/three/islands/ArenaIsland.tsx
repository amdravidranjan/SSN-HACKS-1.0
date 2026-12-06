import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector2,
  Vector3,
} from 'three'
import { ISLAND_MAP } from '@/config/world'
import { createTerrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Waterfall } from '../water/Water'
import { M } from '../materials'
import { useActivation, useGlow } from '../hooks'
import { BlinkLight, mergeTransformed } from '../parts'
import { arenaScreenTexture, fieldTexture, holoRingTexture } from '../textures'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

const BASE = 1.2
const PETALS = 10

function bowlProfile() {
  const pts: [number, number][] = [[7.6, 0.2], [8.2, 0.9]]
  let r = 8.2
  let y = 0.9
  for (let i = 0; i < 8; i++) {
    pts.push([r + 0.05, y + 0.8])
    r += 1.05
    y += 0.8
    pts.push([r, y])
  }
  pts.push([r + 0.2, y + 2.6], [17.6, y + 3.0], [17.9, 0])
  return pts.map(([a, b]) => new Vector2(a, b))
}

function petalGeometry(length: number, width: number) {
  const rows = 10
  const pos: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= rows; j++) {
    const u = j / rows
    const w = width * (1 - u * 0.78) * 0.5
    const y = Math.sin(u * Math.PI * 0.55) * 4.2
    const z = -u * length
    for (const sx of [-1, 0, 1]) {
      const bulge = sx === 0 ? 0.35 * Math.sin(u * Math.PI) : 0
      pos.push(sx * w, y + bulge, z)
    }
  }
  for (let j = 0; j < rows; j++) {
    const a = j * 3
    const b = (j + 1) * 3
    idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function Stadium() {
  const act = useActivation()
  const bowl = useMemo(() => new LatheGeometry(bowlProfile(), 72), [])
  const ribs = useMemo(() => {
    const mats: Matrix4[] = []
    const q = new Quaternion()
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2
      q.setFromAxisAngle(new Vector3(0, 1, 0), a)
      const lean = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.12)
      q.multiply(lean)
      mats.push(new Matrix4().compose(new Vector3(Math.sin(a) * 18.3, 6.2, Math.cos(a) * 18.3), q, new Vector3(1, 1, 1)))
    }
    return mergeTransformed(new BoxGeometry(0.42, 12.6, 0.7), mats)
  }, [])
  const petal = useMemo(() => petalGeometry(12.6, 8.6), [])
  const petalMat = useMemo(
    () => new MeshStandardMaterial({ color: '#ece5d8', roughness: 0.3, metalness: 0.55, side: DoubleSide, envMapIntensity: 1.2 }),
    [],
  )
  const petalEdge = useGlow('#ffcf8f', 0.2, 2.8, { delay: 0.2 })
  const fieldTex = useMemo(() => fieldTexture(), [])
  const field = useGlow('#74e4d2', 0.25, 2.2, { additive: true, map: fieldTex, delay: 0.1 })
  const holoTex = useMemo(() => holoRingTexture(), [])
  const holo = useMemo(
    () =>
      new MeshBasicMaterial({ map: holoTex, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false }),
    [holoTex],
  )
  const stageGlow = useGlow('#ffb45e', 0.6, 4)
  const petals = useRef<(Group | null)[]>([])
  const holoRef = useRef<Group>(null)
  useFrame(({ clock }, dt) => {
    // The roof opens as the arena activates.
    const open = Math.min(1, Math.max(0, (act.current - 0.15) / 0.6))
    const e = open * open * (3 - 2 * open)
    petals.current.forEach((p, i) => {
      if (!p) return
      const stagger = Math.min(1, Math.max(0, e * 1.3 - (i % 2) * 0.15))
      p.rotation.x = 0.02 + stagger * 1.12
    })
    holoTex.offset.x -= dt * 0.03
    const b = 0.2 + act.current * 2.4
    holo.color.setRGB(b * 0.46, b * 0.9, b * 0.82)
    if (holoRef.current) holoRef.current.position.y = 7.6 + Math.sin(clock.elapsedTime * 0.8) * 0.2
  })
  return (
    <group position={[0, BASE, 0]}>
      <mesh geometry={bowl} material={M.stone} castShadow receiveShadow />
      <mesh geometry={ribs} material={M.metal} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]} material={M.field} receiveShadow>
        <circleGeometry args={[8.3, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.33, 0]} material={field} renderOrder={6}>
        <circleGeometry args={[8.2, 48]} />
      </mesh>
      {/* Centre stage + holographic ticker */}
      <mesh position={[0, 0.8, 0]} material={M.metalDark} castShadow>
        <cylinderGeometry args={[3.2, 3.6, 1, 32]} />
      </mesh>
      <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]} material={stageGlow}>
        <torusGeometry args={[3.25, 0.07, 4, 64]} />
      </mesh>
      <group ref={holoRef} position={[0, 7.6, 0]}>
        <mesh material={holo} renderOrder={9}>
          <cylinderGeometry args={[5.2, 5.2, 1.6, 64, 1, true]} />
        </mesh>
      </group>
      {/* Roof petals hinged on the rim */}
      {Array.from({ length: PETALS }, (_, i) => {
        const a = (i / PETALS) * Math.PI * 2
        return (
          <group key={i} position={[Math.sin(a) * 17.4, 9.9, Math.cos(a) * 17.4]} rotation={[0, a, 0]}>
            <group ref={(el) => void (petals.current[i] = el)}>
              <mesh geometry={petal} material={petalMat} castShadow />
              <mesh position={[0, 0.02, -0.3]} material={petalEdge}>
                <boxGeometry args={[8.2, 0.08, 0.12]} />
              </mesh>
            </group>
          </group>
        )
      })}
      <mesh position={[0, 10.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.gold}>
        <torusGeometry args={[17.6, 0.25, 6, 96]} />
      </mesh>
    </group>
  )
}

function Floodlight({ angle, index }: { angle: number; index: number }) {
  const face = useGlow('#fff1d6', 0.15, 7, { delay: 0.1 + index * 0.08 })
  const cone = useGlow('#ffe6bf', 0, 0.16, { additive: true, opacity: 1, delay: 0.2 + index * 0.08 })
  const r = 24
  return (
    <group position={[Math.sin(angle) * r, BASE, Math.cos(angle) * r]} rotation={[0, angle + Math.PI, 0]}>
      <mesh position={[0, 11, 0]} material={M.metal} castShadow>
        <cylinderGeometry args={[0.28, 0.55, 22, 8]} />
      </mesh>
      <group position={[0, 22.4, 0]} rotation={[0.55, 0, 0]}>
        <mesh material={M.metalDark} castShadow>
          <boxGeometry args={[3.2, 1.5, 0.6]} />
        </mesh>
        <mesh position={[0, 0, 0.32]} material={face}>
          <planeGeometry args={[2.9, 1.2]} />
        </mesh>
        <mesh position={[0, 0, 8.6]} rotation={[Math.PI / 2, 0, 0]} material={cone} renderOrder={11}>
          <cylinderGeometry args={[6.5, 1.4, 17, 20, 1, true]} />
        </mesh>
      </group>
    </group>
  )
}

function ObservationTower({ angle, height }: { angle: number; height: number }) {
  const win = useGlow('#74e4d2', 0.3, 3, { delay: 0.3 })
  const r = 27
  return (
    <group position={[Math.sin(angle) * r, BASE, Math.cos(angle) * r]}>
      <mesh position={[0, height / 2, 0]} material={M.stone} castShadow>
        <cylinderGeometry args={[0.7, 1.4, height, 12]} />
      </mesh>
      <mesh position={[0, height + 1.4, 0]} material={M.metal} castShadow>
        <capsuleGeometry args={[1.8, 1.4, 6, 16]} />
      </mesh>
      <mesh position={[0, height + 1.4, 0]} material={win}>
        <cylinderGeometry args={[1.83, 1.83, 0.5, 24, 1, true]} />
      </mesh>
      <BlinkLight position={[0, height + 3.8, 0]} color="#ff7a45" phase={angle} />
    </group>
  )
}

function Screen({ x, z, rot, kind }: { x: number; z: number; rot: number; kind: 'schedule' | 'live' }) {
  const act = useActivation()
  const tex = useMemo(() => arenaScreenTexture(kind), [kind])
  const mat = useMemo(() => new MeshBasicMaterial({ map: tex, toneMapped: false }), [tex])
  useFrame(() => {
    const b = 0.18 + act.current * 1.25
    mat.color.setRGB(b, b, b)
  })
  return (
    <group position={[x, BASE, z]} rotation={[0, rot, 0]}>
      <mesh position={[-3.2, 4, -0.2]} material={M.metalDark}>
        <boxGeometry args={[0.4, 8, 0.4]} />
      </mesh>
      <mesh position={[3.2, 4, -0.2]} material={M.metalDark}>
        <boxGeometry args={[0.4, 8, 0.4]} />
      </mesh>
      <mesh position={[0, 9.6, -0.15]} material={M.metalDark} castShadow>
        <boxGeometry args={[9.6, 5.6, 0.3]} />
      </mesh>
      <mesh position={[0, 9.6, 0.02]} material={mat}>
        <planeGeometry args={[9.2, 5.2]} />
      </mesh>
    </group>
  )
}

export function ArenaIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.arena
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 404,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 2.0,
        detail,
        style: 'lush',
        stalactites: 6,
        flat: [{ x: 0, z: 0, r: 27, h: BASE, fall: 3 }],
      }),
    [cfg, detail],
  )
  const lights = [0.5, 1.55, 2.6, 3.65, 4.7, 5.75]
  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} />
      <Stadium />
      {lights.map((a, i) => (
        <Floodlight key={a} angle={a} index={i} />
      ))}
      <ObservationTower angle={1.05} height={20} />
      <ObservationTower angle={3.3} height={16} />
      <ObservationTower angle={5.2} height={18} />
      <Screen x={-9} z={21} rot={0.35} kind="schedule" />
      <Screen x={9} z={21} rot={-0.35} kind="live" />
      <Waterfall terrain={terrain} angle={0.9} width={3} length={84} />
      <Waterfall terrain={terrain} angle={2.7} width={2.2} length={70} />
      <Waterfall terrain={terrain} angle={4.9} width={2.6} length={76} mist={false} />
      <Forest
        terrain={terrain}
        count={Math.round(60 * trees)}
        conifer={0.4}
        bushes={Math.round(40 * trees)}
        rocks={16}
        fMin={0.86}
        fMax={0.96}
        minDist={1.6}
        palette="lush"
      />
    </IslandShell>
  )
}
