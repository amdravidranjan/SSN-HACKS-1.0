import { createNoise2D, createNoise3D } from 'simplex-noise'
import { mulberry32 } from './random'

export function makeNoise(seed: number) {
  const rnd = mulberry32(seed)
  const n2 = createNoise2D(rnd)
  const n3 = createNoise3D(rnd)
  const fbm2 = (x: number, y: number, octaves = 4) => {
    let v = 0
    let a = 0.5
    let f = 1
    let norm = 0
    for (let i = 0; i < octaves; i++) {
      v += a * n2(x * f, y * f)
      norm += a
      a *= 0.5
      f *= 2.03
    }
    return v / norm
  }
  return { n2, n3, fbm2 }
}
export type Noise = ReturnType<typeof makeNoise>
