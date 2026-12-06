import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mulberry32, rpick } from '@/lib/random'
import { scatter, type ScatterOpts, type Terrain } from './terrain'

export const windUniform = { value: 0 }

function windify(mat: MeshStandardMaterial, strength: number) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = windUniform
    shader.vertexShader =
      'uniform float uWind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = instanceMatrix[3].xyz;
        #else
          vec3 ip = vec3(0.0);
        #endif
        vec3 wp = (modelMatrix * vec4(ip, 1.0)).xyz;
        float hh = max(position.y - 1.0, 0.0);
        float sway = sin(uWind * 1.25 + wp.x * 0.21 + wp.z * 0.17) * 0.65 + sin(uWind * 2.7 + wp.z * 0.45) * 0.3;
        transformed.x += sway * ${strength.toFixed(3)} * hh * hh * 0.05;
        transformed.z += sway * ${strength.toFixed(3)} * hh * hh * 0.03;
        `,
      )
  }
  mat.customProgramCacheKey = () => `wind-${strength}`
  return mat
}

let geos: Record<string, BufferGeometry> | null = null
function getGeos() {
  if (geos) return geos
  const leafParts = [
    [0, 3.0, 0, 1.45],
    [0.78, 2.5, 0.35, 1.05],
    [-0.68, 2.6, -0.42, 1.1],
    [0.12, 3.75, -0.2, 0.9],
  ].map(([x, y, z, r]) => new IcosahedronGeometry(r, 1).translate(x, y, z))
  const coneParts = [
    [1.35, 2.3, 2.0],
    [1.05, 2.0, 3.05],
    [0.72, 1.7, 4.0],
  ].map(([r, h, y]) => new ConeGeometry(r, h, 7).translate(0, y, 0))
  geos = {
    trunk: new CylinderGeometry(0.13, 0.24, 2.6, 5).translate(0, 1.3, 0),
    leaves: mergeGeometries(leafParts)!,
    coniferTrunk: new CylinderGeometry(0.1, 0.2, 1.8, 5).translate(0, 0.9, 0),
    conifer: mergeGeometries(coneParts)!,
    bush: new IcosahedronGeometry(0.85, 0).scale(1, 0.72, 1).translate(0, 0.35, 0),
    rock: new IcosahedronGeometry(0.7, 0).scale(1, 0.6, 0.9).translate(0, 0.2, 0),
  }
  return geos
}

let mats: Record<string, Material> | null = null
export function getVegetationMaterials() {
  if (mats) return mats
  mats = {
    trunk: new MeshStandardMaterial({ color: '#6a4f37', roughness: 0.95 }),
    leaves: windify(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, flatShading: true }), 1),
    conifer: windify(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }), 0.6),
    bush: windify(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }), 0.4),
    rock: new MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }),
  }
  return mats
}

export type FoliagePalette = 'lush' | 'rugged' | 'summit'

const LEAF: Record<FoliagePalette, string[]> = {
  lush: ['#4d7a35', '#5c8a3c', '#6a9a44', '#3f6a30', '#7aa64e', '#86a649', '#557f36'],
  rugged: ['#4b5a3a', '#3e4b33', '#56603f', '#46523a'],
  summit: ['#557f36', '#669542', '#79a64b', '#477233', '#8bb055', '#5e8a3a'],
}
const AUTUMN = ['#c98b3a', '#d7a548', '#b9733a', '#e0b85a']
const CONIFER = ['#2f5a37', '#3a6a3e', '#45744a', '#2c4f35', '#365e3b']
const BUSH = ['#5d8b3d', '#6f9a48', '#4f7a36', '#8aa356', '#668f40']
const ROCK = ['#a9998a', '#8f8273', '#b8a894', '#7a6f63']

function InstancedSet({
  geometry,
  material,
  matrices,
  colors,
}: {
  geometry: BufferGeometry
  material: Material
  matrices: Matrix4[]
  colors?: Color[]
}) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    matrices.forEach((mat, i) => {
      m.setMatrixAt(i, mat)
      if (colors) m.setColorAt(i, colors[i])
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [matrices, colors])
  if (matrices.length === 0) return null
  return <instancedMesh key={matrices.length} ref={ref} args={[geometry, material, matrices.length]} />
}

interface ForestProps extends Omit<ScatterOpts, 'count'> {
  terrain: Terrain
  count: number
  conifer?: number
  bushes?: number
  rocks?: number
  palette?: FoliagePalette
  autumn?: number
  scale?: number
}

const _q = new Quaternion()
const _s = new Vector3()
const _p = new Vector3()
const UP = new Vector3(0, 1, 0)

export function Forest({
  terrain,
  count,
  conifer = 0.3,
  bushes = 0,
  rocks = 0,
  palette = 'lush',
  autumn = 0.05,
  scale = 1,
  ...opts
}: ForestProps) {
  const g = getGeos()
  const m = getVegetationMaterials()
  const data = useMemo(() => {
    const rnd = mulberry32((opts.seed ?? terrain.spec.seed) * 31 + 9)
    const items = scatter(terrain, { ...opts, count })
    const trees = { trunk: [] as Matrix4[], leaves: [] as Matrix4[], leafColors: [] as Color[] }
    const pines = { trunk: [] as Matrix4[], leaves: [] as Matrix4[], leafColors: [] as Color[] }
    for (const it of items) {
      const isPine = rnd() < conifer
      const s = it.s * scale * (isPine ? 1.1 : 1)
      _q.setFromAxisAngle(UP, it.rot)
      const mat = new Matrix4().compose(_p.set(it.x, it.y - 0.15, it.z), _q, _s.set(s, s * (0.9 + rnd() * 0.3), s))
      const set = isPine ? pines : trees
      set.trunk.push(mat)
      set.leaves.push(mat)
      const pal = isPine ? CONIFER : rnd() < autumn ? AUTUMN : LEAF[palette]
      set.leafColors.push(new Color(rpick(rnd, pal)).multiplyScalar(0.92 + rnd() * 0.16))
    }
    const bushItems = bushes ? scatter(terrain, { ...opts, count: bushes, minDist: 1.1, seed: (opts.seed ?? 1) * 3 + 77 }) : []
    const bushM: Matrix4[] = []
    const bushC: Color[] = []
    for (const it of bushItems) {
      _q.setFromAxisAngle(UP, it.rot)
      bushM.push(new Matrix4().compose(_p.set(it.x, it.y - 0.1, it.z), _q, _s.setScalar(it.s * scale * 0.9)))
      bushC.push(new Color(rpick(rnd, BUSH)))
    }
    const rockItems = rocks ? scatter(terrain, { ...opts, count: rocks, minDist: 1.2, fMax: 0.97, seed: (opts.seed ?? 1) * 5 + 13 }) : []
    const rockM: Matrix4[] = []
    const rockC: Color[] = []
    for (const it of rockItems) {
      _q.setFromAxisAngle(UP, it.rot)
      rockM.push(new Matrix4().compose(_p.set(it.x, it.y - 0.05, it.z), _q, _s.setScalar(it.s * scale * 1.1)))
      rockC.push(new Color(rpick(rnd, ROCK)))
    }
    return { trees, pines, bushM, bushC, rockM, rockC }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terrain, count, conifer, bushes, rocks, palette, autumn, scale])

  return (
    <group>
      <InstancedSet geometry={g.trunk} material={m.trunk} matrices={data.trees.trunk} />
      <InstancedSet geometry={g.leaves} material={m.leaves} matrices={data.trees.leaves} colors={data.trees.leafColors} />
      <InstancedSet geometry={g.coniferTrunk} material={m.trunk} matrices={data.pines.trunk} />
      <InstancedSet geometry={g.conifer} material={m.conifer} matrices={data.pines.leaves} colors={data.pines.leafColors} />
      <InstancedSet geometry={g.bush} material={m.bush} matrices={data.bushM} colors={data.bushC} />
      <InstancedSet geometry={g.rock} material={m.rock} matrices={data.rockM} colors={data.rockC} />
    </group>
  )
}
