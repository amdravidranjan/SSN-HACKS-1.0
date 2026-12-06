import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { AdditiveBlending, Color, Group, MeshBasicMaterial, Vector3, type ShaderMaterial } from 'three'
import type { IslandConfig } from '@/config/world'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'
import { selectIsland, openIsland } from '@/world/navigation'
import { damp, smoothstep } from '@/lib/math'
import { ActivationContext } from '../hooks'
import { makeBeamMaterial } from '../parts'

function Marker({ cfg }: { cfg: IslandConfig }) {
  const visible = useWorld(
    (s) =>
      s.markersVisible &&
      !s.panel &&
      s.mode !== 'intro' &&
      (s.mode === 'explore' ? !(s.focus === cfg.id && s.arrived) : s.chapter === 'opens'),
  )
  const hovered = useWorld((s) => s.hovered === cfg.id || s.travelTarget === cfg.id)
  const travelling = useWorld((s) => s.travelTarget === cfg.id)
  return (
    <div
      className="pointer-events-none flex flex-col items-center transition-all duration-700 ease-[var(--ease-world)]"
      style={{ opacity: visible ? 1 : 0, transform: `translateY(${visible ? 0 : 10}px)` }}
    >
      <button
        type="button"
        onClick={() => selectIsland(cfg.id)}
        onPointerEnter={() => useWorld.getState().setHovered(cfg.id)}
        onPointerLeave={() => useWorld.getState().setHovered(null)}
        className={`group flex items-center gap-2.5 whitespace-nowrap rounded-full py-1.5 pr-4 pl-1.5 text-left transition-all duration-500 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        } ${hovered ? 'glass bg-black/50' : 'glass-soft'}`}
      >
        <span
          className={`grid size-7 place-items-center rounded-full border font-mono text-[10px] transition-colors ${
            hovered ? 'border-amber bg-amber text-ink' : 'border-ivory/25 text-ivory/80'
          }`}
        >
          {cfg.code}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ivory uppercase">{cfg.short}</span>
          {/* Plain meaning always visible on sm+ so newcomers don't have to hover to decode the island. */}
          <span
            className={`hidden font-mono text-[9px] tracking-[0.14em] uppercase transition-colors duration-500 sm:block ${hovered ? 'text-amber' : 'text-ivory/60'}`}
          >
            {travelling ? 'Travelling…' : cfg.plain}
          </span>
        </span>
      </button>
      <span className={`mt-1 h-8 w-px transition-colors ${hovered ? 'bg-amber/80' : 'bg-ivory/30'}`} />
      <span className={`size-1.5 rounded-full ${hovered ? 'bg-amber' : 'bg-ivory/70'}`} />
    </div>
  )
}

function Hotspots({ cfg }: { cfg: IslandConfig }) {
  const show = useWorld(
    (s) =>
      !s.panel &&
      ((s.mode === 'explore' && s.focus === cfg.id && s.arrived) || (s.mode === 'journey' && s.chapter === cfg.id && s.introComplete)),
  )
  if (!show) return null
  return (
    <>
      {cfg.hotspots.map((h, i) => (
        <Html key={h.id} position={h.position} center zIndexRange={[40, 20]} style={{ pointerEvents: 'none' }}>
          <button
            type="button"
            onClick={() => openIsland(cfg.id, h.tab)}
            aria-label={h.label}
            /* Phones: dot only (no label text) with a 44px tap target; the island card lists the same sections. */
            className="group pointer-events-auto relative flex items-center gap-2 p-2.5 sm:p-0"
            style={{ animation: `marker-in 0.8s ${0.25 + i * 0.12}s both cubic-bezier(0.22,1,0.36,1)` }}
          >
            <span className="relative grid size-6 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-teal/30" style={{ animationDuration: '2.4s' }} />
              <span className="absolute inset-0 rounded-full border border-teal/70 bg-ink/40 backdrop-blur-sm" />
              <span className="relative size-1.5 rounded-full bg-teal" />
            </span>
            <span aria-hidden className="glass hidden rounded-md px-2.5 py-1 font-mono sm:inline-block text-[10px] tracking-[0.14em] whitespace-nowrap text-ivory/90 uppercase opacity-80 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
              {h.label}
            </span>
          </button>
        </Html>
      ))}
    </>
  )
}

export function IslandShell({ cfg, children, bob = 0.35 }: { cfg: IslandConfig; children: ReactNode; bob?: number }) {
  const group = useRef<Group>(null)
  const act = useRef(cfg.id === 'summit' ? 0.35 : 0)
  const hover = useRef(0)
  const center = useMemo(() => new Vector3(...cfg.position), [cfg])

  const haloMat = useMemo(
    () => new MeshBasicMaterial({ color: '#ffb45e', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    [],
  )
  const haloMat2 = useMemo(
    () => new MeshBasicMaterial({ color: '#74e4d2', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    [],
  )
  const beamMat = useMemo<ShaderMaterial>(() => makeBeamMaterial([1.0, 0.7, 0.36]), [])
  const haloColor = useMemo(() => new Color('#ffb45e'), [])

  useFrame((state, dt) => {
    const s = useWorld.getState()
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = cfg.position[1] + (s.reducedMotion ? 0 : Math.sin(t * 0.33 + cfg.index * 1.7) * bob)
    }
    const dist = runtime.camPos.distanceTo(center)
    let target = 1 - smoothstep(cfg.radius * 2.8, cfg.radius * 6.5, dist)
    if (s.focus === cfg.id && (s.arrived || s.mode === 'journey')) target = 1
    if (cfg.id === 'summit') target = Math.max(target * 0.75, 0.35, s.chapter === 'summit' && s.mode === 'journey' ? 1 : 0)
    if (!s.started) target = cfg.id === 'summit' ? 0.35 : 0
    act.current = damp(act.current, target, target > act.current ? 0.8 : 1.4, dt)

    const selfFocused = s.focus === cfg.id && s.arrived && s.mode === 'explore'
    const hot = (s.hovered === cfg.id && !selfFocused) || s.travelTarget === cfg.id ? 1 : 0
    hover.current = damp(hover.current, hot, 5, dt)
    const pulse = 0.85 + Math.sin(t * 3) * 0.15
    haloMat.opacity = hover.current * 0.9 * pulse
    haloMat.color.copy(haloColor).multiplyScalar(2.2)
    haloMat2.opacity = hover.current * 0.45
    beamMat.uniforms.uOpacity.value = (s.travelTarget === cfg.id ? 1 : hover.current * 0.35) * 0.55
    beamMat.uniforms.uTime.value = t
  })

  const hitHeight = cfg.depth * 0.7 + Math.min(cfg.labelHeight, 70)
  const hitY = (Math.min(cfg.labelHeight, 70) - cfg.depth * 0.7) / 2

  return (
    <group ref={group} position={cfg.position} rotation={[0, cfg.rotationY, 0]}>
      <ActivationContext.Provider value={act}>{children}</ActivationContext.Provider>

      {/* Invisible pick volume: one cheap raycast target per island. */}
      <mesh
        position={[0, hitY, 0]}
        userData={{ noShadow: true }}
        onPointerOver={(e) => {
          e.stopPropagation()
          const s = useWorld.getState()
          if (s.mode === 'intro' || s.panel || runtime.transitionActive) return
          s.setHovered(cfg.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          if (useWorld.getState().hovered === cfg.id) useWorld.getState().setHovered(null)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 6) return
          const s = useWorld.getState()
          if (s.mode === 'intro' || s.panel || runtime.transitionActive) return
          selectIsland(cfg.id)
        }}
      >
        <cylinderGeometry args={[cfg.radius * 1.05, cfg.radius * 0.55, hitHeight, 16]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
      </mesh>

      {/* Selection halo + beacon. */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.8, 0]} material={haloMat} renderOrder={12} raycast={() => null} userData={{ noShadow: true }}>
        <torusGeometry args={[cfg.radius * 1.06, 0.16, 6, 96]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.4, 0]} material={haloMat2} renderOrder={12} raycast={() => null} userData={{ noShadow: true }}>
        <torusGeometry args={[cfg.radius * 1.16, 0.07, 4, 96]} />
      </mesh>
      <mesh position={[0, 90, 0]} material={beamMat} renderOrder={13} raycast={() => null} userData={{ noShadow: true }}>
        <cylinderGeometry args={[0.6, 2.2, 180, 16, 1, true]} />
      </mesh>

      <Html position={[0, cfg.labelHeight, 0]} center zIndexRange={[30, 10]} style={{ pointerEvents: 'none' }}>
        <Marker cfg={cfg} />
      </Html>
      <Hotspots cfg={cfg} />
    </group>
  )
}
