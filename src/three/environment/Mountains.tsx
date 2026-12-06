import { useMemo } from 'react'
import { BufferGeometry, Float32BufferAttribute, ShaderMaterial } from 'three'
import { makeNoise } from '@/lib/noise'
import { atmo } from './atmosphere'

function ridgeGeometry(seed: number, radius: number, base: number, height: number, segments: number) {
  const N = makeNoise(seed)
  const rows = 5
  const pos: number[] = []
  const hf: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2
    const c = Math.cos(t)
    const s = Math.sin(t)
    // Ridged noise for jagged peaks.
    const ridge = 1 - Math.abs(N.n2(c * 3.2, s * 3.2))
    const big = N.n2(c * 1.3 + 4, s * 1.3 + 2) * 0.5 + 0.5
    const detail = N.n2(c * 14, s * 14) * 0.08
    const peak = Math.max(0.08, Math.pow(ridge, 2.2) * 0.75 + big * 0.45 + detail)
    const r = radius * (1 + N.n2(c * 2 + 9, s * 2) * 0.06)
    for (let j = 0; j <= rows; j++) {
      const f = j / rows
      const shoulder = Math.pow(f, 0.85)
      const y = base + height * peak * shoulder
      const rr = r + (1 - f) * 120
      pos.push(Math.sin(t) * rr, y, Math.cos(t) * rr)
      hf.push(f * peak)
    }
  }
  const stride = rows + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * stride + j
      const b = (i + 1) * stride + j
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('aHeight', new Float32BufferAttribute(hf, 1))
  g.setIndex(idx)
  return g
}

function mountainMaterial(haze: number) {
  return new ShaderMaterial({
    fog: false,
    uniforms: {
      uMountain: atmo.uMountain,
      uHorizon: atmo.uHorizon,
      uSunColor: atmo.uSunColor,
      uSunDir: atmo.uSunDir,
      uHaze: { value: haze },
    },
    vertexShader: /* glsl */ `
      attribute float aHeight;
      varying float vH;
      varying vec3 vWorld;
      void main() {
        vH = aHeight;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uMountain; uniform vec3 uHorizon; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uHaze;
      varying float vH; varying vec3 vWorld;
      void main() {
        vec3 col = mix(uHorizon, uMountain, 0.35 + vH * 0.55);
        // Snow caps on the tallest peaks, warmed by the sun.
        col = mix(col, mix(vec3(0.95), uSunColor, 0.4), smoothstep(0.62, 0.8, vH) * 0.55);
        vec3 dir = normalize(vWorld - cameraPosition);
        col += uSunColor * pow(max(dot(dir, uSunDir), 0.0), 12.0) * 0.25;
        col = mix(col, uHorizon, uHaze * (1.0 - vH * 0.4));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

export function Mountains() {
  const near = useMemo(() => ridgeGeometry(11, 2500, -90, 520, 220), [])
  const far = useMemo(() => ridgeGeometry(29, 3300, -90, 760, 180), [])
  const nearMat = useMemo(() => mountainMaterial(0.42), [])
  const farMat = useMemo(() => mountainMaterial(0.62), [])
  return (
    <group userData={{ noShadow: true }}>
      <mesh geometry={far} material={farMat} renderOrder={-9} frustumCulled={false} />
      <mesh geometry={near} material={nearMat} renderOrder={-8} frustumCulled={false} />
    </group>
  )
}
