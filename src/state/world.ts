import { create } from 'zustand'
import type { IslandId } from '@/config/world'
import type { ChapterId } from '@/config/journey'
import { detectQuality, type Quality } from '@/config/quality'

export type Mode = 'intro' | 'journey' | 'explore'

export interface PanelState {
  island: IslandId
  tab: string
}

interface WorldState {
  mode: Mode
  started: boolean
  introComplete: boolean
  loadProgress: number
  fontsReady: boolean
  worldReady: boolean
  chapter: ChapterId
  focus: IslandId | 'world'
  arrived: boolean
  hovered: IslandId | null
  travelTarget: IslandId | null
  /** A direct flight in journey mode is in progress (journey text is hidden until it lands). */
  journeyFlight: boolean
  panel: PanelState | null
  mapOpen: boolean
  settingsOpen: boolean
  classic: boolean
  quality: Quality
  qualityAuto: boolean
  reducedMotion: boolean
  markersVisible: boolean
  toast: { id: number; text: string } | null
  arrivalBanner: { id: number; island: IslandId } | null

  set: (p: Partial<WorldState>) => void
  openPanel: (island: IslandId, tab?: string) => void
  closePanel: () => void
  setHovered: (id: IslandId | null) => void
  showToast: (text: string) => void
}

const prefersReduced =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export const useWorld = create<WorldState>((set, get) => ({
  mode: 'intro',
  started: false,
  introComplete: false,
  loadProgress: 0,
  fontsReady: false,
  worldReady: false,
  chapter: 'awakening',
  focus: 'world',
  arrived: false,
  hovered: null,
  travelTarget: null,
  journeyFlight: false,
  panel: null,
  mapOpen: false,
  settingsOpen: false,
  classic: false,
  quality: detectQuality(),
  qualityAuto: true,
  reducedMotion: !!prefersReduced,
  markersVisible: false,
  toast: null,
  arrivalBanner: null,

  set: (p) => set(p),
  openPanel: (island, tab) => {
    set({ panel: { island, tab: tab ?? '' }, mapOpen: false, settingsOpen: false })
  },
  closePanel: () => set({ panel: null }),
  setHovered: (id) => {
    if (get().hovered !== id) set({ hovered: id })
  },
  showToast: (text) => {
    const id = Date.now()
    set({ toast: { id, text } })
    window.setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null })
    }, 3200)
  },
}))
