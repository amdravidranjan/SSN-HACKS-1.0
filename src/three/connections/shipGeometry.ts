import { BufferGeometry, CircleGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, Vector2 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

let cache: { hull: BufferGeometry; canopy: BufferGeometry; glow: BufferGeometry } | null = null

const flat = (g: BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g
  n.clearGroups()
  return n
}

/** A sleek ivory vessel, nose along +z. Returned as three merged geometries (hull, canopy, engine glow). */
export function getShipGeometry() {
  if (cache) return cache
  const profile = [
    [0, -3],
    [0.45, -2.75],
    [0.82, -1.7],
    [0.95, -0.2],
    [0.84, 1.4],
    [0.52, 2.5],
    [0.14, 3.1],
    [0, 3.25],
  ].map(([r, y]) => new Vector2(r, y))
  const hull = new LatheGeometry(profile, 18)
  hull.rotateX(Math.PI / 2)
  hull.scale(1.25, 0.62, 1)

  const wingShape = (s: number) => {
    const sh = new Shape()
    sh.moveTo(0.6 * s, 1.0)
    sh.lineTo(3.7 * s, -1.5)
    sh.lineTo(3.8 * s, -2.1)
    sh.lineTo(0.7 * s, -1.7)
    sh.closePath()
    return sh
  }
  const wings = [1, -1].map((s) => {
    const g = new ExtrudeGeometry(wingShape(s), { depth: 0.1, bevelEnabled: false })
    g.rotateX(Math.PI / 2)
    g.translate(0, -0.05, 0)
    return g
  })
  const finShape = new Shape()
  finShape.moveTo(-1.1, 0.25)
  finShape.lineTo(-2.6, 1.55)
  finShape.lineTo(-2.95, 1.55)
  finShape.lineTo(-2.7, 0.25)
  finShape.closePath()
  const fin = new ExtrudeGeometry(finShape, { depth: 0.08, bevelEnabled: false })
  fin.rotateY(-Math.PI / 2)
  fin.translate(0.04, 0, 0)
  const engines = [0.78, -0.78].map((x) => new CylinderGeometry(0.28, 0.34, 1.5, 12).rotateX(Math.PI / 2).translate(x, -0.06, -2.45))

  const canopy = new SphereGeometry(0.5, 16, 10).scale(0.78, 0.5, 1.45).translate(0, 0.36, 1.05)
  const glows = [
    ...[0.78, -0.78].map((x) => new CircleGeometry(0.26, 14).rotateY(Math.PI).translate(x, -0.06, -3.21)),
    new CircleGeometry(0.32, 14).rotateY(Math.PI).translate(0, 0, -3.02),
  ]
  cache = {
    hull: mergeGeometries([hull, ...wings, fin, ...engines].map(flat))!,
    canopy: flat(canopy),
    glow: mergeGeometries(glows.map(flat))!,
  }
  return cache
}
