import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Matrix4,
  Quaternion,
  ShaderMaterial,
  Shape,
  Vector3,
  type Material,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useGlow } from './hooks'

const _up = new Vector3(0, 1, 0)

/** Cylinder oriented between two points. */
export function beamMatrix(a: Vector3, b: Vector3, out = new Matrix4()) {
  const dir = new Vector3().subVectors(b, a)
  const len = dir.length()
  const q = new Quaternion().setFromUnitVectors(_up, dir.clone().normalize())
  return out.compose(new Vector3().addVectors(a, b).multiplyScalar(0.5), q, new Vector3(1, len, 1))
}

export function Beam({
  from,
  to,
  radius = 0.2,
  material,
  segments = 6,
  box = false,
  width = 1,
  height = 1,
}: {
  from: [number, number, number]
  to: [number, number, number]
  radius?: number
  material: Material
  segments?: number
  box?: boolean
  width?: number
  height?: number
}) {
  const m = useMemo(() => beamMatrix(new Vector3(...from), new Vector3(...to)), [from, to])
  const pos = new Vector3()
  const quat = new Quaternion()
  const scl = new Vector3()
  m.decompose(pos, quat, scl)
  return (
    <mesh position={pos} quaternion={quat} scale={scl} material={material} castShadow>
      {box ? <boxGeometry args={[width, 1, height]} /> : <cylinderGeometry args={[radius, radius, 1, segments]} />}
    </mesh>
  )
}

export function mergeTransformed(geo: BufferGeometry, matrices: Matrix4[]) {
  const list = matrices.map((m) => geo.clone().applyMatrix4(m))
  return mergeGeometries(list) ?? geo
}

export function scaleUV(geo: BufferGeometry, sx: number, sy: number) {
  const uv = geo.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy)
  uv.needsUpdate = true
  return geo
}

/** Horizontal ring-sector slab (roofs, terraces). Angle 0 = +x, π/2 = −z. */
export function arcSlab(inner: number, outer: number, start: number, length: number, depth: number) {
  const s = new Shape()
  s.absarc(0, 0, outer, start, start + length, false)
  s.absarc(0, 0, inner, start + length, start, true)
  s.closePath()
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 32 })
  g.rotateX(-Math.PI / 2)
  return g
}

export function BlinkLight({
  position,
  color = '#ff6a3d',
  size = 0.3,
  speed = 2.4,
  phase = 0,
}: {
  position: [number, number, number]
  color?: string
  size?: number
  speed?: number
  phase?: number
}) {
  const mat = useGlow(color, 1.5, 6, { flicker: 0.9, speed, phase })
  return (
    <mesh position={position} material={mat}>
      <sphereGeometry args={[size, 10, 8]} />
    </mesh>
  )
}

let beamMat: ShaderMaterial | null = null
export function getBeamMaterial() {
  if (beamMat) return beamMat
  beamMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    toneMapped: false,
    uniforms: { uColor: { value: new Vector3(1.0, 0.72, 0.38) }, uOpacity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
      void main() {
        float fade = pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.04, vUv.y);
        float shimmer = 0.75 + 0.25 * sin(vUv.y * 40.0 - uTime * 3.0);
        gl_FragColor = vec4(uColor * 2.2 * shimmer, fade * uOpacity);
      }
    `,
  })
  return beamMat
}

/** Shared beacon beam material instances (each needs own opacity). */
export function makeBeamMaterial(color: [number, number, number]) {
  const m = getBeamMaterial().clone()
  m.uniforms.uColor.value = new Vector3(...color)
  return m
}

export function useTime(cb: (t: number, dt: number) => void) {
  useFrame(({ clock }, dt) => cb(clock.elapsedTime, dt))
}

export const unitCylinder = new CylinderGeometry(1, 1, 1, 12)
