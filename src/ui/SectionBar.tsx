import { useEffect, useRef } from 'react'
import { Compass, Home, Route, X } from 'lucide-react'
import { ISLANDS, type IslandId } from '@/config/world'
import { CHAPTERS } from '@/config/journey'
import { useWorld } from '@/state/world'
import { enterExplore, enterJourney, goHome, selectIsland } from '@/world/navigation'
import { cx } from './kit'

/** The island the visitor is at (or flying to), if any. */
function useCurrentIsland(): IslandId | null {
  const mode = useWorld((s) => s.mode)
  const focus = useWorld((s) => s.focus)
  const travel = useWorld((s) => s.travelTarget)
  const chapter = useWorld((s) => s.chapter)
  if (travel) return travel
  if (mode === 'explore') return focus === 'world' ? null : focus
  return CHAPTERS.find((c) => c.id === chapter)?.island ?? null
}

/** Phones/tablets in explore mode: an obvious way back to the guided tour. */
export function ExploreExit() {
  const mode = useWorld((s) => s.mode)
  const panel = useWorld((s) => s.panel)
  const mapOpen = useWorld((s) => s.mapOpen)
  const show = mode === 'explore' && !panel && !mapOpen
  return (
    <div
      className={cx(
        'pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center transition-opacity duration-500 lg:hidden',
        show ? 'opacity-100' : 'opacity-0',
      )}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={enterJourney}
        className={cx(
          'glass flex h-11 items-center gap-2 rounded-full px-4 text-[12px] text-ivory',
          show ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <X className="size-4" /> Exit explore
      </button>
    </div>
  )
}

/**
 * Bottom navigation for phones and tablets (the desktop rail covers lg and up):
 * every island with its plain-language name, one tap away, plus the Journey / Explore switch.
 */
export function SectionBar() {
  const intro = useWorld((s) => s.introComplete)
  const panel = useWorld((s) => s.panel)
  const mapOpen = useWorld((s) => s.mapOpen)
  const mode = useWorld((s) => s.mode)
  const current = useCurrentIsland()
  const atHome = useWorld((s) => s.mode === 'journey' && s.chapter === 'awakening' && !s.journeyFlight)
  const scroller = useRef<HTMLDivElement>(null)
  const chips = useRef<Partial<Record<IslandId, HTMLButtonElement | null>>>({})

  // Keep the current island's chip in view (scroll only the bar, never the page).
  useEffect(() => {
    const el = current ? chips.current[current] : null
    const box = scroller.current
    if (!box) return
    const behavior = useWorld.getState().reducedMotion ? 'auto' : 'smooth'
    if (!el) {
      if (atHome) box.scrollTo({ left: 0, behavior })
      return
    }
    const target = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2
    box.scrollTo({ left: Math.max(0, target), behavior })
  }, [current, atHome])

  const hidden = !intro || !!panel || mapOpen
  return (
    <nav
      aria-label="Islands"
      aria-hidden={hidden}
      className={cx(
        'fixed inset-x-0 bottom-0 z-30 transition-all duration-500 lg:hidden',
        hidden ? 'pointer-events-none translate-y-full opacity-0' : 'translate-y-0 opacity-100',
      )}
    >
      <div className="bg-gradient-to-t from-[rgba(10,11,12,0.85)] to-[rgba(10,11,12,0.55)] backdrop-blur-md">
        <div
          ref={scroller}
          className="scrollbar-thin flex items-center gap-1.5 overflow-x-auto px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          <button
            type="button"
            tabIndex={hidden ? -1 : 0}
            aria-current={atHome ? 'location' : undefined}
            aria-label="Home: back to the start"
            onClick={goHome}
            className={cx(
              'flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[12px] whitespace-nowrap transition-colors',
              atHome ? 'border-amber/70 bg-amber/15 text-ivory' : 'border-ivory/15 text-ivory/75 active:bg-ivory/10',
            )}
          >
            <Home className={cx('size-4', atHome ? 'text-amber' : '')} /> Home
          </button>
          {ISLANDS.map((isl) => {
            const active = current === isl.id
            return (
              <button
                key={isl.id}
                ref={(el) => {
                  chips.current[isl.id] = el
                }}
                type="button"
                tabIndex={hidden ? -1 : 0}
                aria-current={active ? 'location' : undefined}
                aria-label={`${isl.name}: ${isl.plain}`}
                onClick={() => selectIsland(isl.id)}
                className={cx(
                  'flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 transition-colors',
                  active ? 'border-amber/70 bg-amber/15 text-ivory' : 'border-ivory/15 text-ivory/75 active:bg-ivory/10',
                )}
              >
                <span className={cx('font-mono text-[10px]', active ? 'text-amber' : 'text-ivory/45')}>{isl.code}</span>
                <span className="text-[12px] whitespace-nowrap">{isl.plain}</span>
              </button>
            )
          })}
          <span className="mx-1 h-6 w-px shrink-0 bg-ivory/15" />
          <button
            type="button"
            tabIndex={hidden ? -1 : 0}
            onClick={() => (mode === 'explore' ? enterJourney() : enterExplore())}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-ivory/15 px-3.5 text-[12px] whitespace-nowrap text-ivory/75 active:bg-ivory/10"
          >
            {mode === 'explore' ? <Route className="size-4" /> : <Compass className="size-4" />}
            {mode === 'explore' ? 'Guided tour' : 'Explore freely'}
          </button>
        </div>
      </div>
    </nav>
  )
}
