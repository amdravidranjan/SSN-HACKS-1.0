import { Vector3 } from 'three'
import type Lenis from 'lenis'
import { INTRO_POSE } from '@/config/journey'

export interface TransitionRequest {
  toPos: Vector3
  toTarget: Vector3
  toFov?: number
  duration?: number
  clouds?: boolean
  onDone?: () => void
}

export interface ExploreZone {
  center: Vector3
  maxOffset: number
  minY: number
  maxY: number
  minRadius: number
  maxRadius: number
}

/**
 * Mutable, per-frame world state that must never trigger React renders
 * (camera pose, scroll progress, input). React state lives in the zustand store.
 */
export const runtime = {
  progress: 0,
  introT: 0,
  day: 0,
  dayTarget: 0,
  time: 0,
  camPos: INTRO_POSE.pos.clone(),
  camTarget: INTRO_POSE.target.clone(),
  camHeading: 0,
  pointer: { x: 0, y: 0 },
  keys: new Set<string>(),
  move: { x: 0, y: 0, z: 0 },
  transition: null as TransitionRequest | null,
  transitionT: 0,
  transitionActive: false,
  transitionClouds: [] as Vector3[],
  lenis: null as Lenis | null,
  explore: {
    target: new Vector3(),
    goal: new Vector3(),
    az: 0,
    goalAz: 0,
    polar: 1,
    goalPolar: 1,
    radius: 300,
    goalRadius: 300,
    zone: {
      center: new Vector3(0, 20, 0),
      maxOffset: 220,
      minY: -20,
      maxY: 120,
      minRadius: 120,
      maxRadius: 600,
    } as ExploreZone,
    initialised: false,
  },
}
