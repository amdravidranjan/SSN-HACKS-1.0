import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import fontJson from '@/assets/fonts/unbounded_800.typeface.json'

let font: ReturnType<FontLoader['parse']> | null = null

export function textGeometry(text: string, size: number, depth: number, bevel = true) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!font) font = new FontLoader().parse(fontJson as any)
  const g = new TextGeometry(text, {
    font,
    size,
    depth,
    curveSegments: 6,
    bevelEnabled: bevel,
    bevelThickness: depth * 0.12,
    bevelSize: size * 0.022,
    bevelSegments: 2,
  })
  g.computeBoundingBox()
  const bb = g.boundingBox!
  g.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -depth / 2)
  return g
}
