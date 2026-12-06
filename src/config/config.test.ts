import { describe, expect, it } from 'vitest'
import { ISLANDS, ISLAND_MAP, ISLAND_ORDER, islandView, localToWorld } from './world'
import { CHAPTERS, ISLAND_PROGRESS, KEYFRAMES, chapterAt } from './journey'
import { EVENT, PRIZES } from '@/data/event'
import { journeyPose, makePose } from '@/world/journeyPath'

// These tests guard the hand-tuned content and camera configuration, so that
// editing copy or adding a keyframe can't silently break the journey.

describe('islands', () => {
  it('has seven islands with unique ids and codes, in order', () => {
    expect(ISLANDS).toHaveLength(7)
    expect(new Set(ISLANDS.map((i) => i.id)).size).toBe(7)
    expect(new Set(ISLANDS.map((i) => i.code)).size).toBe(7)
    ISLANDS.forEach((isl, k) => expect(isl.index).toBe(k + 1))
    expect(ISLAND_ORDER).toEqual(ISLANDS.map((i) => i.id))
  })

  it('every island has the copy a newcomer needs', () => {
    for (const isl of ISLANDS) {
      expect(isl.name.trim(), isl.id).not.toBe('')
      expect(isl.sections.trim(), isl.id).not.toBe('')
      expect(isl.summary.trim(), isl.id).not.toBe('')
      expect(isl.hotspots.length, isl.id).toBeGreaterThan(0)
    }
  })

  it('every island has a short plain-language name for navigation (≤ 22 characters)', () => {
    for (const isl of ISLANDS) {
      expect(isl.plain.trim(), isl.id).not.toBe('')
      expect(isl.plain.length, isl.id).toBeLessThanOrEqual(22)
    }
  })

  it('mobile summaries are short (≤ 90 characters) and shorter than the full summary', () => {
    for (const isl of ISLANDS) {
      expect(isl.summaryShort.trim(), isl.id).not.toBe('')
      expect(isl.summaryShort.length, isl.id).toBeLessThanOrEqual(90)
      expect(isl.summaryShort.length, isl.id).toBeLessThan(isl.summary.length)
    }
  })

  it('default tab is one of the island hotspot tabs', () => {
    for (const isl of ISLANDS) {
      expect(isl.hotspots.map((h) => h.tab), isl.id).toContain(isl.defaultTab)
    }
  })

  it('island images live under /images/', () => {
    for (const isl of ISLANDS) expect(isl.image).toMatch(/^\/images\/.+\.webp$/)
  })

  it('localToWorld maps the island origin to its world position', () => {
    for (const isl of ISLANDS) {
      const p = localToWorld(isl.id, [0, 0, 0])
      expect(p.toArray()).toEqual(isl.position)
    }
  })

  it('each island view looks at a point near its island', () => {
    for (const isl of ISLANDS) {
      const v = islandView(isl.id)
      const centre = localToWorld(isl.id, [0, 0, 0])
      expect(v.target.distanceTo(centre), isl.id).toBeLessThan(isl.radius * 2)
    }
  })
})

describe('journey', () => {
  it('keyframes are strictly increasing from 0 to 1', () => {
    expect(KEYFRAMES[0].p).toBe(0)
    expect(KEYFRAMES[KEYFRAMES.length - 1].p).toBe(1)
    for (let k = 1; k < KEYFRAMES.length; k++) {
      expect(KEYFRAMES[k].p, `keyframe ${k}`).toBeGreaterThan(KEYFRAMES[k - 1].p)
    }
  })

  it('chapters are contiguous and cover the whole scroll', () => {
    expect(CHAPTERS[0].from).toBe(0)
    expect(CHAPTERS[CHAPTERS.length - 1].to).toBeGreaterThanOrEqual(1)
    for (let k = 1; k < CHAPTERS.length; k++) {
      expect(CHAPTERS[k].from, CHAPTERS[k].id).toBe(CHAPTERS[k - 1].to)
    }
  })

  it('jumping to an island lands inside that island’s chapter', () => {
    for (const id of ISLAND_ORDER) {
      expect(chapterAt(ISLAND_PROGRESS[id]).island, id).toBe(id)
    }
  })

  it('every chapter island exists', () => {
    for (const c of CHAPTERS) if (c.island) expect(ISLAND_MAP[c.island]).toBeDefined()
  })

  it('camera path is finite and continuous across the whole scroll', () => {
    const pose = makePose()
    const prev = makePose()
    for (const aspect of [16 / 9, 9 / 19]) {
      journeyPose(0, aspect, prev)
      for (let s = 1; s <= 2000; s++) {
        journeyPose(s / 2000, aspect, pose)
        expect(Number.isFinite(pose.pos.x + pose.pos.y + pose.pos.z + pose.fov)).toBe(true)
        // A tiny scroll step should never teleport the camera.
        expect(pose.pos.distanceTo(prev.pos), `step ${s} @ ${aspect.toFixed(2)}`).toBeLessThan(25)
        prev.pos.copy(pose.pos)
      }
    }
  })
})

describe('event data', () => {
  it('prize amounts add up to the advertised pool', () => {
    expect(PRIZES.reduce((sum, p) => sum + p.amount, 0)).toBe(EVENT.prizePool)
  })

  it('key dates are in order', () => {
    const t = (iso: string) => new Date(iso).getTime()
    expect(t(EVENT.registrationCloseISO)).toBeLessThan(t(EVENT.startISO))
    expect(t(EVENT.startISO)).toBeLessThan(t(EVENT.endISO))
    expect(t(EVENT.endISO)).toBeLessThanOrEqual(t(EVENT.resultsISO))
  })

  it('hackathon window is 24 hours', () => {
    expect(new Date(EVENT.endISO).getTime() - new Date(EVENT.startISO).getTime()).toBe(24 * 3600 * 1000)
  })
})
