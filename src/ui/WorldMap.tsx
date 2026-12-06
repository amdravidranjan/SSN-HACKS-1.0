import { useEffect, useMemo, useRef } from 'react'
import { X } from 'lucide-react'
import { BRIDGES, ISLANDS, ROUTES, type IslandId } from '@/config/world'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'
import { travelTo, selectIsland } from '@/world/navigation'
import { makeNoise } from '@/lib/noise'
import { cx } from './kit'

const S = 0.82

function blob(seed: number, r: number) {
  const N = makeNoise(seed)
  const pts: string[] = []
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    const rr = r * (1 + 0.14 * N.n2(Math.cos(a) * 1.3, Math.sin(a) * 1.3))
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}

export function WorldMap() {
  const open = useWorld((s) => s.mapOpen)
  const set = useWorld((s) => s.set)
  const focus = useWorld((s) => s.focus)
  const hovered = useWorld((s) => s.hovered)
  const setHovered = useWorld((s) => s.setHovered)
  const cam = useRef<SVGGElement>(null)
  const shapes = useMemo(() => ISLANDS.map((i) => ({ ...i, d: blob(i.index * 17, i.radius * S * 1.15) })), [])
  const pos = (id: IslandId) => {
    const c = ISLANDS.find((i) => i.id === id)!
    return [c.position[0] * S, c.position[2] * S] as const
  }

  useEffect(() => {
    if (!open) return
    let raf = 0
    const loop = () => {
      const g = cam.current
      if (g) {
        const x = Math.max(-240, Math.min(240, runtime.camPos.x * S))
        const y = Math.max(-240, Math.min(240, runtime.camPos.z * S))
        const dx = runtime.camTarget.x - runtime.camPos.x
        const dz = runtime.camTarget.z - runtime.camPos.z
        const deg = (Math.atan2(dx, -dz) * 180) / Math.PI
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})`)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [open])

  return (
    <div
      className={cx(
        'fixed right-4 bottom-20 z-40 w-[min(360px,calc(100vw-2rem))] origin-bottom-right transition-all duration-500 ease-[var(--ease-world)] sm:right-7 sm:bottom-24',
        open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0',
      )}
      role="dialog"
      aria-label="World map"
    >
      <div className="glass relative overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-ivory/8 px-4 py-3">
          <div>
            <div className="hud-label !text-ivory/80">World map</div>
            <div className="mt-0.5 font-mono text-[9px] tracking-[0.2em] text-ivory/40 uppercase">The Archipelago · 7 destinations</div>
          </div>
          <button type="button" onClick={() => set({ mapOpen: false })} className="grid size-8 place-items-center rounded-full text-ivory/60 hover:bg-ivory/8 hover:text-ivory" aria-label="Close map">
            <X className="size-4" />
          </button>
        </div>
        <svg viewBox="-250 -250 500 500" className="block aspect-square w-full">
          <defs>
            <radialGradient id="sea" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f4ede0" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f4ede0" stopOpacity="0" />
            </radialGradient>
            <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M25 0H0V25" fill="none" stroke="#f4ede0" strokeOpacity="0.05" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="-250" y="-250" width="500" height="500" fill="url(#grid)" />
          <circle r="235" fill="url(#sea)" />
          {[80, 150, 215].map((r) => (
            <circle key={r} r={r} fill="none" stroke="#f4ede0" strokeOpacity="0.07" strokeDasharray="2 6" />
          ))}
          {ROUTES.map((r) => {
            const [x1, y1] = pos(r.from)
            const [x2, y2] = pos(r.to)
            const hot = [r.from, r.to].includes(hovered as IslandId)
            return (
              <line
                key={r.from + r.to}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={r.to === 'summit' ? '#74e4d2' : '#f3a849'}
                strokeOpacity={hot ? 0.9 : 0.35}
                strokeWidth={hot ? 1.6 : 1}
                strokeDasharray="4 8"
                style={{ animation: 'dash-flow 1.6s linear infinite' }}
              />
            )
          })}
          {BRIDGES.map(([a, b]) => {
            const [x1, y1] = pos(a)
            const [x2, y2] = pos(b)
            return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f4ede0" strokeOpacity="0.5" strokeWidth="2.4" />
          })}
          {shapes.map((i) => {
            const [x, y] = pos(i.id)
            const active = focus === i.id
            const hot = hovered === i.id
            return (
              <g
                key={i.id}
                transform={`translate(${x} ${y})`}
                className="cursor-pointer"
                onPointerEnter={() => setHovered(i.id)}
                onPointerLeave={() => setHovered(null)}
                onClick={() => {
                  set({ mapOpen: false })
                  if (useWorld.getState().mode === 'explore') travelTo(i.id)
                  else selectIsland(i.id)
                }}
              >
                <circle r={i.radius * S * 1.9} fill="transparent" />
                <path d={i.d} fill={active ? '#f3a849' : hot ? '#f4ede0' : '#cdbf9f'} fillOpacity={active ? 0.9 : hot ? 0.55 : 0.28} stroke={active || hot ? '#f4ede0' : '#f4ede0'} strokeOpacity={active || hot ? 0.9 : 0.35} />
                {i.id === 'summit' && <circle r="5" fill="#ffd49a" />}
                <text y={-i.radius * S * 1.15 - 9} textAnchor="middle" className="font-mono" fontSize="11" letterSpacing="2" fill="#f4ede0" fillOpacity={active || hot ? 1 : 0.6}>
                  {i.code} {i.short.toUpperCase()}
                </text>
              </g>
            )
          })}
          <g ref={cam}>
            <circle r="14" fill="#74e4d2" fillOpacity="0.12" />
            <path d="M0 -11 L7 7 L0 3 L-7 7 Z" fill="#74e4d2" />
          </g>
        </svg>
        <div className="grid grid-cols-4 gap-px border-t border-ivory/8 bg-ivory/8 sm:grid-cols-7">
          {ISLANDS.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => {
                set({ mapOpen: false })
                if (useWorld.getState().mode === 'explore') travelTo(i.id)
                else selectIsland(i.id)
              }}
              className={cx('bg-night/95 px-1 py-2.5 font-mono text-[9px] tracking-[0.12em] uppercase transition-colors hover:bg-ivory/10', focus === i.id ? 'text-amber' : 'text-ivory/70')}
            >
              {i.code}
              <span className="block truncate text-[8px] text-ivory/45">{i.plain}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
