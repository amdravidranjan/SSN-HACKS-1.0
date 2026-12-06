import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Compass, Settings2 } from 'lucide-react'
import { ISLANDS, ISLAND_MAP, type IslandId } from '@/config/world'
import { CHAPTERS, ISLAND_PROGRESS } from '@/config/journey'
import type { Quality } from '@/config/quality'
import { useWorld } from '@/state/world'
import { useMe } from '@/state/account'
import { runtime } from '@/world/runtime'
import { enterExplore, enterJourney, openIsland, scrollToProgress, selectIsland, travelTo } from '@/world/navigation'
import { Button, cx } from './kit'

function useLocationName() {
  const mode = useWorld((s) => s.mode)
  const focus = useWorld((s) => s.focus)
  const arrived = useWorld((s) => s.arrived)
  const travel = useWorld((s) => s.travelTarget)
  const chapter = useWorld((s) => s.chapter)
  if (travel) return { name: 'In transit', sub: `Bound for ${ISLAND_MAP[travel].name}` }
  if (mode === 'explore') {
    if (focus !== 'world' && arrived) return { name: ISLAND_MAP[focus].name, sub: ISLAND_MAP[focus].epithet }
    return { name: 'Open sky', sub: 'Above the archipelago' }
  }
  const ch = CHAPTERS.find((c) => c.id === chapter)!
  if (ch.island) return { name: ISLAND_MAP[ch.island].name, sub: ISLAND_MAP[ch.island].epithet }
  return { name: 'The Archipelago', sub: `${ch.scene} · ${ch.title}` }
}

function TopBar() {
  const mode = useWorld((s) => s.mode)
  const settingsOpen = useWorld((s) => s.settingsOpen)
  const set = useWorld((s) => s.set)
  const me = useMe()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4 sm:p-7">
      <button type="button" onClick={() => selectIsland('arrival')} className="pointer-events-auto text-left text-shadow-world">
        <div className="font-display text-[14px] font-semibold tracking-[0.06em] text-ivory sm:text-[16px]">
          SSN HACKS <span className="text-amber">1.0</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.24em] text-ivory/65 uppercase sm:text-[10px]">
          <span>The Archipelago</span>
          <span className="hidden h-2.5 w-px bg-ivory/25 sm:block" />
          <span className="hidden items-center gap-1.5 sm:flex">
            <span className="size-1.5 rounded-full bg-teal" style={{ animation: 'pulse-dot 2.4s infinite' }} />
            World active
          </span>
        </div>
      </button>
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="glass-soft hidden rounded-full p-1 sm:flex" role="tablist" aria-label="Navigation mode">
          {(['journey', 'explore'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => (m === 'explore' ? enterExplore() : enterJourney())}
              className={cx(
                'rounded-full px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors',
                mode === m ? 'bg-ivory text-ink' : 'text-ivory/70 hover:text-ivory',
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={() => openIsland(me ? 'community' : 'arrival', me ? 'dashboard' : 'register')}>
          {me ? 'Dashboard' : 'Register'}
        </Button>
        <button
          type="button"
          onClick={() => set({ settingsOpen: !settingsOpen, mapOpen: false })}
          aria-label="Settings"
          className={cx('glass-soft grid size-8 place-items-center rounded-full text-ivory/80 transition-colors hover:text-ivory', settingsOpen && 'border-ivory/40 text-ivory')}
        >
          <Settings2 className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

function Settings() {
  const open = useWorld((s) => s.settingsOpen)
  const quality = useWorld((s) => s.quality)
  const auto = useWorld((s) => s.qualityAuto)
  const reduced = useWorld((s) => s.reducedMotion)
  const set = useWorld((s) => s.set)
  const pick = (q: Quality | 'auto') => {
    if (q === 'auto') set({ qualityAuto: true })
    else set({ quality: q, qualityAuto: false })
  }
  return (
    <div
      className={cx(
        'fixed top-16 right-4 z-40 w-72 origin-top-right transition-all duration-400 ease-[var(--ease-world)] sm:top-20 sm:right-7',
        open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0',
      )}
    >
      <div className="glass rounded-2xl p-4">
        <div className="hud-label mb-3 !text-ivory/80">Rendering quality</div>
        <div className="grid grid-cols-4 gap-1 rounded-full bg-ink/50 p-1">
          {(['auto', 'high', 'balanced', 'lite'] as const).map((q) => {
            const active = q === 'auto' ? auto : !auto && quality === q
            return (
              <button
                key={q}
                type="button"
                onClick={() => pick(q)}
                className={cx('rounded-full py-1.5 font-mono text-[9px] tracking-[0.14em] uppercase', active ? 'bg-ivory text-ink' : 'text-ivory/60 hover:text-ivory')}
              >
                {q}
              </button>
            )
          })}
        </div>
        <div className="mt-2 font-mono text-[9px] tracking-[0.14em] text-ivory/40 uppercase">Currently rendering · {quality}</div>
        <label className="mt-5 flex cursor-pointer items-center justify-between">
          <span className="hud-label !text-ivory/80">Reduced motion</span>
          <button
            type="button"
            role="switch"
            aria-checked={reduced}
            onClick={() => set({ reducedMotion: !reduced })}
            className={cx('relative h-5 w-9 rounded-full transition-colors', reduced ? 'bg-teal' : 'bg-ivory/15')}
          >
            <span className={cx('absolute top-0.5 size-4 rounded-full bg-ivory transition-all', reduced ? 'left-[18px]' : 'left-0.5')} />
          </button>
        </label>
        <div className="mt-5 grid gap-2">
          <Button variant="ghost" size="sm" onClick={() => set({ classic: true, settingsOpen: false })}>
            Classic site view
          </Button>
          <Button
            variant="quiet"
            size="sm"
            onClick={() => {
              set({ settingsOpen: false })
              if (useWorld.getState().mode === 'explore') enterJourney()
              window.setTimeout(() => scrollToProgress(0), 60)
            }}
          >
            Restart journey
          </Button>
        </div>
      </div>
    </div>
  )
}

function NavRail() {
  const focus = useWorld((s) => s.focus)
  const travel = useWorld((s) => s.travelTarget)
  const hovered = useWorld((s) => s.hovered)
  const setHovered = useWorld((s) => s.setHovered)
  const panel = useWorld((s) => s.panel)
  return (
    <nav
      aria-label="World navigation"
      className={cx(
        'pointer-events-none fixed top-1/2 right-7 z-30 hidden -translate-y-1/2 transition-opacity duration-500 lg:block',
        panel ? 'opacity-0' : 'opacity-100',
      )}
    >
      <div className="mb-4 text-right text-shadow-world">
        <div className="hud-label !text-ivory/75">World navigation</div>
        <div className="mt-1 font-mono text-[9px] tracking-[0.24em] text-ivory/45 uppercase">7 destinations</div>
      </div>
      <ul className="pointer-events-auto flex flex-col items-end gap-0.5">
        {ISLANDS.map((i) => {
          const active = (travel ?? focus) === i.id
          const hot = hovered === i.id
          return (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => selectIsland(i.id)}
                onPointerEnter={() => setHovered(i.id)}
                onPointerLeave={() => setHovered(null)}
                className="group flex items-center gap-3 py-1.5 text-shadow-world"
              >
                <span
                  className={cx(
                    'font-mono text-[10px] tracking-[0.2em] uppercase transition-all duration-300',
                    active ? 'text-ivory' : hot ? 'text-ivory/90' : 'text-ivory/55',
                  )}
                >
                  {i.short}
                </span>
                <span className="font-mono text-[9px] text-ivory/40">{i.code}</span>
                <span className={cx('h-px transition-all duration-500', active ? 'w-8 bg-amber' : hot ? 'w-5 bg-ivory/70' : 'w-3 bg-ivory/30')} />
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

const TICKS = (Object.keys(ISLAND_PROGRESS) as IslandId[]).map((id) => ({ id, p: ISLAND_PROGRESS[id] }))

function Readout() {
  const loc = useLocationName()
  const mode = useWorld((s) => s.mode)
  const panel = useWorld((s) => s.panel)
  const coords = useRef<HTMLSpanElement>(null)
  const pct = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    let last = ''
    const loop = () => {
      const x = ((runtime.camPos.x + 500) / 50).toFixed(2).padStart(5, '0')
      const z = ((runtime.camPos.z + 500) / 50).toFixed(2).padStart(5, '0')
      const text = `${x} / ${z}`
      if (coords.current && text !== last) {
        coords.current.textContent = text
        last = text
      }
      const p = Math.round(runtime.progress * 100)
      if (pct.current) pct.current.textContent = `${p}%`
      if (bar.current) bar.current.style.transform = `scaleX(${runtime.progress})`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    // Below lg the SectionBar shows where you are instead.
    <div className={cx('pointer-events-none fixed bottom-0 left-0 z-30 p-4 transition-opacity duration-500 max-lg:hidden sm:p-7', panel && 'opacity-0')}>
      <div className="text-shadow-world">
        <div className="hud-label !text-ivory/65">Current location</div>
        <div key={loc.name} className="mt-1.5 font-serif text-[26px] leading-none text-ivory sm:text-[32px]" style={{ animation: 'marker-in 0.7s cubic-bezier(0.22,1,0.36,1) both' }}>
          {loc.name}
        </div>
        <div className="mt-1.5 font-mono text-[9px] tracking-[0.22em] text-ivory/55 uppercase">{loc.sub}</div>
        <div className="mt-4 hidden items-center gap-3 sm:flex">
          <span className="hud-label !text-ivory/50">Coordinates</span>
          <span ref={coords} className="font-mono text-[11px] tabular-nums text-ivory/85">
            00.00 / 00.00
          </span>
        </div>
      </div>
      <div className="mt-3 w-[220px] sm:w-[260px]">
        <div className="mb-2 flex items-center justify-between text-shadow-world">
          <span className="hud-label !text-ivory/50">{mode === 'explore' ? 'Journey paused' : 'Journey progress'}</span>
          <span ref={pct} className="font-mono text-[11px] tabular-nums text-ivory">
            0%
          </span>
        </div>
        <div className="relative h-px bg-ivory/20">
          <div ref={bar} className="absolute inset-0 origin-left bg-amber" style={{ transform: 'scaleX(0)' }} />
          {TICKS.map((t) => (
            <span key={t.id} className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ivory/70" style={{ left: `${t.p * 100}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Hints() {
  const mode = useWorld((s) => s.mode)
  const panel = useWorld((s) => s.panel)
  const [coarse, setCoarse] = useState(false)
  useEffect(() => setCoarse(window.matchMedia('(pointer: coarse)').matches), [])
  const items =
    mode === 'explore'
      ? coarse
        ? ['Drag — look', 'Pinch — zoom', 'Tap island — travel']
        : ['Drag — look', 'WASD — move', 'Space / Shift — up · down', 'Scroll — zoom', '1–7 — islands', 'Esc — guided tour']
      : coarse
        ? ['Swipe — journey', 'Tap island — travel']
        : ['Scroll — journey', '1–7 — jump to island', 'M — world map', 'Click an island — travel']
  return (
    <div className={cx('pointer-events-none fixed inset-x-0 bottom-6 z-20 hidden justify-center transition-opacity duration-500 lg:flex', panel && 'opacity-0')}>
      <div className="flex items-center gap-4 font-mono text-[9px] tracking-[0.24em] text-ivory/55 uppercase text-shadow-world">
        {items.map((t, i) => (
          <span key={t} className="flex items-center gap-4">
            {i > 0 && <span className="size-0.5 rounded-full bg-ivory/40" />}
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

function CornerControls() {
  const mapOpen = useWorld((s) => s.mapOpen)
  const mode = useWorld((s) => s.mode)
  const set = useWorld((s) => s.set)
  const panel = useWorld((s) => s.panel)
  return (
    // Below lg the SectionBar occupies the bottom edge, so sit just above it.
    <div className={cx('fixed right-4 bottom-[76px] z-30 flex items-center gap-2 transition-opacity duration-500 sm:right-7 lg:bottom-7', panel && 'pointer-events-none opacity-0')}>
      {mode === 'journey' && (
        <button
          type="button"
          onClick={() => enterExplore()}
          className="glass-soft hidden h-10 items-center gap-2 rounded-full px-4 font-mono text-[10px] tracking-[0.2em] text-ivory/80 uppercase hover:text-ivory sm:flex"
        >
          Explore freely <ArrowRight className="size-3.5" />
        </button>
      )}
      {mode === 'explore' && (
        <button
          type="button"
          onClick={() => travelTo('world')}
          className="glass-soft hidden h-10 items-center gap-2 rounded-full px-4 font-mono text-[10px] tracking-[0.2em] text-ivory/80 uppercase hover:text-ivory sm:flex"
        >
          Overview
        </button>
      )}
      <button
        type="button"
        onClick={() => set({ mapOpen: !mapOpen, settingsOpen: false })}
        aria-label="World map (M)"
        className={cx('glass flex h-10 items-center gap-2.5 rounded-full pr-2 pl-3.5 text-ivory transition-colors', mapOpen && 'border-amber/50')}
      >
        <Compass className={cx('size-4 transition-transform duration-700', mapOpen ? 'rotate-45 text-amber' : '')} strokeWidth={1.5} />
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase">Map</span>
        <kbd className="grid size-6 place-items-center rounded-full bg-ivory/10 font-mono text-[10px] text-ivory/70">M</kbd>
      </button>
    </div>
  )
}

export function HUD() {
  const intro = useWorld((s) => s.introComplete)
  return (
    <div className={cx('transition-opacity duration-[1400ms]', intro ? 'opacity-100' : 'pointer-events-none opacity-0')}>
      <TopBar />
      <Settings />
      <NavRail />
      <Readout />
      <Hints />
      <CornerControls />
    </div>
  )
}
