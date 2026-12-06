import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MeshStandardMaterial, SphereGeometry } from 'three'
import { ISLAND_MAP } from '@/config/world'
import { createTerrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Pool, Waterfall } from '../water/Water'
import { M } from '../materials'
import { useActivation, useGlow } from '../hooks'
import { BlinkLight } from '../parts'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

function ResearchTower({ x, z, y, height, scale = 1, dishes = false }: { x: number; z: number; y: number; height: number; scale?: number; dishes?: boolean }) {
  const strips = [0, 1, 2].map((i) => useGlow('#74e4d2', 0.15, 3.2, { delay: 0.15 + i * 0.12 }))
  const pod = useGlow('#ffd7a0', 0.2, 2.2, { delay: 0.3 })
  const rings = [0.28, 0.46, 0.64, 0.82]
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 1.5, 0]} material={M.stone} castShadow receiveShadow>
        <cylinderGeometry args={[2.4, 3.1, 3, 12]} />
      </mesh>
      <mesh position={[0, 3 + height / 2, 0]} material={M.stone} castShadow>
        <cylinderGeometry args={[1.0, 1.7, height, 16]} />
      </mesh>
      {strips.map((m, i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * 1.42, 3 + height * 0.5, Math.cos(a) * 1.42]} rotation={[0.022, a, 0]} material={m}>
            <boxGeometry args={[0.12, height * 0.92, 0.12]} />
          </mesh>
        )
      })}
      {rings.map((f) => (
        <mesh key={f} position={[0, 3 + height * f, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.metal}>
          <torusGeometry args={[2.1 - f * 0.6, 0.09, 6, 32]} />
        </mesh>
      ))}
      <mesh position={[0, 3 + height + 1.1, 0]} material={pod}>
        <cylinderGeometry args={[2.3, 1.8, 2.2, 16]} />
      </mesh>
      <mesh position={[0, 3 + height + 1.1, 0]} material={M.glass}>
        <cylinderGeometry args={[2.45, 1.95, 2.3, 16]} />
      </mesh>
      <mesh position={[0, 3 + height + 2.5, 0]} material={M.metal} castShadow>
        <sphereGeometry args={[2.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 3 + height + 5.6, 0]} material={M.metal}>
        <cylinderGeometry args={[0.05, 0.12, 4.8, 6]} />
      </mesh>
      <BlinkLight position={[0, 3 + height + 8.1, 0]} color="#ff7a45" />
      {dishes &&
        [0, 2.2].map((a) => (
          <group key={a} position={[Math.sin(a) * 2.2, 3 + height * 0.7, Math.cos(a) * 2.2]} rotation={[0.5, a, 0]}>
            <mesh material={M.metal}>
              <sphereGeometry args={[1.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3]} />
            </mesh>
          </group>
        ))}
    </group>
  )
}

function Observatory({ x, z, y }: { x: number; z: number; y: number }) {
  const dome = useRef<Group>(null)
  const slitGlow = useGlow('#ffcf8f', 0.2, 2.6, { delay: 0.25 })
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Occasional, eased rotation steps — mechanical, not constant.
    const step = Math.floor(t / 14)
    const f = Math.min(1, (t % 14) / 4)
    const e = f * f * (3 - 2 * f)
    if (dome.current) dome.current.rotation.y = (step + e) * 0.9
  })
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1.8, 0]} material={M.stone} castShadow receiveShadow>
        <cylinderGeometry args={[4.6, 4.9, 3.6, 24]} />
      </mesh>
      <mesh position={[0, 3.65, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.gold}>
        <torusGeometry args={[4.62, 0.1, 6, 48]} />
      </mesh>
      <group ref={dome} position={[0, 3.6, 0]}>
        <mesh material={M.metal} castShadow>
          <sphereGeometry args={[4.55, 32, 16, 0.32, Math.PI * 2 - 0.64, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={slitGlow}>
          <sphereGeometry args={[4.2, 8, 8, -0.32, 0.64, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 2.2, 2.2]} rotation={[-0.75, 0, 0]} material={M.metalDark} castShadow>
          <cylinderGeometry args={[0.55, 0.75, 5.5, 12]} />
        </mesh>
      </group>
    </group>
  )
}

const domeFoliage = new MeshStandardMaterial({ color: '#5f9a48', roughness: 0.8, flatShading: true })

function BioDome({ x, z, y, r }: { x: number; z: number; y: number; r: number }) {
  const geo = useMemo(() => new SphereGeometry(r, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), [r])
  const ringGlow = useGlow('#74e4d2', 0.3, 2.6, { delay: 0.2 })
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.25, 0]} material={M.stone} receiveShadow>
        <cylinderGeometry args={[r + 0.35, r + 0.6, 0.5, 32]} />
      </mesh>
      <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={ringGlow}>
        <torusGeometry args={[r + 0.36, 0.06, 4, 64]} />
      </mesh>
      {/* Greenery inside */}
      {[
        [0, 0, 1.0],
        [r * 0.45, r * 0.2, 0.7],
        [-r * 0.4, r * 0.25, 0.75],
        [r * 0.1, -r * 0.45, 0.65],
      ].map(([px, pz, s], i) => (
        <mesh key={i} position={[px, 0.5 + r * 0.32 * s, pz]} material={domeFoliage} scale={[s, s * 1.2, s]}>
          <icosahedronGeometry args={[r * 0.36, 1]} />
        </mesh>
      ))}
      <mesh geometry={geo} position={[0, 0.5, 0]} material={M.glass} renderOrder={4} />
      <mesh geometry={geo} position={[0, 0.5, 0]} scale={1.004}>
        <meshBasicMaterial color="#efe6d6" wireframe transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

function Experiment({ x, z, y }: { x: number; z: number; y: number }) {
  const act = useActivation()
  const crystal = useGlow('#74e4d2', 1.2, 6.5, { flicker: 0.08, speed: 2 })
  const pylonGlow = useGlow('#74e4d2', 0.2, 2.5, { delay: 0.3 })
  const rings = useRef<Group[]>([])
  const core = useRef<Group>(null)
  useFrame(({ clock }, dt) => {
    const speed = 0.15 + act.current * 0.85
    rings.current.forEach((r, i) => {
      if (!r) return
      r.rotation.x += dt * speed * (0.6 + i * 0.25)
      r.rotation.y += dt * speed * (0.4 - i * 0.18)
    })
    if (core.current) {
      core.current.rotation.y += dt * 0.6
      core.current.position.y = 8.2 + Math.sin(clock.elapsedTime * 1.1) * 0.35
    }
  })
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.3, 0]} material={M.metalDark} receiveShadow>
        <cylinderGeometry args={[3.6, 3.9, 0.6, 32]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return (
          <group key={i} position={[Math.sin(a) * 3, 0, Math.cos(a) * 3]} rotation={[0, a, 0]}>
            <mesh position={[0, 2.6, 0]} rotation={[0.18, 0, 0]} material={M.stone} castShadow>
              <boxGeometry args={[0.6, 5.2, 0.6]} />
            </mesh>
            <mesh position={[0, 2.6, 0.31]} rotation={[0.18, 0, 0]} material={pylonGlow}>
              <boxGeometry args={[0.12, 4.4, 0.04]} />
            </mesh>
          </group>
        )
      })}
      <group ref={core} position={[0, 8.2, 0]}>
        <mesh material={crystal} scale={[1, 1.6, 1]}>
          <octahedronGeometry args={[1.3, 0]} />
        </mesh>
      </group>
      {[3.0, 3.8, 4.6].map((r, i) => (
        <group key={r} position={[0, 8.2, 0]} ref={(el) => void (el && (rings.current[i] = el))}>
          <mesh material={M.gold}>
            <torusGeometry args={[r, 0.08, 6, 64]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function LabBlock({ x, z, y, rot, w = 7 }: { x: number; z: number; y: number; rot: number; w?: number }) {
  const win = useGlow('#ffd7a0', 0.2, 2, { delay: 0.35 })
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 1.2, 0]} material={M.stone} castShadow receiveShadow>
        <boxGeometry args={[w, 2.4, 3.2]} />
      </mesh>
      <mesh position={[0, 1.3, 1.62]} material={win}>
        <boxGeometry args={[w - 1, 0.5, 0.05]} />
      </mesh>
      <mesh position={[0, 2.55, 0]} material={M.metal} castShadow>
        <boxGeometry args={[w + 0.6, 0.25, 3.8]} />
      </mesh>
    </group>
  )
}

export function DiscoveryIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.discovery
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 202,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 2.4,
        detail,
        style: 'lush',
        stalactites: 5,
        flat: [
          { x: -10, z: -6, r: 4.2, h: 1.4 },
          { x: -17, z: 5, r: 3.6, h: 1.2 },
          { x: 11, z: -8, r: 5.6, h: 1.6 },
          { x: 3, z: 9, r: 7.2, h: 1.1 },
          { x: 15, z: 7, r: 4.4, h: 1.3 },
          { x: -6, z: 5, r: 4.2, h: 1.4 },
          { x: -3, z: 16, r: 3.4, h: 1.0 },
          { x: 3, z: -16, r: 4.5, h: 1.6 },
          { x: 19, z: -2, r: 2.8, h: 1.1, fall: 2 },
        ],
      }),
    [cfg, detail],
  )
  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} />
      <ResearchTower x={-10} z={-6} y={1.4} height={24} />
      <ResearchTower x={-17} z={5} y={1.2} height={14} scale={0.85} dishes />
      <Observatory x={11} z={-8} y={1.6} />
      <BioDome x={3} z={9} y={1.1} r={6.4} />
      <BioDome x={15} z={7} y={1.3} r={3.8} />
      <BioDome x={-3} z={16} y={1.0} r={2.9} />
      <Experiment x={-6} z={5} y={1.4} />
      <LabBlock x={3} z={-16} y={1.6} rot={0.1} />
      <Pool x={19} z={-2} y={1.1} r={2.2} />
      <Waterfall terrain={terrain} angle={Math.atan2(-2, 19)} width={2.6} length={78} />
      <Waterfall terrain={terrain} angle={2.1} width={3.2} length={86} />
      <Waterfall terrain={terrain} angle={4.3} width={1.8} length={64} mist={false} />
      <Forest
        terrain={terrain}
        count={Math.round(170 * trees)}
        conifer={0.28}
        bushes={Math.round(70 * trees)}
        rocks={24}
        palette="lush"
        autumn={0.07}
        minDist={1.9}
      />
    </IslandShell>
  )
}
