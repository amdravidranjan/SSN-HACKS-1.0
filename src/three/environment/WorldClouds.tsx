import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ISLANDS } from '@/config/world'
import { mulberry32, rrange } from '@/lib/random'
import { journeyPose, makePose } from '@/world/journeyPath'
import { runtime } from '@/world/runtime'
import { CloudLayer, type Puff } from './CloudLayer'
import { CLOUD_SEA_Y } from './CloudSea'

function nearIsland(x: number, y: number, z: number, pad: number) {
  for (const i of ISLANDS) {
    const dx = x - i.position[0]
    const dz = z - i.position[2]
    const h = Math.hypot(dx, dz)
    if (h < i.radius + pad && y > i.position[1] - i.depth - 10 && y < i.position[1] + 40) return true
  }
  return false
}

export function WorldClouds({ density = 1 }: { density?: number }) {
  const { sea, mid, high, intro, under, passage } = useMemo(() => {
    const rnd = mulberry32(7)
    const sea: Puff[] = []
    const seaCount = Math.round(300 * density)
    for (let i = 0; i < seaCount; i++) {
      const r = Math.pow(rnd(), 0.75) * 1900
      const a = rnd() * Math.PI * 2
      sea.push({
        pos: [Math.sin(a) * r, CLOUD_SEA_Y + rrange(rnd, -2, 22), Math.cos(a) * r],
        scale: rrange(rnd, 90, 230),
        squash: rrange(rnd, 0.42, 0.6),
        seed: rnd(),
      })
    }

    const mid: Puff[] = []
    const midCount = Math.round(80 * density)
    let guard = 0
    while (mid.length < midCount && guard++ < 2000) {
      const r = rrange(rnd, 70, 640)
      const a = rnd() * Math.PI * 2
      const x = Math.sin(a) * r
      const z = Math.cos(a) * r
      const y = rrange(rnd, -38, 46)
      if (nearIsland(x, y, z, 26)) continue
      mid.push({ pos: [x, y, z], scale: rrange(rnd, 28, 74), squash: rrange(rnd, 0.5, 0.7), seed: rnd() })
    }

    const high: Puff[] = []
    for (let i = 0; i < Math.round(34 * density); i++) {
      const r = rrange(rnd, 700, 1700)
      const a = rnd() * Math.PI * 2
      high.push({
        pos: [Math.sin(a) * r, rrange(rnd, 140, 320), Math.cos(a) * r],
        scale: rrange(rnd, 220, 420),
        squash: rrange(rnd, 0.25, 0.4),
        seed: rnd(),
      })
    }

    // A dense bank around the opening shot: the camera rises through it.
    const intro: Puff[] = []
    for (let i = 0; i < Math.round(48 * Math.max(0.6, density)); i++) {
      intro.push({
        pos: [rrange(rnd, -150, 150), rrange(rnd, -58, 14), rrange(rnd, 470, 780)],
        scale: rrange(rnd, 40, 120),
        squash: rrange(rnd, 0.5, 0.75),
        seed: rnd(),
      })
    }

    // Wisps clinging to the tips of each island.
    const under: Puff[] = []
    for (const isl of ISLANDS) {
      for (let k = 0; k < 3; k++) {
        under.push({
          pos: [
            isl.position[0] + rrange(rnd, -isl.radius, isl.radius) * 0.6,
            isl.position[1] - isl.depth * rrange(rnd, 0.65, 1.05),
            isl.position[2] + rrange(rnd, -isl.radius, isl.radius) * 0.6,
          ],
          scale: isl.radius * rrange(rnd, 1.2, 2.0),
          squash: 0.5,
          seed: rnd(),
        })
      }
    }

    // Cloud banks the journey camera flies through between scenes.
    const passage: Puff[] = []
    const pose = makePose()
    for (const p of [0.125, 0.36, 0.445, 0.548, 0.648, 0.748, 0.846, 0.925]) {
      journeyPose(p, 1.7, pose)
      for (let k = 0; k < 5; k++) {
        passage.push({
          pos: [pose.pos.x + rrange(rnd, -22, 22), pose.pos.y + rrange(rnd, -10, 6), pose.pos.z + rrange(rnd, -22, 22)],
          scale: rrange(rnd, 26, 52),
          squash: 0.6,
          seed: rnd(),
        })
      }
    }
    return { sea, mid, high, intro, under, passage }
  }, [density])

  // Clouds that sweep past during island-to-island flights.
  const transitionOpacity = useRef(0)
  const transitionPuffs = useMemo<Puff[]>(
    () => Array.from({ length: 12 }, (_, i) => ({ pos: [0, -9999, 0], scale: 34 + (i % 4) * 9, squash: 0.62, seed: (i * 0.37) % 1 })),
    [],
  )
  useFrame((_, dt) => {
    const target = runtime.transitionActive ? Math.sin(Math.PI * Math.min(1, runtime.transitionT)) : 0
    transitionOpacity.current += (target - transitionOpacity.current) * Math.min(1, dt * 6)
  })

  return (
    <group>
      <CloudLayer puffs={high} drift={1.2} opacity={0.55} renderOrder={1} />
      <CloudLayer puffs={sea} drift={2.2} wrap={1900} opacity={0.95} renderOrder={2} />
      <CloudLayer puffs={under} opacity={0.7} renderOrder={3} />
      <CloudLayer puffs={mid} drift={0.9} opacity={0.82} renderOrder={4} />
      <CloudLayer puffs={passage} drift={0.25} opacity={0.75} renderOrder={5} />
      <CloudLayer puffs={intro} drift={0.4} opacity={0.92} renderOrder={6} />
      <CloudLayer
        puffs={transitionPuffs}
        renderOrder={7}
        opacityRef={transitionOpacity}
        dynamic={(pos, scales) => {
          const list = runtime.transitionClouds
          if (!runtime.transitionActive || list.length === 0) return 0
          const n = Math.min(list.length, transitionPuffs.length)
          for (let i = 0; i < n; i++) {
            pos[i * 3] = list[i].x
            pos[i * 3 + 1] = list[i].y
            pos[i * 3 + 2] = list[i].z
            scales[i * 2] = transitionPuffs[i].scale
            scales[i * 2 + 1] = transitionPuffs[i].scale * 0.62
          }
          return n
        }}
      />
    </group>
  )
}
