import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Group, MeshStandardMaterial, Vector3 } from 'three'
import { ISLAND_MAP } from '@/config/world'
import { createTerrain, type Terrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Waterfall } from '../water/Water'
import { M } from '../materials'
import { useGlow } from '../hooks'
import { BlinkLight } from '../parts'
import { latticeGeometry, ribbonGeometry, RopeBridge } from './shared'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

type PodKind = 'dome' | 'capsule' | 'tall'
const PODS: { kind: PodKind; x: number; z: number; s: number; rot: number }[] = [
  { kind: 'dome', x: -7, z: 6, s: 1.15, rot: 0.4 },
  { kind: 'capsule', x: -13, z: -2, s: 1, rot: 1.2 },
  { kind: 'tall', x: -4, z: -9, s: 1, rot: 0 },
  { kind: 'dome', x: 7, z: -9, s: 0.95, rot: -0.6 },
  { kind: 'capsule', x: 10, z: 7, s: 1, rot: -0.5 },
  { kind: 'dome', x: 16, z: 0, s: 0.8, rot: 2.1 },
  { kind: 'tall', x: 4, z: 14, s: 0.85, rot: 0.3 },
  { kind: 'capsule', x: -10, z: 14, s: 0.9, rot: 0.8 },
  { kind: 'dome', x: -18, z: 8, s: 0.75, rot: 1.6 },
]
const PLAZA = { x: 1, z: 3 }

const podWhite = new MeshStandardMaterial({ color: '#f1ebe0', roughness: 0.55, metalness: 0.1 })

function Pod({ kind, s, rot, y, x, z, phase }: { kind: PodKind; s: number; rot: number; y: number; x: number; z: number; phase: number }) {
  const win = useGlow('#ffc77f', 0.45, 2.6, { flicker: 0.04, phase, delay: (phase % 5) * 0.08 })
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0]} scale={s}>
      {kind === 'dome' && (
        <>
          <mesh material={podWhite} castShadow receiveShadow>
            <sphereGeometry args={[2.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} material={win}>
            <torusGeometry args={[2.08, 0.12, 4, 40]} />
          </mesh>
          <mesh position={[0, 0.7, 2.05]} material={M.metalDark}>
            <boxGeometry args={[0.9, 1.4, 0.6]} />
          </mesh>
          <mesh position={[0, 2.3, 0]} material={M.metal}>
            <cylinderGeometry args={[0.35, 0.45, 0.3, 12]} />
          </mesh>
        </>
      )}
      {kind === 'capsule' && (
        <>
          <mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} material={podWhite} castShadow>
            <capsuleGeometry args={[1.25, 2.6, 6, 16]} />
          </mesh>
          {[-1.2, 0, 1.2].map((px) => (
            <mesh key={px} position={[px, 2.0, 1.2]} material={win}>
              <circleGeometry args={[0.32, 16]} />
            </mesh>
          ))}
          {[-1.3, 1.3].map((px) => (
            <mesh key={px} position={[px, 0.4, 0]} material={M.metalDark}>
              <cylinderGeometry args={[0.12, 0.16, 1.0, 6]} />
            </mesh>
          ))}
        </>
      )}
      {kind === 'tall' && (
        <>
          <mesh position={[0, 2.6, 0]} material={podWhite} castShadow>
            <cylinderGeometry args={[1.25, 1.45, 5.2, 16]} />
          </mesh>
          <mesh position={[0, 5.2, 0]} material={M.metal} castShadow>
            <sphereGeometry args={[1.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, 2.8, 0]} material={win}>
            <cylinderGeometry args={[1.32, 1.36, 0.35, 16, 1, true]} />
          </mesh>
          <mesh position={[0, 4.2, 0]} material={win}>
            <cylinderGeometry args={[1.27, 1.3, 0.3, 16, 1, true]} />
          </mesh>
        </>
      )}
    </group>
  )
}

function CommTower({ x, z, y, height, dish = true }: { x: number; z: number; y: number; height: number; dish?: boolean }) {
  const geo = useMemo(() => latticeGeometry(height), [height])
  return (
    <group position={[x, y, z]}>
      <mesh geometry={geo} material={M.metal} castShadow />
      {dish && (
        <mesh position={[0.6, height * 0.78, 0.6]} rotation={[0.9, 0.7, 0]} material={M.stone}>
          <sphereGeometry args={[1.6, 20, 8, 0, Math.PI * 2, 0, Math.PI / 3.2]} />
        </mesh>
      )}
      <mesh position={[0, height + 1.6, 0]} material={M.metal}>
        <cylinderGeometry args={[0.04, 0.08, 3.2, 5]} />
      </mesh>
      <BlinkLight position={[0, height + 3.3, 0]} color="#ff6a3d" phase={x} />
      <BlinkLight position={[0, height * 0.55, 0]} color="#ffb45e" size={0.2} phase={x + 1.5} speed={1.6} />
    </group>
  )
}

function Plaza({ terrain }: { terrain: Terrain }) {
  const hearth = useGlow('#ff9a4a', 2.2, 5.5, { flicker: 0.18, speed: 7 })
  const inlay = useGlow('#74e4d2', 0.25, 2.2, { delay: 0.2 })
  const y = terrain.heightAt(PLAZA.x, PLAZA.z)
  return (
    <group position={[PLAZA.x, y, PLAZA.z]}>
      <mesh position={[0, 0.08, 0]} material={M.stone} receiveShadow>
        <cylinderGeometry args={[5.6, 5.8, 0.18, 48]} />
      </mesh>
      <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]} material={inlay}>
        <ringGeometry args={[4.9, 5.0, 64]} />
      </mesh>
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.stoneWarm} castShadow>
        <torusGeometry args={[3.5, 0.32, 8, 48, Math.PI * 1.65]} />
      </mesh>
      <mesh position={[0, 0.4, 0]} material={M.basalt}>
        <cylinderGeometry args={[0.9, 1.1, 0.5, 16]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={hearth}>
        <icosahedronGeometry args={[0.55, 1]} />
      </mesh>
    </group>
  )
}

function Drones({ curves, count }: { curves: CatmullRomCurve3[]; count: number }) {
  const refs = useRef<(Group | null)[]>([])
  const light = useGlow('#74e4d2', 2.5, 5)
  const tmp = useMemo(() => new Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const c = curves[i % curves.length]
      const u = (t * (0.018 + (i % 3) * 0.006) + i * 0.37) % 1
      c.getPointAt(u, g.position)
      c.getPointAt((u + 0.01) % 1, tmp)
      g.lookAt(tmp)
      g.position.y += Math.sin(t * 2 + i) * 0.15
    })
  })
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(el) => void (refs.current[i] = el)}>
          <mesh material={M.hull} scale={[0.5, 0.22, 0.75]}>
            <sphereGeometry args={[1, 12, 8]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.62, 0.08, 0]} material={M.metalDark}>
              <cylinderGeometry args={[0.34, 0.34, 0.05, 12]} />
            </mesh>
          ))}
          <mesh position={[0, -0.1, -0.7]} material={light}>
            <sphereGeometry args={[0.1, 8, 6]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function Islet({ seed, position, radius, detail, trees, podKind }: { seed: number; position: Vector3; radius: number; detail: number; trees: number; podKind: PodKind }) {
  const terrain = useMemo(
    () => createTerrain({ seed, radius, depth: radius * 2.1, hill: 0.8, detail: detail * 0.6, stalactites: 2, flat: [{ x: 0, z: 0, r: 2.6, h: 0.6 }] }),
    [seed, radius, detail],
  )
  return (
    <group position={position}>
      <IslandTerrain terrain={terrain} />
      <Pod kind={podKind} s={0.8} rot={seed} x={0} y={0.6} z={0} phase={seed} />
      <Forest terrain={terrain} count={Math.round(14 * trees)} conifer={0.4} bushes={6} fMin={0.35} palette="lush" />
      <Waterfall terrain={terrain} angle={seed % 6} width={1.2} length={36} mist={false} />
    </group>
  )
}

export function CommunityIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.community
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 505,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 1.6,
        detail,
        style: 'lush',
        flat: [
          { x: PLAZA.x, z: PLAZA.z, r: 6.2, h: 0.8, fall: 3 },
          ...PODS.map((p) => ({ x: p.x, z: p.z, r: 2.8 * p.s, h: 0.9, fall: 2.5 })),
          { x: -12, z: -10, r: 2.4, h: 1.1 },
          { x: 14, z: -7, r: 2.2, h: 1.1 },
        ],
      }),
    [cfg, detail],
  )

  const paths = useMemo(() => {
    return PODS.map((p, i) => {
      const mx = (PLAZA.x + p.x) / 2 + Math.sin(i * 2.3) * 2.2
      const mz = (PLAZA.z + p.z) / 2 + Math.cos(i * 1.7) * 2.2
      return ribbonGeometry(terrain, [[PLAZA.x, PLAZA.z], [mx, mz], [p.x, p.z]], 1.05, 0.06, 24).geometry
    })
  }, [terrain])

  const islets = useMemo(
    () => [
      { seed: 61, position: new Vector3(-42, -5, 10), radius: 7.5, podKind: 'dome' as PodKind },
      { seed: 67, position: new Vector3(36, -8, 20), radius: 6.5, podKind: 'capsule' as PodKind },
    ],
    [],
  )
  const bridges = useMemo(
    () =>
      islets.map((isl) => {
        const ang = Math.atan2(isl.position.z, isl.position.x)
        const r = terrain.radiusAt(ang) * 0.96
        const ax = Math.cos(ang) * r
        const az = Math.sin(ang) * r
        const a = new Vector3(ax, terrain.heightAt(ax, az) + 0.1, az)
        const back = ang + Math.PI
        const b = isl.position.clone().add(new Vector3(Math.cos(back) * isl.radius * 0.85, 0.6, Math.sin(back) * isl.radius * 0.85))
        return { a, b }
      }),
    [terrain, islets],
  )

  const droneCurves = useMemo(() => {
    const lift = (x: number, z: number, h: number) => new Vector3(x, terrain.heightAt(x, z) + h, z)
    return [
      new CatmullRomCurve3([lift(-7, 6, 6), lift(-4, -9, 9), lift(7, -9, 7), lift(16, 0, 6), lift(10, 7, 8), lift(1, 3, 10)], true),
      new CatmullRomCurve3([lift(-13, -2, 7), lift(-18, 8, 5), lift(-10, 14, 8), lift(4, 14, 9), lift(1, 3, 6)], true),
      new CatmullRomCurve3([lift(-12, -10, 14), lift(14, -7, 12), lift(10, 12, 10), lift(-14, 10, 11)], true),
    ]
  }, [terrain])

  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} />
      <Plaza terrain={terrain} />
      {PODS.map((p, i) => (
        <Pod key={i} {...p} y={0.9} phase={i * 1.3} />
      ))}
      {paths.map((g, i) => (
        <mesh key={i} geometry={g} material={M.stoneWarm} receiveShadow />
      ))}
      <CommTower x={-12} z={-10} y={1.1} height={20} />
      <CommTower x={14} z={-7} y={1.1} height={15} dish={false} />
      <Drones curves={droneCurves} count={6} />
      {islets.map((isl) => (
        <Islet key={isl.seed} {...isl} detail={detail} trees={trees} />
      ))}
      {bridges.map((b, i) => (
        <RopeBridge key={i} a={b.a} b={b.b} sag={1.8} />
      ))}
      <Waterfall terrain={terrain} angle={1.25} width={3} length={74} />
      <Waterfall terrain={terrain} angle={3.9} width={2.2} length={64} mist={false} />
      <Forest
        terrain={terrain}
        count={Math.round(110 * trees)}
        conifer={0.25}
        bushes={Math.round(60 * trees)}
        rocks={18}
        palette="lush"
        autumn={0.12}
        avoid={PODS.map((p) => ({ x: p.x, z: p.z, r: 3.4 * p.s })).concat([{ x: PLAZA.x, z: PLAZA.z, r: 6.6 }])}
      />
    </IslandShell>
  )
}
