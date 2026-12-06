import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { ISLAND_MAP } from '@/config/world'
import { SPONSORS } from '@/data/sponsors'
import { createTerrain } from '../terrain/terrain'
import { IslandTerrain } from '../terrain/IslandTerrain'
import { Forest } from '../terrain/Vegetation'
import { Waterfall } from '../water/Water'
import { M } from '../materials'
import { useActivation, useGlow } from '../hooks'
import { Beam, BlinkLight, scaleUV } from '../parts'
import { billboardTexture, facadeTexture, sponsorPanelTexture, windowsTexture } from '../textures'
import { IslandShell } from './IslandShell'
import type { IslandProps } from './types'

const BASE_Y = 1.5

function useTowerMaterial(seed: number) {
  const act = useActivation()
  const mat = useMemo(
    () =>
      new MeshStandardMaterial({
        map: facadeTexture(),
        emissiveMap: windowsTexture(seed),
        emissive: '#ffffff',
        emissiveIntensity: 0.05,
        roughness: 0.16,
        metalness: 0.72,
        envMapIntensity: 1.4,
      }),
    [seed],
  )
  useFrame(() => {
    mat.emissiveIntensity = 0.05 + act.current * act.current * 2.4
  })
  return mat
}

function Tower({
  x,
  z,
  height,
  kind,
  w = 5,
  seed,
}: {
  x: number
  z: number
  height: number
  kind: 'box' | 'hex' | 'twist' | 'round' | 'stepped'
  w?: number
  seed: number
}) {
  const mat = useTowerMaterial(seed)
  const crown = useGlow('#ffb45e', 0.3, 3.2, { delay: 0.4 })
  const geo = useMemo(() => {
    if (kind === 'hex') return scaleUV(new CylinderGeometry(w * 0.72, w * 0.8, height, 6, 1), 6, height / 3.4)
    if (kind === 'round') return scaleUV(new CylinderGeometry(w * 0.58, w * 0.62, height, 24, 1), 8, height / 3.4)
    const g = new BoxGeometry(w, height, w, 1, kind === 'twist' ? 18 : 1, 1)
    if (kind === 'twist') {
      const p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i)
        const a = (y / height + 0.5) * 0.95
        const px = p.getX(i)
        const pz = p.getZ(i)
        p.setXYZ(i, px * Math.cos(a) - pz * Math.sin(a), y, px * Math.sin(a) + pz * Math.cos(a))
      }
      g.computeVertexNormals()
    }
    return scaleUV(g, w / 3.2, height / 3.4)
  }, [kind, height, w])

  if (kind === 'stepped') {
    const tiers = [
      [w * 1.2, height * 0.45],
      [w * 0.95, height * 0.32],
      [w * 0.7, height * 0.23],
    ]
    let y = BASE_Y
    return (
      <group position={[x, 0, z]}>
        {tiers.map(([tw, th], i) => {
          const cy = y + th / 2
          y += th
          return (
            <group key={i}>
              <mesh position={[0, cy, 0]} material={mat} castShadow receiveShadow>
                <boxGeometry args={[tw, th, tw]} />
              </mesh>
              <mesh position={[0, y + 0.12, 0]} material={M.stone}>
                <boxGeometry args={[tw + 0.5, 0.25, tw + 0.5]} />
              </mesh>
            </group>
          )
        })}
        <mesh position={[0, y + 0.6, 0]} material={crown}>
          <boxGeometry args={[w * 0.5, 0.5, w * 0.5]} />
        </mesh>
      </group>
    )
  }

  return (
    <group position={[x, BASE_Y, z]}>
      <mesh position={[0, height / 2, 0]} geometry={geo} material={mat} castShadow receiveShadow />
      {/* Stone podium and metal crown */}
      <mesh position={[0, 0.6, 0]} material={M.stone} castShadow receiveShadow>
        <boxGeometry args={[w * 1.5, 1.2, w * 1.5]} />
      </mesh>
      <mesh position={[0, height + 0.4, 0]} rotation={[0, kind === 'twist' ? 0.95 : 0, 0]} material={M.metal} castShadow>
        {kind === 'hex' || kind === 'round' ? (
          <cylinderGeometry args={[w * 0.6, w * 0.74, 0.8, kind === 'hex' ? 6 : 24]} />
        ) : (
          <boxGeometry args={[w * 0.86, 0.8, w * 0.86]} />
        )}
      </mesh>
      <mesh position={[0, height + 1.0, 0]} rotation={[0, kind === 'twist' ? 0.95 : 0, 0]} material={crown}>
        {kind === 'hex' || kind === 'round' ? (
          <cylinderGeometry args={[w * 0.52, w * 0.52, 0.35, kind === 'hex' ? 6 : 24]} />
        ) : (
          <boxGeometry args={[w * 0.7, 0.35, w * 0.7]} />
        )}
      </mesh>
      {/* Corner fins */}
      {kind === 'box' &&
        [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([sx, sz]) => (
          <mesh key={`${sx}${sz}`} position={[(sx * w) / 2, height / 2, (sz * w) / 2]} material={M.metal} castShadow>
            <boxGeometry args={[0.35, height + 0.6, 0.35]} />
          </mesh>
        ))}
      {kind === 'hex' && (
        <>
          <mesh position={[0, height + 5.4, 0]} material={M.metal}>
            <cylinderGeometry args={[0.08, 0.35, 9, 6]} />
          </mesh>
          <BlinkLight position={[0, height + 10.1, 0]} color="#ff7a45" />
        </>
      )}
    </group>
  )
}

function Skywalk({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const glow = useGlow('#74e4d2', 0.3, 2.8, { delay: 0.3 })
  const under: [number, number, number][] = [
    [from[0], from[1] - 0.72, from[2]],
    [to[0], to[1] - 0.72, to[2]],
  ]
  return (
    <group>
      <Beam from={from} to={to} box width={1.6} height={1.3} material={M.glassSolid} />
      <Beam from={under[0]} to={under[1]} box width={1.8} height={0.12} material={glow} />
    </group>
  )
}

function ExhibitionHall() {
  const vault = useMemo(() => new CylinderGeometry(4.6, 4.6, 16, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), [])
  const floor = useGlow('#ffd7a0', 0.2, 1.6, { delay: 0.2 })
  const ribs = Array.from({ length: 9 }, (_, i) => -7.6 + i * 1.9)
  return (
    <group position={[0, BASE_Y, 7]}>
      <mesh position={[0, 0.5, 0]} material={M.stone} castShadow receiveShadow>
        <boxGeometry args={[17.4, 1, 10.4]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floor}>
        <planeGeometry args={[15.6, 8.4]} />
      </mesh>
      <mesh geometry={vault} position={[0, 1, 0]} material={M.glass} renderOrder={4} />
      {ribs.map((x) => (
        <mesh key={x} position={[x, 1, 0]} rotation={[0, Math.PI / 2, 0]} material={M.metal} castShadow>
          <torusGeometry args={[4.65, 0.1, 6, 28, Math.PI]} />
        </mesh>
      ))}
      <mesh position={[0, 5.68, 0]} material={M.metal}>
        <boxGeometry args={[16.4, 0.18, 0.3]} />
      </mesh>
    </group>
  )
}

function DisplayPanel({ index, x, z, rot }: { index: number; x: number; z: number; rot: number }) {
  const act = useActivation()
  const tex = useMemo(() => sponsorPanelTexture(SPONSORS[index]), [index])
  const mat = useMemo(() => new MeshBasicMaterial({ map: tex, toneMapped: false }), [tex])
  const group = useRef<Group>(null)
  useFrame(() => {
    const d = index * 0.11
    const a = Math.min(1, Math.max(0, (act.current - 0.25 - d) / 0.35))
    const e = a * a * (3 - 2 * a)
    if (group.current) group.current.scale.set(1, 0.02 + e * 0.98, 1)
    const b = 0.35 + e * 1.0
    mat.color.setRGB(b, b, b)
  })
  return (
    <group position={[x, BASE_Y, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.2, 0]} material={M.metalDark} castShadow>
        <boxGeometry args={[2.8, 0.4, 1]} />
      </mesh>
      <group ref={group} position={[0, 0.4, 0]}>
        <mesh position={[0, 2.1, -0.08]} material={M.metalDark} castShadow>
          <boxGeometry args={[2.6, 4.2, 0.14]} />
        </mesh>
        <mesh position={[0, 2.1, 0.0]} material={mat}>
          <planeGeometry args={[2.4, 3.6]} />
        </mesh>
      </group>
    </group>
  )
}

function Billboard() {
  const textures = useMemo(() => [0, 1, 2, 3, 4].map((i) => billboardTexture(i)), [])
  const mat = useMemo(() => new MeshBasicMaterial({ map: textures[0], toneMapped: false }), [textures])
  const act = useActivation()
  const idx = useRef(0)
  useEffect(() => {
    const id = window.setInterval(() => {
      idx.current = (idx.current + 1) % textures.length
      mat.map = textures[idx.current]
      mat.needsUpdate = true
    }, 4200)
    return () => window.clearInterval(id)
  }, [mat, textures])
  useFrame(() => {
    const b = 0.3 + act.current * 1.1
    mat.color.setRGB(b, b, b)
  })
  return (
    <group position={[-1, BASE_Y + 31, -9.2]}>
      <mesh position={[0, 0, -0.12]} material={M.metalDark}>
        <boxGeometry args={[8.6, 4.5, 0.2]} />
      </mesh>
      <mesh material={mat}>
        <planeGeometry args={[8.2, 4.1]} />
      </mesh>
    </group>
  )
}

export function CommerceIsland({ detail, trees }: IslandProps) {
  const cfg = ISLAND_MAP.commerce
  const terrain = useMemo(
    () =>
      createTerrain({
        seed: 303,
        radius: cfg.radius,
        depth: cfg.depth,
        hill: 2.0,
        detail,
        style: 'stone',
        flat: [
          { x: -2, z: -6, r: 14, h: BASE_Y, fall: 4 },
          { x: 0, z: 7, r: 9, h: BASE_Y, fall: 3 },
          { x: 0, z: 16, r: 8.5, h: BASE_Y, fall: 3 },
        ],
      }),
    [cfg, detail],
  )
  const panels = [
    { x: -8.4, z: 15.2, rot: 0.32 },
    { x: -4.2, z: 17.4, rot: 0.16 },
    { x: 0, z: 18.2, rot: 0 },
    { x: 4.2, z: 17.4, rot: -0.16 },
    { x: 8.4, z: 15.2, rot: -0.32 },
  ]
  return (
    <IslandShell cfg={cfg}>
      <IslandTerrain terrain={terrain} />
      <Tower x={-9} z={-8} height={34} kind="box" w={6} seed={4} />
      <Tower x={-1} z={-13} height={44} kind="hex" w={5} seed={8} />
      <Tower x={8} z={-7} height={30} kind="twist" w={5} seed={12} />
      <Tower x={-15} z={3} height={22} kind="round" w={5.2} seed={16} />
      <Tower x={12} z={3} height={24} kind="stepped" w={4.6} seed={20} />
      <Skywalk from={[-6, 19, -10]} to={[-3.6, 19, -12]} />
      <Skywalk from={[1.5, 27, -11.5]} to={[5.6, 27, -8.4]} />
      <Skywalk from={[-13, 13, 1]} to={[-10, 13, -5]} />
      <Skywalk from={[9.4, 15, -4.6]} to={[11, 15, 0.6]} />
      <Billboard />
      <ExhibitionHall />
      {panels.map((p, i) => (
        <DisplayPanel key={i} index={i} {...p} />
      ))}
      <Waterfall terrain={terrain} angle={0.35} width={2.2} length={70} />
      <Waterfall terrain={terrain} angle={3.6} width={2.8} length={80} />
      <Forest
        terrain={terrain}
        count={Math.round(70 * trees)}
        conifer={0.35}
        bushes={Math.round(46 * trees)}
        rocks={12}
        fMin={0.45}
        palette="lush"
      />
    </IslandShell>
  )
}
