import gsap from 'gsap'
import { Vector3 } from 'three'
import { ISLAND_MAP, WORLD_OVERVIEW, islandView, type IslandId } from '@/config/world'
import { ISLAND_PROGRESS, chapterAt } from '@/config/journey'
import { useWorld } from '@/state/world'
import { clamp } from '@/lib/math'
import { runtime } from './runtime'
import { journeyPose, makePose } from './journeyPath'

const _pose = makePose()

export function setZoneForFocus(focus: IslandId | 'world') {
  const z = runtime.explore.zone
  if (focus === 'world') {
    z.center.set(0, 20, 0)
    z.maxOffset = 240
    z.minY = -10
    z.maxY = 150
    z.minRadius = 110
    z.maxRadius = 680
    return
  }
  const cfg = ISLAND_MAP[focus]
  const view = islandView(focus)
  const d = view.position.distanceTo(view.target)
  z.center.copy(view.target)
  z.maxOffset = cfg.radius * 1.35
  z.minY = view.target.y - cfg.radius * 0.5
  z.maxY = view.target.y + (focus === 'summit' ? 95 : cfg.radius * 1.1)
  z.minRadius = d * 0.32
  z.maxRadius = d * 2.3
}

export function initExploreFromCamera() {
  const ex = runtime.explore
  ex.target.copy(runtime.camTarget)
  ex.goal.copy(runtime.camTarget)
  const off = new Vector3().subVectors(runtime.camPos, runtime.camTarget)
  const r = Math.max(1, off.length())
  ex.radius = ex.goalRadius = r
  ex.az = ex.goalAz = Math.atan2(off.x, off.z)
  ex.polar = ex.goalPolar = Math.acos(clamp(off.y / r, -1, 1))
  ex.initialised = true
}

export function scrollToProgress(p: number, immediate = false) {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const y = clamp(p) * max
  const lenis = runtime.lenis
  const reduced = useWorld.getState().reducedMotion
  if (lenis) {
    const dist = Math.abs(p - runtime.progress)
    lenis.scrollTo(y, {
      immediate: immediate || reduced,
      force: true,
      duration: Math.min(5.5, 1.6 + dist * 7),
      easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    })
  } else window.scrollTo(0, y)
}

/**
 * Journey mode: fly straight from the current view to the pose at progress `p`, instead of
 * scrolling there (scrolling drags the camera along the designed path through every island in
 * between). The scroll position jumps to `p` immediately while the flight owns the camera, so
 * when the flight lands the journey resumes from exactly that pose with no snap.
 */
function flyToJourneyPoint(p: number, id: IslandId | 'world') {
  const lenis = runtime.lenis
  scrollToProgress(p, true)
  runtime.progress = p
  lenis?.stop() // no scrolling mid-flight; resumes on landing
  journeyPose(p, window.innerWidth / Math.max(1, window.innerHeight), _pose)
  // While journeyFlight is set the journey text hides; travelTarget highlights the destination.
  useWorld.getState().set({ journeyFlight: true, travelTarget: id === 'world' ? null : id })
  runtime.transition = {
    toPos: _pose.pos.clone(),
    toTarget: _pose.target.clone(),
    toFov: _pose.fov,
    clouds: true,
    onDone: () => {
      const s = useWorld.getState()
      s.set({ journeyFlight: false, travelTarget: null })
      if (s.mode === 'journey' && !s.panel) runtime.lenis?.start()
    },
  }
}

/** Progress of the opening scene ("Above the clouds, a 24-hour hackathon"). */
const HOME_PROGRESS = 0.02

/** Back to the opening scene from anywhere: closes panels, leaves explore mode, flies home. */
export function goHome() {
  const s = useWorld.getState()
  if (s.mode === 'intro') return
  if (s.panel) s.closePanel()
  if (s.mode === 'explore') {
    s.set({ mode: 'journey', focus: 'world', arrived: false, travelTarget: null, mapOpen: false })
  }
  flyToJourneyPoint(HOME_PROGRESS, 'world')
}

/**
 * A tap on empty sky/sea (not an island, not a drag). In explore mode, when parked at an island
 * (where the camera is confined around it), fly back out to the overview to roam freely again.
 */
export function tapEmptySpace() {
  const s = useWorld.getState()
  if (s.mode !== 'explore' || s.panel || runtime.transitionActive) return
  if (s.focus !== 'world' && s.arrived) travelTo('world')
}

/** Travel to an island (or the world overview) in whichever mode is active. */
export function travelTo(id: IslandId | 'world') {
  const s = useWorld.getState()
  if (s.mode === 'intro') return
  if (s.panel) s.closePanel()
  if (s.mode === 'journey') {
    flyToJourneyPoint(id === 'world' ? 0.405 : ISLAND_PROGRESS[id], id)
    return
  }
  if (id !== 'world' && s.focus === id && s.arrived && !runtime.transitionActive) {
    s.set({ arrivalBanner: { id: Date.now(), island: id } })
    return
  }
  const view = id === 'world' ? WORLD_OVERVIEW : islandView(id)
  s.set({ travelTarget: id === 'world' ? null : id, arrived: false })
  runtime.transition = {
    toPos: view.position.clone(),
    toTarget: view.target.clone(),
    toFov: view.fov,
    clouds: true,
    onDone: () => {
      setZoneForFocus(id)
      initExploreFromCamera()
      useWorld.getState().set({
        focus: id,
        arrived: id !== 'world',
        travelTarget: null,
        arrivalBanner: id !== 'world' ? { id: Date.now(), island: id } : null,
      })
    },
  }
}

export function enterExplore(focus?: IslandId | 'world') {
  const s = useWorld.getState()
  if (s.mode === 'explore') {
    if (focus) travelTo(focus)
    return
  }
  runtime.lenis?.stop()
  runtime.dayTarget = Math.max(runtime.dayTarget, 0.85)
  const chapterFocus = s.focus
  const f = focus ?? chapterFocus
  s.set({ mode: 'explore', markersVisible: true, mapOpen: false, journeyFlight: false })
  if (f === chapterFocus && f !== 'world') {
    // Already framed by the journey: start exploring right here.
    setZoneForFocus(f)
    initExploreFromCamera()
    s.set({ focus: f, arrived: true, arrivalBanner: { id: Date.now(), island: f } })
  } else {
    s.set({ focus: 'world', arrived: false })
    setZoneForFocus('world')
    initExploreFromCamera()
    travelTo(f)
  }
}

export function enterJourney() {
  const s = useWorld.getState()
  if (s.mode !== 'explore') return
  const p = s.focus !== 'world' ? ISLAND_PROGRESS[s.focus] : 0.405
  s.set({ mode: 'journey', arrived: false, panel: null, travelTarget: null, mapOpen: false, journeyFlight: false })
  runtime.lenis?.start()
  scrollToProgress(p, true)
  runtime.progress = p
  journeyPose(p, window.innerWidth / Math.max(1, window.innerHeight), _pose)
  runtime.transition = {
    toPos: _pose.pos.clone(),
    toTarget: _pose.target.clone(),
    toFov: _pose.fov,
    clouds: false,
    duration: 2.2,
  }
}

/** Black screen → distant light → rise through the clouds. */
export function beginJourney() {
  const s = useWorld.getState()
  if (s.started) return
  s.set({ started: true })
  window.scrollTo(0, 0)
  // Accept scrolling straight away. While Lenis was stopped (until the rise finished) the page
  // was clipped, so on phones the first swipe moved the page/address bar instead of the scene.
  // The camera already blends the rise with the scroll position, so scrolling early is safe.
  runtime.lenis?.start()
  const reduced = s.reducedMotion
  gsap.to(runtime, {
    introT: 1,
    duration: reduced ? 1.2 : 6.2,
    ease: 'power2.inOut',
    delay: reduced ? 0 : 0.9,
    onComplete: () => {
      useWorld.getState().set({ introComplete: true, mode: 'journey' })
      runtime.lenis?.start()
    },
  })
}

export function skipToWorld() {
  const s = useWorld.getState()
  gsap.killTweensOf(runtime)
  if (!s.started) s.set({ started: true })
  runtime.introT = 1
  s.set({ introComplete: true, mode: 'journey' })
  enterExplore('world')
}

export function openIsland(id: IslandId, tab?: string) {
  useWorld.getState().openPanel(id, tab ?? ISLAND_MAP[id].defaultTab)
}

/** Click on an island: open it if we're already there, otherwise travel. */
export function selectIsland(id: IslandId) {
  const s = useWorld.getState()
  if (s.mode === 'intro') return
  if (s.mode === 'journey') {
    if (chapterAt(runtime.progress).island === id) openIsland(id)
    else travelTo(id)
    return
  }
  if (s.focus === id && s.arrived) openIsland(id)
  else travelTo(id)
}

/* ── Resume after a reload ─────────────────────────────────────────────────────────────── */

const SPOT_KEY = 'ssnhacks:spot'
const SPOT_MAX_AGE = 30 * 60_000

export interface Spot {
  mode: 'journey' | 'explore'
  progress: number
  focus: IslandId | 'world'
  panel: { island: IslandId; tab: string } | null
  at: number
}

/** Remember where the visitor is (this tab only), so a reload can offer to put them back. */
export function saveSpot() {
  const s = useWorld.getState()
  if (!s.introComplete || s.mode === 'intro') return
  const spot: Spot = {
    mode: s.mode,
    progress: runtime.progress,
    focus: s.focus,
    panel: s.panel ? { island: s.panel.island, tab: s.panel.tab } : null,
    at: Date.now(),
  }
  try {
    sessionStorage.setItem(SPOT_KEY, JSON.stringify(spot))
  } catch {
    /* storage unavailable */
  }
}

export function savedSpot(): Spot | null {
  try {
    const spot = JSON.parse(sessionStorage.getItem(SPOT_KEY) ?? 'null') as Spot | null
    if (!spot || Date.now() - spot.at > SPOT_MAX_AGE || !(spot.progress >= 0 && spot.progress <= 1)) return null
    if (spot.focus !== 'world' && !ISLAND_MAP[spot.focus]) return null
    return spot
  } catch {
    return null
  }
}

export function forgetSpot() {
  try {
    sessionStorage.removeItem(SPOT_KEY)
  } catch {
    /* noop */
  }
}

/** Skip the intro and fly straight back to a remembered spot. */
export function resumeSpot(spot: Spot) {
  const s = useWorld.getState()
  if (s.started) return
  gsap.killTweensOf(runtime)
  runtime.introT = 1
  s.set({ started: true, introComplete: true, mode: 'journey' })
  runtime.lenis?.start()
  if (spot.mode === 'explore') {
    enterExplore(spot.focus)
  } else {
    flyToJourneyPoint(spot.progress, 'world')
  }
  if (spot.panel) {
    const { island, tab } = spot.panel
    window.setTimeout(() => useWorld.getState().openPanel(island, tab), 2600)
  }
}
