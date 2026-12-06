import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, TorusGeometry } from 'three'
import { ISLAND_MAP } from '@/config/world'
import { createTerrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Pool, Waterfall } from '../water/Water'
import { M } from '../materials'
import { useGlow } from '../hooks'
import { arcSlab, Beam, BlinkLight } from '../parts'
import { padGlowTexture, padTexture } from '../textures'
import { textGeometry } from '../text3d'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

const ARC_START = Math.PI / 2 - 1.1
const ARC_LEN = 2.2

function Terminal() {
  const inner = useGlow('#ffc98a', 0.25, 1.15, { delay: 0.1 })
  const edge = useGlow('#74e4d2', 0.4, 3.2, { delay: 0.2 })
  const base = useMemo(() => arcSlab(7.2, 11.4, ARC_START, ARC_LEN, 0.6), [])
  const roof = useMemo(() => arcSlab(7.6, 12.0, ARC_START - 0.05, ARC_LEN + 0.1, 0.5), [])
  const edgeGeo = useMemo(() => new TorusGeometry(12.0, 0.08, 4, 72, ARC_LEN + 0.1).rotateZ(ARC_START - 0.05).rotateX(-Math.PI / 2), [])
  const columns = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = ARC_START + (i / 8) * ARC_LEN
        return [Math.cos(a) * 11.4, Math.sin(a) * -11.4] as const
      }),
    [],
  )
  return (
    <group position={[0, 0.9, -3]}>
      <mesh geometry={base} material={M.stone} castShadow receiveShadow />
      {/* Warm interior seen through the glass. */}
      <mesh position={[0, 2.9, 0]} material={inner}>
        <cylinderGeometry args={[9.4, 9.4, 4.2, 48, 1, true, Math.PI - 1.05, 2.1]} />
      </mesh>
      <mesh position={[0, 3.0, 0]} material={M.glass}>
        <cylinderGeometry args={[10.6, 10.6, 4.6, 48, 1, true, Math.PI - 1.08, 2.16]} />
      </mesh>
      {columns.map(([x, z], i) => (
        <mesh key={i} position={[x, 3.0, z]} material={M.metal} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 4.8, 8]} />
        </mesh>
      ))}
      <mesh geometry={roof} position={[0, 5.3, 0]} material={M.stone} castShadow />
      <mesh geometry={edgeGeo} position={[0, 5.55, 0]} material={edge} />
      {/* Rooftop antenna */}
      <mesh position={[0, 7.8, -11]} material={M.metal}>
        <cylinderGeometry args={[0.06, 0.1, 4.6, 6]} />
      </mesh>
      <BlinkLight position={[0, 10.2, -11]} />
    </group>
  )
}

function LandingPad() {
  const padTex = useMemo(() => padTexture(), [])
  const glowTex = useMemo(() => padGlowTexture(), [])
  const glow = useGlow('#74e4d2', 0.35, 2.4, { additive: true, map: glowTex, delay: 0.15 })
  const rim = useGlow('#74e4d2', 0.6, 3.5)
  const dock = useGlow('#ffb45e', 0.6, 4, { flicker: 0.25, speed: 3 })
  return (
    <group position={[11, 1.25, 15]}>
      <mesh material={M.metalDark} castShadow receiveShadow>
        <cylinderGeometry args={[9.2, 8.6, 0.8, 64]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.41, 0]} receiveShadow>
        <circleGeometry args={[8.9, 64]} />
        <meshStandardMaterial map={padTex} roughness={0.45} metalness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.43, 0]} material={glow} renderOrder={10}>
        <circleGeometry args={[8.9, 64]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.42, 0]} material={rim}>
        <torusGeometry args={[9.15, 0.09, 4, 96]} />
      </mesh>
      {/* Cantilever struts back into the cliff */}
      <Beam from={[-5, -0.3, -5]} to={[-7, -10, -9]} radius={0.35} material={M.metalDark} />
      <Beam from={[2, -0.3, -7]} to={[-3, -12, -12]} radius={0.35} material={M.metalDark} />
      <Beam from={[5, -0.3, -2]} to={[-1, -10, -8]} radius={0.35} material={M.metalDark} />
      {/* Docking gantry */}
      <mesh position={[6.6, 3.6, -3.2]} material={M.metal} castShadow>
        <boxGeometry args={[0.5, 7.2, 0.5]} />
      </mesh>
      <Beam from={[6.6, 7, -3.2]} to={[1.8, 6.2, -0.8]} box width={0.4} height={0.4} material={M.metal} />
      <mesh position={[1.6, 6.1, -0.7]} material={dock}>
        <boxGeometry args={[0.9, 0.25, 0.9]} />
      </mesh>
      <BlinkLight position={[6.6, 7.5, -3.2]} color="#ffb45e" phase={1.2} />
    </group>
  )
}

function Monument() {
  const letters = useMemo(() => textGeometry('SSN HACKS', 1.55, 0.6), [])
  const version = useMemo(() => textGeometry('1.0', 1.3, 0.3, false), [])
  const core = useGlow('#ffb45e', 1.8, 6.5, { flicker: 0.12, speed: 1.4 })
  const versionMat = useGlow('#ffb45e', 0.8, 4.2)
  const strip = useGlow('#74e4d2', 0.4, 3)
  const ring = useRef<Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (ring.current) {
      ring.current.rotation.y = t * 0.35
      ring.current.rotation.x = Math.sin(t * 0.3) * 0.25
      ring.current.position.y = 13.5 + Math.sin(t * 0.8) * 0.3
    }
  })
  return (
    <group position={[-3, 0.9, 2]}>
      {/* Plinth */}
      <mesh position={[0, 0.55, 1.2]} material={M.stone} castShadow receiveShadow>
        <boxGeometry args={[15.2, 1.1, 2.8]} />
      </mesh>
      <mesh position={[0, 0.2, 2.9]} material={M.stoneWarm} receiveShadow>
        <boxGeometry args={[15.8, 0.4, 0.9]} />
      </mesh>
      <mesh position={[0, 1.12, 2.62]} material={strip}>
        <boxGeometry args={[14.6, 0.05, 0.05]} />
      </mesh>
      <mesh geometry={letters} position={[0, 1.1, 1.3]} material={[M.stone, M.gold]} castShadow />
      {/* Obelisk */}
      <mesh position={[-0.4, 8.6, -2.2]} rotation={[0, Math.PI / 4, 0]} material={M.stone} castShadow>
        <cylinderGeometry args={[0.6, 1.7, 17, 4]} />
      </mesh>
      <mesh position={[-0.4, 17.9, -2.2]} rotation={[0, Math.PI / 4, 0]} material={M.gold}>
        <coneGeometry args={[0.85, 1.8, 4]} />
      </mesh>
      <mesh geometry={version} position={[-0.4, 4.2, -0.95]} material={versionMat} />
      <group ref={ring} position={[-0.4, 13.5, -2.2]}>
        <mesh material={M.gold}>
          <torusGeometry args={[2.7, 0.15, 10, 64]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={M.gold}>
          <torusGeometry args={[2.1, 0.08, 8, 48]} />
        </mesh>
      </group>
      <mesh position={[-0.4, 13.5, -2.2]} material={core}>
        <icosahedronGeometry args={[0.75, 1]} />
      </mesh>
      {/* Plaza lamps */}
      {[-9, -5, 5, 9].map((x, i) => (
        <group key={x} position={[x, 0, 5.6]}>
          <mesh position={[0, 1.2, 0]} material={M.metalDark}>
            <cylinderGeometry args={[0.06, 0.09, 2.4, 6]} />
          </mesh>
          <Lamp phase={i} />
        </group>
      ))}
    </group>
  )
}

function Lamp({ phase }: { phase: number }) {
  const m = useGlow('#ffcf8f', 0.6, 3.2, { flicker: 0.05, phase, delay: 0.05 * phase })
  return (
    <mesh position={[0, 2.5, 0]} material={m}>
      <sphereGeometry args={[0.18, 10, 8]} />
    </mesh>
  )
}

export function ArrivalIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.arrival
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 101,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 1.5,
        detail,
        edgeNoise: 0.1,
        style: 'stone',
        flat: [
          { x: 11, z: 15, r: 5, h: 0.8 },
          { x: -3, z: 3, r: 8.5, h: 0.9, fall: 3 },
          { x: 0, z: -9, r: 10.5, h: 0.9, fall: 3 },
          { x: -13, z: 7, r: 2.8, h: 0.6, fall: 2 },
        ],
      }),
    [cfg, detail],
  )
  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} />
      <LandingPad />
      <Terminal />
      <Monument />
      <Pool x={-13} z={7} y={0.6} r={2.3} />
      <Waterfall terrain={terrain} angle={Math.atan2(7, -13)} width={2.4} length={62} />
      <Forest
        terrain={terrain}
        count={Math.round(64 * trees)}
        conifer={0.3}
        bushes={Math.round(34 * trees)}
        rocks={14}
        palette="lush"
        avoid={[
          { x: 11, z: 15, r: 10 },
          { x: -3, z: 3, r: 9 },
          { x: 0, z: -9, r: 12.5 },
          { x: 0, z: 15, r: 6.5 },
        ]}
      />
    </IslandShell>
  )
}
