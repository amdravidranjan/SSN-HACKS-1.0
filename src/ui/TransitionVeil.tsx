import { useEffect, useRef } from 'react'
import { ISLAND_MAP } from '@/config/world'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'

/** Soft atmospheric veil + destination readout while the camera is in flight. */
export function TransitionVeil() {
  const veil = useRef<HTMLDivElement>(null)
  const travel = useWorld((s) => s.travelTarget)
  const reduced = useWorld((s) => s.reducedMotion)
  useEffect(() => {
    let raf = 0
    const loop = () => {
      const el = veil.current
      if (el) {
        const t = runtime.transitionActive ? Math.sin(Math.PI * runtime.transitionT) : 0
        el.style.opacity = String(t * (reduced ? 0.9 : 0.32))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced])
  const cfg = travel ? ISLAND_MAP[travel] : null
  return (
    <>
      <div
        ref={veil}
        className="pointer-events-none fixed inset-0 z-[15]"
        style={{ opacity: 0, background: 'radial-gradient(ellipse at center, rgba(255,246,232,0.15) 0%, rgba(255,240,220,0.65) 70%, rgba(255,236,214,0.9) 100%)' }}
      />
      <div
        className="pointer-events-none fixed inset-x-0 top-24 z-[25] flex justify-center transition-all duration-700 ease-[var(--ease-world)]"
        style={{ opacity: cfg ? 1 : 0, transform: `translateY(${cfg ? 0 : -8}px)` }}
      >
        {cfg && (
          <div className="glass-soft flex items-center gap-3 rounded-full px-4 py-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-amber" />
            </span>
            <span className="font-mono text-[10px] tracking-[0.24em] text-ivory/80 uppercase">
              Travelling to <span className="text-ivory">{cfg.name}</span> · {cfg.code}/07
            </span>
          </div>
        )}
      </div>
    </>
  )
}
