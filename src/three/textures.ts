import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { SPONSORS, type Sponsor } from '@/data/sponsors'
import { EVENT, SCHEDULE } from '@/data/event'
import { mulberry32 } from '@/lib/random'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export function makeCanvasTexture(w: number, h: number, draw: Draw, srgb = true) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const tex = new CanvasTexture(canvas)
  if (srgb) tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function redraw(tex: CanvasTexture, draw: Draw) {
  const canvas = tex.image as HTMLCanvasElement
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  draw(ctx, canvas.width, canvas.height)
  tex.needsUpdate = true
}

const IVORY = '#f4ede0'
const AMBER = '#f3a849'
const TEAL = '#74e4d2'

function drawMark(ctx: CanvasRenderingContext2D, path: string, x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.fillStyle = color
  ctx.fill(new Path2D(path), 'evenodd')
  ctx.restore()
}

function frame(ctx: CanvasRenderingContext2D, w: number, h: number, color = 'rgba(244,237,224,0.35)') {
  ctx.strokeStyle = color
  ctx.lineWidth = 3
  const m = 18
  const l = 46
  ctx.beginPath()
  ctx.moveTo(m, m + l)
  ctx.lineTo(m, m)
  ctx.lineTo(m + l, m)
  ctx.moveTo(w - m - l, m)
  ctx.lineTo(w - m, m)
  ctx.lineTo(w - m, m + l)
  ctx.moveTo(w - m, h - m - l)
  ctx.lineTo(w - m, h - m)
  ctx.lineTo(w - m - l, h - m)
  ctx.moveTo(m + l, h - m)
  ctx.lineTo(m, h - m)
  ctx.lineTo(m, h - m - l)
  ctx.stroke()
}

export function sponsorPanelTexture(s: Sponsor) {
  return makeCanvasTexture(512, 768, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#101315')
    g.addColorStop(1, '#07090a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    const glow = ctx.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h * 0.4, w * 0.7)
    glow.addColorStop(0, s.color + '44')
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    frame(ctx, w, h)
    ctx.fillStyle = 'rgba(244,237,224,0.55)'
    ctx.font = '500 22px "Geist Mono"'
    ctx.textAlign = 'center'
    ctx.fillText(`${s.tier.toUpperCase()} SPONSOR`.replace('PARTNER SPONSOR', 'PARTNER'), w / 2, 92)
    drawMark(ctx, s.mark, w / 2 - 110, h * 0.4 - 110, 220, s.color)
    ctx.fillStyle = IVORY
    ctx.font = '700 40px "Unbounded"'
    ctx.fillText(s.name.toUpperCase(), w / 2, h * 0.73, w - 60)
    ctx.fillStyle = 'rgba(244,237,224,0.55)'
    ctx.font = '500 22px "Geist Mono"'
    ctx.fillText(s.sector.toUpperCase(), w / 2, h * 0.79, w - 60)
    ctx.fillStyle = s.color
    ctx.fillRect(w / 2 - 40, h * 0.86, 80, 4)
  })
}

export function billboardTexture(index: number) {
  const s = SPONSORS[index % SPONSORS.length]
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0a0c0d'
    ctx.fillRect(0, 0, w, h)
    frame(ctx, w, h)
    drawMark(ctx, s.mark, 90, h / 2 - 120, 240, s.color)
    ctx.fillStyle = 'rgba(244,237,224,0.55)'
    ctx.font = '500 28px "Geist Mono"'
    ctx.fillText('POWERING SSN HACKS 1.0', 400, h / 2 - 70)
    ctx.fillStyle = IVORY
    ctx.font = '700 64px "Unbounded"'
    ctx.fillText(s.name.toUpperCase(), 400, h / 2 + 20, w - 440)
    ctx.fillStyle = s.color
    ctx.font = '500 28px "Geist Mono"'
    ctx.fillText(`${s.tier.toUpperCase()} · ${s.sector.toUpperCase()}`, 400, h / 2 + 80, w - 440)
  })
}

export function padTexture() {
  return makeCanvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2
    ctx.fillStyle = '#2b2d2f'
    ctx.fillRect(0, 0, w, w)
    // Brushed concentric plates.
    for (let r = 40; r < c; r += 26) {
      ctx.strokeStyle = r % 52 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.arc(c, c, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = '#3a3c3e'
    ctx.beginPath()
    ctx.arc(c, c, c * 0.42, 0, Math.PI * 2)
    ctx.fill()
    ctx.save()
    ctx.translate(c, c)
    ctx.fillStyle = 'rgba(244,237,224,0.7)'
    ctx.font = '600 34px "Geist Mono"'
    ctx.textAlign = 'center'
    const text = 'SSN HACKS 1.0 · GATEWAY · LANDING PLATFORM 01 · THE ARCHIPELAGO · '
    for (let i = 0; i < text.length; i++) {
      ctx.save()
      ctx.rotate((i / text.length) * Math.PI * 2)
      ctx.fillText(text[i], 0, -c * 0.8)
      ctx.restore()
    }
    ctx.restore()
  })
}

export function padGlowTexture() {
  return makeCanvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, w)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 6
    for (const r of [0.92, 0.66, 0.42]) {
      ctx.beginPath()
      ctx.arc(c, c, c * r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.lineWidth = 10
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(c + Math.cos(a) * c * 0.86, c + Math.sin(a) * c * 0.86)
      ctx.lineTo(c + Math.cos(a) * c * 0.9, c + Math.sin(a) * c * 0.9)
      ctx.stroke()
    }
    // Approach chevrons.
    ctx.lineWidth = 14
    for (let k = 0; k < 3; k++) {
      const y = c + c * 0.5 + k * 34
      ctx.beginPath()
      ctx.moveTo(c - 60, y + 30)
      ctx.lineTo(c, y)
      ctx.lineTo(c + 60, y + 30)
      ctx.stroke()
    }
    ctx.font = '800 150px "Unbounded"'
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('01', c, c + 6)
  }, false)
}

export function facadeTexture() {
  const tex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5d7a7b'
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 4; x++) {
        const g = ctx.createLinearGradient(x * 64, y * 32, x * 64 + 64, y * 32 + 32)
        g.addColorStop(0, '#87a9a8')
        g.addColorStop(1, '#4a6566')
        ctx.fillStyle = g
        ctx.fillRect(x * 64 + 3, y * 32 + 3, 58, 26)
      }
    }
    ctx.fillStyle = '#d9d2c6'
    for (let x = 0; x < 4; x++) ctx.fillRect(x * 64, 0, 3, h)
    for (let y = 0; y < 8; y++) ctx.fillRect(0, y * 32, w, 3)
  })
  tex.wrapS = tex.wrapT = RepeatWrapping
  return tex
}

export function windowsTexture(seed = 3) {
  const rnd = mulberry32(seed)
  const tex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 4; x++) {
          const r = rnd()
          if (r < 0.42) continue
          ctx.fillStyle = r > 0.93 ? '#6fe9d8' : r > 0.7 ? '#ffd29a' : '#c88c4a'
          ctx.globalAlpha = 0.5 + rnd() * 0.5
          ctx.fillRect(x * 64 + 5, y * 32 + 6, 54, 20)
        }
      }
      ctx.globalAlpha = 1
    },
    true,
  )
  tex.wrapS = tex.wrapT = RepeatWrapping
  return tex
}

function daysUntil(iso: string) {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000))
}

export function arenaScreenTexture(kind: 'schedule' | 'live') {
  return makeCanvasTexture(1024, 576, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#0d1112')
    g.addColorStop(1, '#060708')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    // Scanlines.
    ctx.fillStyle = 'rgba(255,255,255,0.025)'
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1)
    frame(ctx, w, h, 'rgba(116,228,210,0.5)')
    ctx.textAlign = 'left'
    ctx.fillStyle = TEAL
    ctx.font = '500 24px "Geist Mono"'
    if (kind === 'schedule') {
      ctx.fillText('ARENA · SCHEDULE · DAY 01 — 20 FEB 2027', 60, 80)
      ctx.fillStyle = IVORY
      ctx.font = '700 46px "Unbounded"'
      ctx.fillText('THE BATTLEGROUND', 60, 150)
      const items = SCHEDULE[0].items.slice(0, 6)
      items.forEach((it, i) => {
        const y = 220 + i * 54
        ctx.fillStyle = it.highlight ? AMBER : 'rgba(244,237,224,0.55)'
        ctx.font = '500 28px "Geist Mono"'
        ctx.fillText(it.time, 60, y)
        ctx.fillStyle = it.highlight ? AMBER : IVORY
        ctx.font = '500 32px "Geist"'
        ctx.fillText(it.title, 200, y)
      })
    } else {
      ctx.fillText('LIVE · BROADCAST CHANNEL 04', 60, 80)
      ctx.fillStyle = 'rgba(244,237,224,0.55)'
      ctx.font = '500 26px "Geist Mono"'
      ctx.fillText('HACKING BEGINS IN', 60, 170)
      ctx.fillStyle = AMBER
      ctx.font = '800 170px "Unbounded"'
      ctx.fillText(String(daysUntil(EVENT.startISO)).padStart(2, '0'), 52, 350)
      ctx.fillStyle = IVORY
      ctx.font = '700 46px "Unbounded"'
      ctx.fillText('DAYS', 60, 420)
      ctx.fillStyle = 'rgba(244,237,224,0.6)'
      ctx.font = '500 26px "Geist Mono"'
      ctx.fillText('20 — 21 FEB 2027 · SSN COLLEGE OF ENGINEERING', 60, 500)
    }
  })
}

export function holoRingTexture() {
  const tex = makeCanvasTexture(2048, 128, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(0,0,0,0)'
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 64px "Geist Mono"'
    ctx.textBaseline = 'middle'
    const text = '  SSN HACKS 1.0 · 24 HOURS · ₹70,000 PRIZE POOL · 6 TRACKS · ARENA ISLAND ·'
    ctx.fillText(text, 0, h / 2)
    ctx.fillRect(0, 6, w, 3)
    ctx.fillRect(0, h - 9, w, 3)
  })
  tex.wrapS = RepeatWrapping
  return tex
}

export function fieldTexture() {
  return makeCanvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, w)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 5
    for (const r of [0.96, 0.7, 0.45]) {
      ctx.beginPath()
      ctx.arc(c, c, c * r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.lineWidth = 3
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(c + Math.cos(a) * c * 0.45, c + Math.sin(a) * c * 0.45)
      ctx.lineTo(c + Math.cos(a) * c * 0.96, c + Math.sin(a) * c * 0.96)
      ctx.stroke()
    }
  }, false)
}

export function summitDisplayTexture(kind: 'fame' | 'prize' | 'results') {
  return makeCanvasTexture(2048, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0e1011')
    g.addColorStop(1, '#060707')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(255,255,255,0.03)'
    for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 1)
    frame(ctx, w, h, 'rgba(243,168,73,0.55)')
    ctx.textAlign = 'center'
    if (kind === 'prize') {
      ctx.fillStyle = 'rgba(244,237,224,0.6)'
      ctx.font = '500 40px "Geist Mono"'
      ctx.fillText('SSN HACKS 1.0 · TOTAL PRIZE POOL', w / 2, 120)
      ctx.fillStyle = AMBER
      ctx.font = '800 220px "Unbounded"'
      ctx.fillText('₹70,000', w / 2, 360)
      ctx.fillStyle = 'rgba(244,237,224,0.6)'
      ctx.font = '500 34px "Geist Mono"'
      ctx.fillText('CHAMPIONS ₹30,000 · RUNNERS-UP ₹20,000 · THIRD ₹10,000 · AWARDS ₹10,000', w / 2, 450)
    } else if (kind === 'fame') {
      ctx.fillStyle = 'rgba(244,237,224,0.6)'
      ctx.font = '500 40px "Geist Mono"'
      ctx.fillText('THE SUMMIT · HALL OF FAME', w / 2, 130)
      ctx.fillStyle = IVORY
      ctx.font = 'italic 200px "Instrument Serif"'
      ctx.fillText('Your name here.', w / 2, 340)
      ctx.fillStyle = TEAL
      ctx.font = '500 34px "Geist Mono"'
      ctx.fillText('FIRST NAMES ETCHED 21 · 02 · 2027', w / 2, 440)
    } else {
      ctx.fillStyle = 'rgba(244,237,224,0.6)'
      ctx.font = '500 40px "Geist Mono"'
      ctx.fillText('FINAL RESULTS', w / 2, 130)
      ctx.fillStyle = IVORY
      ctx.font = '800 150px "Unbounded"'
      ctx.fillText('01 · 02 · 03', w / 2, 320)
      ctx.fillStyle = AMBER
      ctx.font = '500 36px "Geist Mono"'
      ctx.fillText('UNVEILED AT THE CLOSING CEREMONY · 21 FEB · 15:00 IST', w / 2, 440)
    }
  })
}
