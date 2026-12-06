import { useMemo } from 'react'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, ShaderMaterial } from 'three'
import { atmo, GLSL_NOISE } from '../environment/atmosphere'
import { CloudLayer, type Puff } from '../environment/CloudLayer'
import { M } from '../materials'
import type { Terrain } from '../terrain/terrain'

let fallMaterial: ShaderMaterial | null = null
function getFallMaterial() {
  if (fallMaterial) return fallMaterial
  fallMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    fog: false,
    uniforms: {
      uTime: atmo.uTime,
      uLit: atmo.uCloudLit,
      uFogColor: atmo.uFogColor,
      uFogDensity: atmo.uFogDensity,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vDist;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uLit; uniform vec3 uFogColor; uniform float uFogDensity;
      varying vec2 vUv; varying float vDist;
      ${GLSL_NOISE}
      void main() {
        float s1 = vnoise(vec2(vUv.x * 16.0, vUv.y * 5.0 - uTime * 1.9));
        float s2 = vnoise(vec2(vUv.x * 38.0 + 3.0, vUv.y * 11.0 - uTime * 3.1));
        float foam = smoothstep(0.42, 0.95, s1 * 0.62 + s2 * 0.5);
        vec3 deep = vec3(0.32, 0.56, 0.6);
        vec3 col = mix(deep, vec3(1.0), foam * 0.85 + 0.15) * mix(uLit, vec3(1.0), 0.4);
        float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
        float fade = smoothstep(1.0, 0.5, vUv.y) * smoothstep(0.0, 0.015, vUv.y);
        float a = edge * fade * (0.5 + foam * 0.5);
        float fog = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
        col = mix(col, uFogColor, fog);
        gl_FragColor = vec4(col * 1.15, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  return fallMaterial
}

function fallGeometry(width: number, length: number) {
  const rows = 32
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= rows; j++) {
    const u = j / rows
    const w = width * (1 + u * 0.9)
    const y = -u * length
    const z = Math.pow(u, 1.5) * length * 0.13 + u * 1.5
    pos.push(-w / 2, y, z, w / 2, y, z)
    uv.push(0, u, 1, u)
  }
  for (let j = 0; j < rows; j++) {
    const a = j * 2
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

export function Waterfall({
  terrain,
  angle,
  width = 3,
  length = 70,
  mist = true,
}: {
  terrain: Terrain
  angle: number
  width?: number
  length?: number
  mist?: boolean
}) {
  const geometry = useMemo(() => fallGeometry(width, length), [width, length])
  const r = terrain.radiusAt(angle) - 0.4
  const x = Math.cos(angle) * r
  const z = Math.sin(angle) * r
  const y = terrain.heightAt(x, z) + 0.05
  const rotY = Math.atan2(Math.cos(angle), Math.sin(angle))
  const puffs = useMemo<Puff[]>(
    () => [
      { pos: [0, -length * 0.72, length * 0.16], scale: width * 7, squash: 0.6, seed: 0.2 },
      { pos: [width * 1.2, -length * 0.85, length * 0.2], scale: width * 9, squash: 0.55, seed: 0.6 },
      { pos: [0, -1.2, 1.4], scale: width * 2.2, squash: 0.6, seed: 0.9 },
    ],
    [width, length],
  )
  return (
    <group position={[x, y, z]} rotation={[0, rotY, 0]}>
      <mesh geometry={geometry} material={getFallMaterial()} renderOrder={8} userData={{ noShadow: true }} raycast={() => null} />
      {mist && <CloudLayer puffs={puffs} opacity={0.75} renderOrder={9} />}
    </group>
  )
}

export function Pool({ x, z, y, r }: { x: number; z: number; y: number; r: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} material={M.water} receiveShadow>
        <circleGeometry args={[r, 40]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} material={M.stone}>
        <ringGeometry args={[r, r + 0.45, 40]} />
      </mesh>
    </group>
  )
}
