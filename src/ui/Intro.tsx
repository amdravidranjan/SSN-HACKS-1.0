import { useEffect, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { EVENT } from '@/data/event'
import { useWorld } from '@/state/world'
import { ISLAND_MAP } from '@/config/world'
import { beginJourney, forgetSpot, resumeSpot, savedSpot, skipToWorld } from '@/world/navigation'
import { cx } from './kit'

export function Intro() {
  const started = useWorld((s) => s.started)
  const ready = useWorld((s) => s.worldReady)
  const progress = useWorld((s) => s.loadProgress)
  const set = useWorld((s) => s.set)
  const [gone, setGone] = useState(false)
  const [lines, setLines] = useState(0)
  // Reloaded mid-visit (same tab, last 30 min): offer to continue instead of the full intro.
  const spot = useMemo(() => (window.location.hash ? null : savedSpot()), [])
  const spotName = spot ? (spot.focus === 'world' ? 'the overview' : ISLAND_MAP[spot.focus].plain) : ''
  const begin = () => {
    forgetSpot()
    beginJourney()
  }

  useEffect(() => {
    const timers = [250, 650, 1050].map((t, i) => window.setTimeout(() => setLines(i + 1), t))
    return () => timers.forEach(clearTimeout)
  }, [])
  useEffect(() => {
    if (!started) return
    const id = window.setTimeout(() => setGone(true), 1900)
    return () => window.clearTimeout(id)
  }, [started])
  useEffect(() => {
    if (started) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && useWorld.getState().worldReady) {
        if (spot) resumeSpot(spot)
        else beginJourney()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, spot])

  if (gone) return null
  const pct = Math.round(progress * 100)
  const canBegin = ready && (lines >= 3 || !!spot)

  return (
    <div
      className={cx(
        'fixed inset-0 z-[60] overflow-hidden bg-black transition-opacity ease-[var(--ease-world)]',
        started ? 'pointer-events-none opacity-0 duration-[1500ms] [transition-delay:300ms]' : 'opacity-100 duration-700',
      )}
    >
      {/* The distant light */}
      <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={cx('transition-transform ease-[cubic-bezier(0.7,0,0.2,1)]', started ? 'scale-[90] duration-[1500ms]' : 'scale-100 duration-700')}
        >
          <div
            className="size-2 rounded-full bg-[#fff4e2]"
            style={{
              animation: started ? undefined : 'breathe 4.5s ease-in-out infinite',
              boxShadow: '0 0 18px 6px rgba(255,214,160,0.9), 0 0 70px 26px rgba(255,170,96,0.45), 0 0 180px 80px rgba(255,140,70,0.18)',
            }}
          />
        </div>
      </div>

      <div className={cx('absolute inset-x-0 top-[50%] flex flex-col items-center px-6 text-center transition-opacity duration-500', started && 'opacity-0')}>
        <p
          className={cx(
            'font-mono text-[10px] tracking-[0.26em] text-ivory/60 uppercase transition-opacity duration-700',
            lines > 0 ? 'opacity-100' : 'opacity-0',
          )}
        >
          {EVENT.format} · {EVENT.host}
        </p>
        <div className="mt-6 space-y-1">
          {['A new world.', 'A thousand possibilities.', 'One place to build the future.'].map((l, i) => (
            <p
              key={l}
              className={cx(
                'font-serif text-[26px] leading-tight text-ivory/90 transition-all duration-[900ms] ease-[var(--ease-world)] sm:text-[34px]',
                lines > i ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-3 opacity-0 blur-sm',
                i === 2 && 'italic text-amber/95',
              )}
            >
              {l}
            </p>
          ))}
        </div>
        <div className={cx('mt-12 flex flex-col items-center gap-5 transition-all duration-500', canBegin ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0')}>
          {spot ? (
            <>
              <button
                type="button"
                onClick={() => resumeSpot(spot)}
                className="group relative inline-flex h-14 items-center gap-3 rounded-full border border-amber/60 bg-amber/10 px-8 font-mono text-[12px] tracking-[0.24em] text-ivory uppercase transition-all duration-500 hover:bg-amber/20"
              >
                Continue · {spotName}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={begin}
                className="font-mono text-[11px] tracking-[0.22em] text-ivory/70 uppercase hover:text-ivory"
              >
                Start from the beginning
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={begin}
              className="group relative inline-flex h-14 items-center gap-3 rounded-full border border-ivory/25 px-8 font-mono text-[12px] tracking-[0.28em] text-ivory uppercase transition-all duration-500 hover:border-amber/70 hover:bg-amber/10"
            >
              Begin the journey
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>
          )}
          <div className="flex items-center gap-5 font-mono text-[10px] tracking-[0.22em] text-ivory/45 uppercase">
            <button type="button" onClick={skipToWorld} className="hover:text-ivory">
              Skip to the world
            </button>
            <span className="h-3 w-px bg-ivory/20" />
            <button type="button" onClick={() => set({ classic: true })} className="hover:text-ivory">
              Classic site
            </button>
          </div>
        </div>
      </div>

      <div className={cx('absolute inset-x-0 bottom-0 flex items-end justify-between p-6 transition-opacity duration-500 sm:p-10', started && 'opacity-0')}>
        <div>
          <div className="font-display text-[13px] font-semibold tracking-[0.08em] text-ivory">SSN HACKS 1.0</div>
          <div className="mt-1 font-mono text-[10px] tracking-[0.24em] text-ivory/40 uppercase">{EVENT.dates} · Chennai</div>
        </div>
        <div className="w-40 text-right sm:w-56">
          <div className="font-mono text-[10px] tracking-[0.22em] text-ivory/45 uppercase">
            {ready ? 'World assembled' : 'Assembling the world'} · {String(pct).padStart(3, '0')}%
          </div>
          <div className="mt-2 h-px w-full overflow-hidden bg-ivory/10">
            <div className="h-full bg-amber/80 transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
