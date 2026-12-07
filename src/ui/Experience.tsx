import { Component, useEffect, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ISLAND_ORDER, type IslandId } from '@/config/world'
import { ISLAND_PROGRESS, JOURNEY_LENGTH_VH } from '@/config/journey'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'
import { enterJourney, saveSpot, scrollToProgress, selectIsland } from '@/world/navigation'
import { World } from '@/three/World'
import { Intro } from './Intro'
import { HUD } from './HUD'
import { JourneyOverlay, ExploreInterface, Scrims } from './JourneyOverlay'
import { Panel } from './Panel'
import { WorldMap } from './WorldMap'
import { TransitionVeil } from './TransitionVeil'
import { TouchControls } from './TouchControls'
import { ExploreExit, SectionBar } from './SectionBar'

gsap.registerPlugin(ScrollTrigger)

class WorldBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.error('3D world failed to render', err)
    useWorld.getState().set({ classic: true })
    useWorld.getState().showToast('3D unavailable on this device · showing the classic site')
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const DEEP_LINKS: Record<string, [IslandId, string]> = {
  register: ['arrival', 'register'],
  login: ['arrival', 'login'],
  prizes: ['summit', 'prizes'],
  tracks: ['discovery', 'tracks'],
  rules: ['discovery', 'rules'],
  sponsors: ['commerce', 'sponsors'],
  schedule: ['arena', 'schedule'],
  judging: ['arena', 'judging'],
  team: ['community', 'team'],
  dashboard: ['community', 'dashboard'],
  faq: ['community', 'faq'],
  submit: ['frontier', 'submit'],
  winners: ['summit', 'winners'],
}

function useScrollJourney(spacer: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const reduced = useWorld.getState().reducedMotion
    // Touch devices: let Lenis drive touch scrolling (syncTouch). It scrolls programmatically, so the
    // browser's address bar doesn't collapse and eat the first swipe instead of moving the scene.
    const touch = window.matchMedia?.('(pointer: coarse)').matches ?? false
    const lenis = new Lenis({ lerp: reduced ? 1 : 0.075, wheelMultiplier: 0.8, touchMultiplier: 1.1, syncTouch: touch })
    runtime.lenis = lenis
    lenis.stop()
    window.scrollTo(0, 0)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const st = ScrollTrigger.create({
      trigger: spacer.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (useWorld.getState().mode !== 'explore') runtime.progress = self.progress
      },
    })
    return () => {
      st.kill()
      gsap.ticker.remove(tick)
      lenis.destroy()
      runtime.lenis = null
    }
  }, [spacer])
}

function useGlobalKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
        if (e.key === 'Escape') t.blur()
        return
      }
      const s = useWorld.getState()
      if (!s.introComplete) return
      if (e.key === 'Escape') {
        if (s.panel) s.closePanel()
        else if (s.mapOpen) s.set({ mapOpen: false })
        else if (s.settingsOpen) s.set({ settingsOpen: false })
        else if (s.mode === 'explore') enterJourney()
        return
      }
      if (e.key === 'm' || e.key === 'M') {
        s.set({ mapOpen: !s.mapOpen, settingsOpen: false })
        return
      }
      const n = Number(e.key)
      if (n >= 1 && n <= 7 && !s.panel) selectIsland(ISLAND_ORDER[n - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** Keep a note of where the visitor is, so a reload can offer to put them back there. */
function useRememberSpot() {
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && saveSpot()
    window.addEventListener('pagehide', saveSpot)
    window.addEventListener('beforeunload', saveSpot)
    document.addEventListener('visibilitychange', onHide)
    const id = window.setInterval(saveSpot, 4000)
    return () => {
      window.removeEventListener('pagehide', saveSpot)
      window.removeEventListener('beforeunload', saveSpot)
      document.removeEventListener('visibilitychange', onHide)
      window.clearInterval(id)
    }
  }, [])
}

function useDeepLink() {
  const ready = useWorld((s) => s.worldReady)
  useEffect(() => {
    if (!ready) return
    const key = window.location.hash.replace('#', '').toLowerCase()
    const link = DEEP_LINKS[key]
    if (!link) return
    const [island, tab] = link
    const s = useWorld.getState()
    runtime.introT = 1
    s.set({ started: true, introComplete: true, mode: 'journey' })
    runtime.lenis?.start()
    scrollToProgress(ISLAND_PROGRESS[island], true)
    runtime.progress = ISLAND_PROGRESS[island]
    window.setTimeout(() => useWorld.getState().openPanel(island, tab), 400)
  }, [ready])
}

export function Experience() {
  const spacer = useRef<HTMLDivElement>(null)
  const mode = useWorld((s) => s.mode)
  const hovered = useWorld((s) => s.hovered)
  useScrollJourney(spacer)
  useGlobalKeys()
  useDeepLink()
  useRememberSpot()

  useEffect(() => {
    if (!hovered) document.body.style.cursor = ''
  }, [hovered])

  return (
    <main>
      <div
        className="fixed inset-0 z-0"
        style={{ touchAction: mode === 'explore' ? 'none' : 'pan-y', cursor: mode === 'explore' ? 'grab' : undefined }}
      >
        <WorldBoundary>
          <World />
        </WorldBoundary>
      </div>
      {/* Scroll track that drives the cinematic journey. */}
      <div ref={spacer} aria-hidden style={{ height: `${JOURNEY_LENGTH_VH}vh` }} />
      <TransitionVeil />
      <Scrims />
      <JourneyOverlay />
      <ExploreInterface />
      <HUD />
      <SectionBar />
      <ExploreExit />
      <WorldMap />
      <TouchControls />
      <Panel />
      <Intro />
    </main>
  )
}
