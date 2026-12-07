import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Compass, Map as MapIcon } from 'lucide-react'
import { ISLANDS, ISLAND_MAP, ISLAND_ORDER, type IslandId } from '@/config/world'
import { EVENT } from '@/data/event'
import { useWorld } from '@/state/world'
import { enterExplore, openIsland, travelTo } from '@/world/navigation'
import { TABS } from './Panel'
import { Button, cx } from './kit'
import { Countdown } from './Countdown'
import { CountUp } from './CountUp'

const i = (n: number) => ({ '--i': n }) as CSSProperties

function Chapter({ active, className, children }: { active: boolean; className?: string; children: ReactNode }) {
  return (
    <section data-active={active} aria-hidden={!active} className={cx('absolute', active ? '[&_a]:pointer-events-auto [&_button]:pointer-events-auto' : '', className)}>
      {children}
    </section>
  )
}

function Kicker({ children, n = 0 }: { children: ReactNode; n?: number }) {
  return (
    <div className="reveal flex items-center gap-3 font-mono text-[10px] tracking-[0.28em] text-ivory/75 uppercase" style={i(n)}>
      <span className="h-px w-8 bg-amber/80" />
      {children}
    </div>
  )
}

function Awakening({ active }: { active: boolean }) {
  return (
    <Chapter active={active} className="inset-x-0 top-[24%] flex flex-col items-center px-6 text-center">
      <Kicker>
        {EVENT.host} · {EVENT.dates}
      </Kicker>
      <h2 className="reveal mt-6 max-w-4xl font-serif text-[42px] leading-[0.98] text-ivory text-shadow-world sm:text-[72px]" style={i(1)}>
        Above the clouds, <em className="text-amber">a 24-hour hackathon.</em>
      </h2>
      <p className="reveal mt-5 font-mono text-[11px] tracking-[0.22em] text-ivory/85 uppercase text-shadow-world sm:hidden" style={i(2)}>
        {EVENT.mode} · Teams of {EVENT.teamSize} · ₹{(EVENT.prizePool / 1000).toFixed(0)}K prizes
      </p>
      <p className="reveal mt-6 max-w-lg text-[15px] leading-relaxed text-ivory/80 text-shadow-world max-sm:hidden" style={i(2)}>
        Everything about {EVENT.name} lives on seven floating islands: registration, tracks, schedule, sponsors and prizes. Scroll for the
        guided tour, or jump straight to any island.
      </p>
      <div className="reveal mt-14 flex flex-col items-center gap-3" style={i(3)}>
        <span className="font-mono text-[10px] tracking-[0.3em] text-ivory/70 uppercase">Scroll to descend</span>
        <span className="relative h-12 w-px overflow-hidden bg-ivory/20">
          <span className="absolute inset-x-0 top-0 h-4 bg-amber" style={{ animation: 'drift-up 1.8s ease-in-out infinite' }} />
        </span>
      </div>
    </Chapter>
  )
}

function Vista({ active }: { active: boolean }) {
  return (
    <Chapter active={active} className="inset-x-0 top-[16%] flex flex-col items-center px-6 text-center">
      <Kicker>How this site works</Kicker>
      <h2 className="reveal mt-5 max-w-3xl font-serif text-[36px] leading-[1] text-ivory text-shadow-world sm:text-[60px]" style={i(1)}>
        Seven islands. <br className="sm:hidden" />
        Each one is a part of the event.
      </h2>
      {/* The legend: metaphor on the left, what it actually means on the right. */}
      <ul className="reveal mt-7 grid w-full max-w-2xl grid-cols-1 gap-x-10 gap-y-1.5 text-left sm:grid-cols-2 sm:gap-y-2.5" style={i(2)}>
        {ISLANDS.map((isl) => (
          <li key={isl.id} className="flex items-baseline gap-3 text-shadow-world">
            <span className="font-mono text-[10px] text-amber">{isl.code}</span>
            <span className="w-24 shrink-0 font-mono text-[10px] tracking-[0.2em] text-ivory/60 uppercase">{isl.short}</span>
            <span className="text-[14px] text-ivory">{isl.plain}</span>
          </li>
        ))}
      </ul>
    </Chapter>
  )
}

function Title({ active }: { active: boolean }) {
  const letters = 'SSN HACKS'.split('')
  return (
    <h1 className="flex items-start font-display leading-[0.82] font-extrabold tracking-[-0.02em] text-ivory text-shadow-world" aria-label="SSN Hacks 1.0">
      <span className="flex text-[64px] sm:text-[112px] xl:text-[136px]">
        {letters.map((l, k) => (
          <span
            key={k}
            className="inline-block transition-all duration-[1200ms] ease-[var(--ease-world)]"
            style={{
              transitionDelay: active ? `${150 + k * 55}ms` : '0ms',
              opacity: active ? 1 : 0,
              transform: active ? 'none' : 'translateY(40%) rotate(4deg)',
              filter: active ? 'none' : 'blur(10px)',
              width: l === ' ' ? '0.32em' : undefined,
            }}
          >
            {l}
          </span>
        ))}
      </span>
      <span
        className="ml-3 text-[30px] text-transparent transition-all duration-[1400ms] ease-[var(--ease-world)] sm:text-[52px]"
        style={{
          WebkitTextStroke: '1.5px #f3a849',
          transitionDelay: active ? '700ms' : '0ms',
          opacity: active ? 1 : 0,
          transform: active ? 'none' : 'translateY(-30%)',
        }}
      >
        1.0
      </span>
    </h1>
  )
}

function ArrivalTitle({ active }: { active: boolean }) {
  return (
    <Chapter active={active} className="inset-y-0 left-0 flex w-full flex-col justify-center px-5 pt-20 pb-40 sm:px-12 lg:w-[62%] lg:pl-16">
      <Kicker>Scene 03 · Arrival — 01 / The Gateway</Kicker>
      <div className="mt-6">
        <Title active={active} />
      </div>
      <div className="reveal mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] tracking-[0.22em] text-ivory/80 uppercase text-shadow-world" style={i(6)}>
        <span className="text-amber">The Archipelago</span>
        <span className="size-0.5 rounded-full bg-ivory/50" />
        <span>{EVENT.dates}</span>
        <span className="size-0.5 rounded-full bg-ivory/50" />
        <span>{EVENT.host}, Chennai</span>
        <span className="size-0.5 rounded-full bg-ivory/50" />
        <span>24 hours · In person</span>
      </div>
      <div className="reveal mt-9 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-[auto_1fr] sm:gap-10" style={i(8)}>
        <div className="text-shadow-world">
          <div className="hud-label !text-ivory/65">Prize pool</div>
          <CountUp to={EVENT.prizePool} prefix="₹" active={active} className="mt-2 block font-display text-[42px] leading-none font-bold text-amber tabular-nums sm:text-[54px]" />
        </div>
        <div className="text-shadow-world sm:border-l sm:border-ivory/15 sm:pl-10">
          <div className="hud-label mb-2 !text-ivory/65">Hacking begins in</div>
          <Countdown />
        </div>
      </div>
      <div className="reveal mt-9 flex flex-wrap gap-3" style={i(10)}>
        <Button size="lg" onClick={() => openIsland('arrival', 'register')}>
          Register your team <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
        <Button size="lg" variant="ghost" onClick={() => openIsland('arrival', 'login')}>
          Log in
        </Button>
        <Button size="lg" variant="ghost" className="max-sm:hidden" onClick={() => enterExplore('world')}>
          <Compass className="size-4" /> Explore the world
        </Button>
      </div>
    </Chapter>
  )
}

function Opens({ active }: { active: boolean }) {
  const set = useWorld((s) => s.set)
  return (
    <Chapter active={active} className="inset-x-0 top-[17%] flex flex-col items-center px-6 text-center">
      <Kicker>Scene 04 · The world opens</Kicker>
      <h2 className="reveal mt-5 font-serif text-[44px] leading-none text-ivory text-shadow-world sm:text-[72px]" style={i(1)}>
        Every island is a <em className="text-amber">destination.</em>
      </h2>
      <p className="reveal mt-5 max-w-md text-[15px] text-ivory/80 text-shadow-world max-sm:hidden" style={i(2)}>
        Select any island to travel there, or keep scrolling to follow the journey.
      </p>
      <div className="reveal mt-8 flex flex-wrap justify-center gap-3" style={i(3)}>
        <Button variant="ghost" onClick={() => enterExplore('world')}>
          <Compass className="size-3.5" /> Take control
        </Button>
        <Button variant="ghost" onClick={() => set({ mapOpen: true })}>
          <MapIcon className="size-3.5" /> Open the map
        </Button>
      </div>
    </Chapter>
  )
}

export function IslandCard({ id, active, variant = 'journey' }: { id: IslandId; active: boolean; variant?: 'journey' | 'explore' }) {
  const cfg = ISLAND_MAP[id]
  const tabs = TABS[id]
  const explore = variant === 'explore'
  return (
    <Chapter
      active={active}
      className={cx(
        'left-0 flex flex-col px-5 sm:px-12 lg:pl-16',
        // Phones keep the middle of the screen clear for the island:
        // journey = text at the top, buttons docked just above the bottom bar;
        // explore = a compact block at the top (the movement pad owns the bottom-left).
        explore
          ? 'top-28 w-full sm:top-1/2 sm:w-[min(500px,44vw)] sm:-translate-y-1/2 sm:pb-24'
          : 'inset-y-0 w-full pt-20 pb-[128px] sm:w-[min(560px,48vw)] sm:justify-center sm:pb-44',
      )}
    >
      <Kicker>
        {cfg.code} / 07 {explore ? '· Arrived' : '· Scene 05'}
      </Kicker>
      <h2 className="reveal mt-3 font-serif text-[34px] leading-[0.92] text-ivory text-shadow-world sm:mt-5 sm:text-[76px]" style={i(1)}>
        {cfg.name}
      </h2>
      <div className="reveal mt-2 font-mono text-[11px] tracking-[0.26em] text-amber uppercase text-shadow-world sm:mt-3" style={i(2)}>
        {cfg.plain}
        <span className="text-ivory/50 max-sm:hidden"> · {cfg.epithet}</span>
      </div>
      <p className={cx('reveal mt-2 max-w-md text-[14px] leading-relaxed text-ivory/85 text-shadow-world sm:mt-5 sm:text-[15px]', explore && 'max-sm:hidden')} style={i(3)}>
        <span className="sm:hidden">{cfg.summaryShort}</span>
        <span className="max-sm:hidden">{cfg.summary}</span>
      </p>
      {/* Stats and tab chips are desktop-only; on phones the panel opened by Enter has the same tabs. */}
      <div className="reveal mt-7 flex gap-8 max-sm:hidden" style={i(4)}>
        {cfg.stats.map((s) => (
          <div key={s.label} className="text-shadow-world">
            <div className="font-display text-[26px] leading-none font-semibold text-ivory">{s.value}</div>
            <div className="mt-2 font-mono text-[9px] tracking-[0.2em] text-ivory/60 uppercase">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="reveal mt-7 flex flex-wrap gap-2 max-sm:hidden" style={i(5)}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => openIsland(id, t.id)}
            className="glass-soft rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-ivory/85 uppercase transition-colors hover:border-ivory/40 hover:text-ivory"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className={cx('flex flex-col', !explore && 'max-sm:mt-auto')}>
        <div className="reveal mt-4 flex flex-wrap items-center gap-3 sm:mt-7" style={i(6)}>
          <Button size="lg" onClick={() => openIsland(id)}>
            Enter {cfg.name.replace('The ', '')} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          {explore && (
            <span className="max-sm:hidden">
              <Button variant="quiet" onClick={() => travelTo('world')}>
                Back to overview
              </Button>
            </span>
          )}
        </div>
        {/* In explore on phones, the bottom bar already does prev/next. */}
        <div className={cx(explore && 'max-sm:hidden')}>
          <PrevNext id={id} />
        </div>
        {explore && (
          <p className="reveal mt-2 font-mono text-[10px] tracking-[0.16em] text-ivory/55 uppercase text-shadow-world" style={i(8)}>
            Tap empty sky to fly back out
          </p>
        )}
      </div>
    </Chapter>
  )
}

/** Step through the islands in order without scrolling the whole journey. */
function PrevNext({ id }: { id: IslandId }) {
  const k = ISLAND_ORDER.indexOf(id)
  const prev = k > 0 ? ISLAND_MAP[ISLAND_ORDER[k - 1]] : null
  const next = k < ISLAND_ORDER.length - 1 ? ISLAND_MAP[ISLAND_ORDER[k + 1]] : null
  const link = 'flex min-h-11 items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-ivory/70 uppercase transition-colors hover:text-ivory'
  return (
    <div className="reveal mt-3 flex items-center gap-5 text-shadow-world sm:mt-4" style={i(7)}>
      {prev && (
        <button type="button" onClick={() => travelTo(prev.id)} className={link} aria-label={`Previous island: ${prev.name}, ${prev.plain}`}>
          <ChevronLeft className="size-3.5" /> {prev.plain}
        </button>
      )}
      {next && (
        <button type="button" onClick={() => travelTo(next.id)} className={link} aria-label={`Next island: ${next.name}, ${next.plain}`}>
          {next.plain} <ChevronRight className="size-3.5" />
        </button>
      )}
    </div>
  )
}

function SummitFinale({ active }: { active: boolean }) {
  return (
    <Chapter active={active} className="inset-x-0 bottom-[136px] flex flex-col items-center px-6 text-center lg:bottom-[12%]">
      <Kicker>Scene 06 · The Summit — 07 / The Pinnacle</Kicker>
      <p className="reveal mt-6 font-serif text-[26px] leading-tight text-ivory/90 text-shadow-world sm:text-[34px]" style={i(1)}>
        The view from the top is worth
      </p>
      <div className="reveal mt-1" style={i(2)}>
        <CountUp
          to={EVENT.prizePool}
          prefix="₹"
          active={active}
          duration={2.8}
          className="block bg-gradient-to-b from-[#ffe2b0] via-amber to-ember bg-clip-text font-display text-[72px] leading-none font-extrabold tracking-[-0.03em] text-transparent drop-shadow-[0_10px_40px_rgba(243,168,73,0.35)] sm:text-[150px]"
        />
      </div>
      <p className="reveal mt-4 font-mono text-[11px] tracking-[0.28em] text-ivory/80 uppercase text-shadow-world" style={i(3)}>
        24 hours · 6 tracks · 7 islands · 1 summit
      </p>
      <div className="reveal mt-8 flex flex-wrap justify-center gap-3" style={i(4)}>
        <Button size="lg" onClick={() => openIsland('arrival', 'register')}>
          Register for SSN Hacks 1.0 <ArrowRight className="size-4" />
        </Button>
        <Button size="lg" variant="ghost" onClick={() => openIsland('summit', 'winners')}>
          Winners & hall of fame
        </Button>
        <Button size="lg" variant="ghost" className="max-sm:hidden" onClick={() => enterExplore('world')}>
          <Compass className="size-4" /> Explore freely
        </Button>
      </div>
    </Chapter>
  )
}

export function JourneyOverlay() {
  const mode = useWorld((s) => s.mode)
  const chapter = useWorld((s) => s.chapter)
  const intro = useWorld((s) => s.introComplete)
  const panel = useWorld((s) => s.panel)
  const travelling = useWorld((s) => s.journeyFlight)
  // Hidden during a direct flight to an island; the destination's card appears on landing.
  const visible = mode === 'journey' && intro && !panel && !travelling
  const on = (id: string) => visible && chapter === id
  return (
    <div className={cx('pointer-events-none fixed inset-0 z-20 transition-opacity duration-700', visible ? 'opacity-100' : 'opacity-0')}>
      <Awakening active={on('awakening')} />
      <Vista active={on('vista')} />
      <ArrivalTitle active={on('arrival')} />
      <Opens active={on('opens')} />
      {(['discovery', 'commerce', 'arena', 'community', 'frontier'] as IslandId[]).map((id) => (
        <IslandCard key={id} id={id} active={on(id)} />
      ))}
      <SummitFinale active={on('summit')} />
    </div>
  )
}

/** Atmospheric edge shading so HUD and chapter text stay legible over bright cloudscapes. */
export function Scrims() {
  const mode = useWorld((s) => s.mode)
  const chapter = useWorld((s) => s.chapter)
  const intro = useWorld((s) => s.introComplete)
  const arrived = useWorld((s) => s.arrived)
  const panel = useWorld((s) => s.panel)
  const leftCard =
    !panel && ((mode === 'journey' && ['arrival', 'discovery', 'commerce', 'arena', 'community', 'frontier'].includes(chapter)) || (mode === 'explore' && arrived))
  const centre = !panel && mode === 'journey' && ['awakening', 'vista', 'opens', 'summit'].includes(chapter)
  return (
    <div className={cx('pointer-events-none fixed inset-0 z-[12] transition-opacity duration-1000', intro ? 'opacity-100' : 'opacity-0')}>
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(14,10,8,0.42)] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[rgba(14,10,8,0.55)] via-[rgba(14,10,8,0.18)] to-transparent" />
      <div
        className="absolute inset-y-0 left-0 w-full transition-opacity duration-1000 sm:w-[70vw]"
        style={{ opacity: leftCard ? 1 : 0, background: 'linear-gradient(90deg, rgba(14,10,8,0.58) 0%, rgba(14,10,8,0.32) 40%, rgba(14,10,8,0) 100%)' }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: centre ? 1 : 0, background: 'radial-gradient(ellipse 60% 45% at 50% 42%, rgba(14,10,8,0.3), rgba(14,10,8,0) 70%)' }}
      />
    </div>
  )
}

/** Explore-mode island interface + the large location title that animates in on arrival. */
export function ExploreInterface() {
  const mode = useWorld((s) => s.mode)
  const focus = useWorld((s) => s.focus)
  const arrived = useWorld((s) => s.arrived)
  const panel = useWorld((s) => s.panel)
  const banner = useWorld((s) => s.arrivalBanner)
  const [showBanner, setShowBanner] = useState(false)
  useEffect(() => {
    if (!banner) return
    setShowBanner(true)
    const id = window.setTimeout(() => setShowBanner(false), 2300)
    return () => window.clearTimeout(id)
  }, [banner])
  const visible = mode === 'explore' && arrived && focus !== 'world' && !panel
  const cfg = banner ? ISLAND_MAP[banner.island] : null
  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {(ISLANDS.map((x) => x.id) as IslandId[]).map((id) => (
        <IslandCard key={id} id={id} variant="explore" active={visible && focus === id && !showBanner} />
      ))}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-[900ms] ease-[var(--ease-world)]"
        style={{ opacity: showBanner && mode === 'explore' ? 1 : 0, transform: showBanner ? 'scale(1)' : 'scale(1.04)', filter: showBanner ? 'none' : 'blur(8px)' }}
      >
        {cfg && (
          <>
            <div className="font-mono text-[10px] tracking-[0.32em] text-ivory/80 uppercase text-shadow-world">
              {cfg.code} / 07 · You have arrived
            </div>
            <div className="mt-3 font-serif text-[56px] leading-none text-ivory text-shadow-world sm:text-[104px]">{cfg.name}</div>
            <div className="mt-3 font-mono text-[11px] tracking-[0.28em] text-amber uppercase text-shadow-world">{cfg.plain}</div>
          </>
        )}
      </div>
    </div>
  )
}
