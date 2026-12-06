export type Quality = 'high' | 'balanced' | 'lite'

export interface QualityProfile {
  dpr: [number, number]
  shadows: boolean
  post: boolean
  smaa: boolean
  clouds: number
  trees: number
  islets: number
  vessels: number
  detail: number
  sparkles: boolean
}

export const QUALITY: Record<Quality, QualityProfile> = {
  high: { dpr: [1, 1.75], shadows: true, post: true, smaa: true, clouds: 1, trees: 1, islets: 1, vessels: 1, detail: 1, sparkles: true },
  balanced: { dpr: [1, 1.35], shadows: false, post: true, smaa: false, clouds: 0.7, trees: 0.75, islets: 0.7, vessels: 0.75, detail: 0.8, sparkles: true },
  lite: { dpr: [0.85, 1.25], shadows: false, post: false, smaa: false, clouds: 0.42, trees: 0.45, islets: 0.4, vessels: 0.5, detail: 0.6, sparkles: false },
}

export function detectQuality(): Quality {
  if (typeof window === 'undefined') return 'balanced'
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  if (coarse || small) return 'lite'
  let renderer = ''
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    }
  } catch {
    /* ignore */
  }
  const r = renderer.toLowerCase()
  if (/swiftshader|llvmpipe|software/.test(r)) return 'lite'
  if (/intel|uhd|iris|mali|adreno|powervr/.test(r)) return 'balanced'
  if ((navigator.hardwareConcurrency || 4) <= 4) return 'balanced'
  return 'high'
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
