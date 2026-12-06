import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three'
import { mulberry32 } from '@/lib/random'

let cached: CanvasTexture | null = null

/**
 * A 2×2 atlas of procedurally painted cumulus puffs.
 * RGB stores self-shadowing (bright tops, darker bellies), alpha stores density.
 */
export function getCloudAtlas() {
  if (cached) return cached
  const size = 512
  const cell = size / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const rnd = mulberry32(42)

  for (let v = 0; v < 4; v++) {
    const ox = (v % 2) * cell
    const oy = Math.floor(v / 2) * cell
    const layer = document.createElement('canvas')
    layer.width = cell
    layer.height = cell
    const c = layer.getContext('2d')!
    const blobs = 16 + Math.floor(rnd() * 8)
    for (let i = 0; i < blobs; i++) {
      const t = i / blobs
      const ang = rnd() * Math.PI * 2
      const spread = 0.26 + rnd() * 0.08
      const x = cell * (0.5 + Math.cos(ang) * spread * (0.35 + rnd() * 0.7))
      // Flatter bottoms, billowing tops.
      const y = cell * (0.56 - Math.abs(Math.sin(ang)) * spread * 0.55 * (0.4 + rnd()) + t * 0.02)
      const r = cell * (0.1 + rnd() * 0.12) * (v === 3 ? 1.25 : 1)
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, 'rgba(255,255,255,0.95)')
      g.addColorStop(0.55, 'rgba(255,255,255,0.55)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
    // Fine wisps to break up the silhouette.
    for (let i = 0; i < 90; i++) {
      const x = cell * (0.18 + rnd() * 0.64)
      const y = cell * (0.25 + rnd() * 0.45)
      const r = cell * (0.015 + rnd() * 0.04)
      c.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
    // Self-shadowing: darken toward the base.
    c.globalCompositeOperation = 'source-atop'
    const shade = c.createLinearGradient(0, cell * 0.2, 0, cell * 0.78)
    shade.addColorStop(0, 'rgb(255,255,255)')
    shade.addColorStop(0.55, 'rgb(205,205,205)')
    shade.addColorStop(1, 'rgb(120,120,120)')
    c.fillStyle = shade
    c.fillRect(0, 0, cell, cell)
    c.globalCompositeOperation = 'source-over'

    ctx.save()
    ctx.filter = 'blur(3px)'
    ctx.drawImage(layer, ox, oy)
    ctx.restore()
  }

  const tex = new CanvasTexture(canvas)
  tex.minFilter = LinearMipmapLinearFilter
  tex.magFilter = LinearFilter
  tex.generateMipmaps = true
  cached = tex
  return tex
}

let glowCached: CanvasTexture | null = null
export function getGlowTexture() {
  if (glowCached) return glowCached
  const s = 256
  const canvas = document.createElement('canvas')
  canvas.width = s
  canvas.height = s
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(0, 0, s, s)
  glowCached = new CanvasTexture(canvas)
  return glowCached
}
