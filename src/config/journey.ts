import { Vector3 } from 'three'
import { ISLAND_MAP, localToWorld, type IslandId, type V3 } from './world'

export type ChapterId = 'awakening' | 'vista' | 'arrival' | 'opens' | Exclude<IslandId, 'arrival'>

export interface Keyframe {
  p: number
  pos: Vector3
  target: Vector3
  fov: number
  hold?: boolean
  /** Screen-space framing shift (world units) that pushes the subject to the right of frame. */
  shift?: number
}

export interface Chapter {
  id: ChapterId
  scene: string
  title: string
  from: number
  to: number
  focus: IslandId | 'world'
  island?: IslandId
}

const v = (a: V3) => new Vector3(...a)
const polar = (deg: number, r: number, y: number) => {
  const a = (deg * Math.PI) / 180
  return new Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
}

function islandHold(id: IslandId, p: number, offset: V3, hold = true, shiftScale = 0.62): Keyframe {
  const cfg = ISLAND_MAP[id]
  const lp = cfg.viewLocal.position
  return {
    p,
    pos: localToWorld(id, [lp[0] + offset[0], lp[1] + offset[1], lp[2] + offset[2]]),
    target: localToWorld(id, cfg.viewLocal.target),
    fov: cfg.viewLocal.fov,
    hold,
    shift: cfg.radius * shiftScale,
  }
}

export const INTRO_POSE = {
  pos: new Vector3(0, -34, 660),
  target: new Vector3(-30, 30, 0),
}

export const KEYFRAMES: Keyframe[] = [
  // Scene 01 — the awakening: just above the cloud sea, the archipelago far away.
  { p: 0, pos: v([0, 22, 565]), target: v([0, 46, 0]), fov: 52, hold: true },
  // Scene 02 — the discovery: forward dolly with a slight tilt.
  { p: 0.09, pos: v([-46, 64, 430]), target: v([0, 30, 40]), fov: 50, hold: true },
  { p: 0.16, pos: v([-8, 46, 318]), target: v([0, 14, 150]), fov: 50 },
  // Scene 03 — arrival: descend onto the Gateway.
  { p: 0.215, pos: localToWorld('arrival', [26, 18, 66]), target: localToWorld('arrival', [-2, 6, 0]), fov: 48 },
  { p: 0.255, pos: localToWorld('arrival', [19, 11, 47]), target: localToWorld('arrival', [-3, 7.5, 1]), fov: 44, hold: true, shift: 10 },
  { p: 0.335, pos: localToWorld('arrival', [5, 12.5, 45]), target: localToWorld('arrival', [-3, 8.5, -1]), fov: 44, hold: true, shift: 10 },
  // Scene 04 — the world opens: crane out above the archipelago.
  { p: 0.385, pos: v([150, 200, 385]), target: v([0, 34, 0]), fov: 50, hold: true },
  { p: 0.425, pos: v([118, 194, 392]), target: v([-10, 36, 0]), fov: 50, hold: true },
  // Scene 05 — exploration: a dedicated composition for every island.
  islandHold('discovery', 0.47, [8, 3, 6]),
  islandHold('discovery', 0.525, [-8, -1, -6]),
  islandHold('commerce', 0.57, [-8, 3, 6]),
  islandHold('commerce', 0.625, [8, -1, -6]),
  islandHold('arena', 0.67, [8, 3, 6]),
  islandHold('arena', 0.725, [-8, -1, -6]),
  islandHold('community', 0.77, [-8, 3, 6]),
  islandHold('community', 0.825, [8, -1, -6]),
  islandHold('frontier', 0.865, [8, 3, 6]),
  islandHold('frontier', 0.905, [-8, -1, -6]),
  // Scene 06 — the summit: slow orbit around the monument.
  { p: 0.94, pos: polar(44, 250, 96), target: v([0, 66, 0]), fov: 50 },
  { p: 0.972, pos: polar(16, 200, 58), target: v([0, 66, 0]), fov: 52 },
  { p: 1, pos: polar(-14, 178, 40), target: v([0, 64, 0]), fov: 54, hold: true },
]

export const CHAPTERS: Chapter[] = [
  { id: 'awakening', scene: 'Scene 01', title: 'The awakening', from: 0, to: 0.06, focus: 'world' },
  { id: 'vista', scene: 'Scene 02', title: 'The discovery', from: 0.06, to: 0.19, focus: 'world' },
  { id: 'arrival', scene: 'Scene 03', title: 'Arrival', from: 0.19, to: 0.36, focus: 'arrival', island: 'arrival' },
  { id: 'opens', scene: 'Scene 04', title: 'The world opens', from: 0.36, to: 0.445, focus: 'world' },
  { id: 'discovery', scene: 'Scene 05', title: 'Discovery Island', from: 0.445, to: 0.545, focus: 'discovery', island: 'discovery' },
  { id: 'commerce', scene: 'Scene 05', title: 'Commerce Island', from: 0.545, to: 0.645, focus: 'commerce', island: 'commerce' },
  { id: 'arena', scene: 'Scene 05', title: 'Arena Island', from: 0.645, to: 0.745, focus: 'arena', island: 'arena' },
  { id: 'community', scene: 'Scene 05', title: 'Community Island', from: 0.745, to: 0.845, focus: 'community', island: 'community' },
  { id: 'frontier', scene: 'Scene 05', title: 'The Frontier', from: 0.845, to: 0.925, focus: 'frontier', island: 'frontier' },
  { id: 'summit', scene: 'Scene 06', title: 'The Summit', from: 0.925, to: 1.01, focus: 'summit', island: 'summit' },
]

/** Scroll progress at which each island is presented in Journey mode. */
export const ISLAND_PROGRESS: Record<IslandId, number> = {
  arrival: 0.29,
  discovery: 0.495,
  commerce: 0.595,
  arena: 0.695,
  community: 0.795,
  frontier: 0.885,
  summit: 1,
}

export function chapterAt(p: number): Chapter {
  for (const c of CHAPTERS) if (p >= c.from && p < c.to) return c
  return CHAPTERS[CHAPTERS.length - 1]
}

/**
 * Visual height of the journey scroll track, in viewport heights. Lower = less scrolling to see
 * everything. Keyframes use 0..1 progress, so they scale with this automatically. (Was 1100.)
 */
export const JOURNEY_LENGTH_VH = 720
