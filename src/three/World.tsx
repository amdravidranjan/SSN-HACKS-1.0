import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, Sparkles } from '@react-three/drei'
import { Group, Mesh, ShaderMaterial, type Material, type Object3D } from 'three'
import { INTRO_POSE } from '@/config/journey'
import { QUALITY, type QualityProfile } from '@/config/quality'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'
import { tapEmptySpace } from '@/world/navigation'
import { Sky } from './environment/Sky'
import { CloudSea } from './environment/CloudSea'
import { Mountains } from './environment/Mountains'
import { WorldClouds } from './environment/WorldClouds'
import { Lighting } from './environment/Lighting'
import { CameraRig } from './camera/CameraRig'

// Post-processing is a large dependency and is off on the 'lite' tier (phones), so it is only
// downloaded when a quality profile actually enables it.
const Effects = lazy(() => import('./Effects').then((m) => ({ default: m.Effects })))
import { ArrivalIsland } from './islands/ArrivalIsland'
import { DiscoveryIsland } from './islands/DiscoveryIsland'
import { CommerceIsland } from './islands/CommerceIsland'
import { ArenaIsland } from './islands/ArenaIsland'
import { CommunityIsland } from './islands/CommunityIsland'
import { FrontierIsland } from './islands/FrontierIsland'
import { SummitIsland } from './islands/SummitIsland'
import { Bridges, EnergyRoutes } from './connections/Connections'
import { ArrivalVessel, Islets, Platforms, Vessels } from './connections/Traffic'

const STEPS = ['summit', 'arrival', 'discovery', 'commerce', 'arena', 'community', 'frontier', 'connections', 'traffic', 'islets'] as const

function hasNoShadowAncestor(o: Object3D | null): boolean {
  while (o) {
    if (o.userData?.noShadow) return true
    o = o.parent
  }
  return false
}

function ShadowSetup({ enabled, ready }: { enabled: boolean; ready: boolean }) {
  const { scene } = useThree()
  useEffect(() => {
    if (!ready) return
    scene.traverse((o) => {
      const m = o as Mesh
      if (!m.isMesh) return
      const mat = m.material as Material | Material[]
      const mats = Array.isArray(mat) ? mat : [mat]
      const eligible = enabled && !hasNoShadowAncestor(m) && !mats.some((x) => x.transparent || x instanceof ShaderMaterial)
      const basic = mats.some((x) => x.type === 'MeshBasicMaterial')
      m.castShadow = eligible && !basic
      m.receiveShadow = eligible && !basic
    })
  }, [scene, enabled, ready])
  return null
}

function FollowMotes() {
  const g = useRef<Group>(null)
  useFrame(() => {
    if (g.current) g.current.position.copy(runtime.camTarget).lerp(runtime.camPos, 0.55)
  })
  return (
    <group ref={g}>
      <Sparkles count={80} scale={[110, 50, 110]} size={3.2} speed={0.22} opacity={0.55} color="#ffdcab" noise={0.8} />
    </group>
  )
}

function Scene({ q }: { q: QualityProfile }) {
  const [step, setStep] = useState(0)
  const { gl, scene, camera } = useThree()
  const fontsReady = useWorld((s) => s.fontsReady)
  const ready = step >= STEPS.length

  useEffect(() => {
    // Island signage is painted with the brand fonts; don't build islands before they load.
    if (!fontsReady) return
    useWorld.getState().set({ loadProgress: step / STEPS.length })
    if (ready) {
      // Warm up shader programs so the first fly-past doesn't hitch.
      try {
        gl.compile(scene, camera)
      } catch {
        /* noop */
      }
      const id = window.setTimeout(() => useWorld.getState().set({ worldReady: true }), 100)
      return () => window.clearTimeout(id)
    }
    let raf2 = 0
    const raf = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setStep((s) => s + 1))
    })
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(raf2)
    }
  }, [step, ready, fontsReady, gl, scene, camera])

  const on = (name: (typeof STEPS)[number]) => step > STEPS.indexOf(name)
  const props = { detail: q.detail, trees: q.trees }

  return (
    <>
      <Lighting shadows={q.shadows} />
      <Sky />
      <Mountains />
      <CloudSea />
      <WorldClouds density={q.clouds} />
      <CameraRig />
      {on('summit') && <SummitIsland {...props} />}
      {on('arrival') && <ArrivalIsland {...props} />}
      {on('discovery') && <DiscoveryIsland {...props} />}
      {on('commerce') && <CommerceIsland {...props} />}
      {on('arena') && <ArenaIsland {...props} />}
      {on('community') && <CommunityIsland {...props} />}
      {on('frontier') && <FrontierIsland {...props} />}
      {on('connections') && (
        <>
          <EnergyRoutes />
          <Bridges />
          <Platforms />
        </>
      )}
      {on('traffic') && (
        <>
          <Vessels density={q.vessels} />
          <ArrivalVessel />
        </>
      )}
      {on('islets') && <Islets density={q.islets} />}
      {q.sparkles && <FollowMotes />}
      <ShadowSetup enabled={q.shadows} ready={ready} />
      {q.post && (
        <Suspense fallback={null}>
          <Effects smaa={q.smaa} />
        </Suspense>
      )}
    </>
  )
}

export function World() {
  const quality = useWorld((s) => s.quality)
  const qualityAuto = useWorld((s) => s.qualityAuto)
  const q = QUALITY[quality]
  const downAt = useRef<{ x: number; y: number } | null>(null)
  return (
    <Canvas
      dpr={q.dpr}
      shadows={q.shadows}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 52, near: 1, far: 9000, position: INTRO_POSE.pos.toArray() }}
      onCreated={({ gl }) => {
        gl.setClearColor('#0a0b0c')
      }}
      onPointerDown={(e) => {
        downAt.current = { x: e.clientX, y: e.clientY }
      }}
      /* A click/tap that hit no island. Ignore drags (looking around ends in a click event too). */
      onPointerMissed={(e) => {
        const d = downAt.current
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) tapEmptySpace()
      }}
    >
      <PerformanceMonitor
        flipflops={2}
        onDecline={() => {
          if (!qualityAuto) return
          const s = useWorld.getState()
          const next = s.quality === 'high' ? 'balanced' : s.quality === 'balanced' ? 'lite' : null
          if (next && s.worldReady) {
            s.set({ quality: next })
            s.showToast(`Quality adjusted to ${next} for smoother motion`)
          }
        }}
      />
      <Suspense fallback={null}>
        <Scene q={q} />
      </Suspense>
    </Canvas>
  )
}
