import { useEffect, useRef, useState } from 'react'
import { RotateCw } from 'lucide-react'
import { cx } from './kit'

/** The hashed entry script of the page we are running, e.g. /assets/index-AbC123.js */
function currentEntry(): string | null {
  const s = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')
  return s ? new URL(s.src, location.href).pathname : null
}

/**
 * A new deploy changes the entry script's hashed name. Re-check the page (never cached, see
 * public/_headers) when the tab comes back into view and every few minutes; if it changed,
 * offer a refresh. Assets themselves stay cached, so normal refreshes don't re-download them.
 */
function useNewVersion() {
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    const mine = currentEntry()
    if (!mine || import.meta.env.DEV) return
    let last = 0
    const check = async () => {
      if (Date.now() - last < 60_000) return
      last = Date.now()
      try {
        const html = await (await fetch('/', { cache: 'no-store' })).text()
        const m = html.match(/<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+)"/)
        if (m && new URL(m[1], location.href).pathname !== mine) setAvailable(true)
      } catch {
        /* offline: try again later */
      }
    }
    const onVisible = () => document.visibilityState === 'visible' && check()
    document.addEventListener('visibilitychange', onVisible)
    const id = window.setInterval(check, 5 * 60_000)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.clearInterval(id)
    }
  }, [])
  return available
}

const ZONE = 90 // px from the top of the screen where a pull can start
const TRIGGER = 110 // px of downward pull that counts as "refresh"

/** Phones: drag down from the top edge of the screen to reload (the page itself never scrolls). */
function usePullToRefresh() {
  const [pull, setPull] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => {
    const down = (e: TouchEvent) => {
      const t = e.touches[0]
      start.current = e.touches.length === 1 && t.clientY < ZONE ? { x: t.clientX, y: t.clientY } : null
    }
    const move = (e: TouchEvent) => {
      const s = start.current
      if (!s) return
      const t = e.touches[0]
      const dy = t.clientY - s.y
      // Mostly-vertical downward drags only; sideways swipes (bottom bar, looking around) cancel.
      if (Math.abs(t.clientX - s.x) > Math.max(40, dy)) {
        start.current = null
        setPull(0)
        return
      }
      setPull(Math.max(0, dy))
    }
    const up = () => {
      if (!start.current) return
      start.current = null
      setPull((p) => {
        if (p >= TRIGGER) location.reload()
        return 0
      })
    }
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', up, { passive: true })
    window.addEventListener('touchcancel', up, { passive: true })
    return () => {
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
    }
  }, [])
  return pull
}

export function Refresh() {
  const update = useNewVersion()
  const pull = usePullToRefresh()
  const ready = pull >= TRIGGER
  const shown = pull > 16
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center"
        style={{ transform: `translateY(${Math.min(pull, TRIGGER + 30) * 0.6 - 40}px)`, opacity: shown ? 1 : 0, transition: shown ? 'none' : 'all 0.3s' }}
      >
        <div className={cx('glass flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px]', ready ? 'text-amber' : 'text-ivory/80')}>
          <RotateCw className="size-4" style={{ transform: `rotate(${pull * 2.4}deg)` }} />
          {ready ? 'Release to refresh' : 'Pull to refresh'}
        </div>
      </div>
      {update && (
        <div className="fixed inset-x-0 top-4 z-[70] flex justify-center px-4">
          <button
            type="button"
            onClick={() => location.reload()}
            className="glass flex h-11 items-center gap-2 rounded-full px-4 text-[12px] text-ivory"
          >
            <RotateCw className="size-4 text-amber" /> The site was updated · tap to refresh
          </button>
        </div>
      )}
    </>
  )
}
