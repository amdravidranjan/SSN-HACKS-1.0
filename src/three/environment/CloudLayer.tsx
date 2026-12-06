import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from 'three'
import { atmo } from './atmosphere'
import { getCloudAtlas } from './cloudTexture'

export interface Puff {
  pos: [number, number, number]
  scale: number
  squash?: number
  variant?: number
  seed?: number
}

interface Props {
  puffs: Puff[]
  opacity?: number
  drift?: number
  /** Wrap x drift within ±wrap (for the endless sea layer). */
  wrap?: number
  renderOrder?: number
  /** Dynamic layers re-read positions from this callback every frame. */
  dynamic?: (positions: Float32Array, scales: Float32Array) => number
  opacityRef?: { current: number }
}

const _v = new Vector3()

export function CloudLayer({ puffs, opacity = 1, drift = 0, wrap = 0, renderOrder = 2, dynamic, opacityRef }: Props) {
  const mesh = useRef<Mesh>(null)
  const count = puffs.length

  const { geometry, offsets, scales, variants, seeds, order } = useMemo(() => {
    const plane = new PlaneGeometry(1, 1)
    const g = new InstancedBufferGeometry()
    g.index = plane.index
    g.setAttribute('position', plane.getAttribute('position'))
    g.setAttribute('uv', plane.getAttribute('uv'))
    const offsets = new Float32Array(count * 3)
    const scales = new Float32Array(count * 2)
    const variants = new Float32Array(count)
    const seeds = new Float32Array(count)
    puffs.forEach((p, i) => {
      offsets.set(p.pos, i * 3)
      scales[i * 2] = p.scale
      scales[i * 2 + 1] = p.scale * (p.squash ?? 0.62)
      variants[i] = p.variant ?? i % 4
      seeds[i] = p.seed ?? ((i * 0.6180339) % 1)
    })
    g.setAttribute('aOffset', new InstancedBufferAttribute(offsets.slice(), 3))
    g.setAttribute('aScale', new InstancedBufferAttribute(scales.slice(), 2))
    g.setAttribute('aVariant', new InstancedBufferAttribute(variants.slice(), 1))
    g.setAttribute('aSeed', new InstancedBufferAttribute(seeds.slice(), 1))
    g.instanceCount = count
    return { geometry: g, offsets, scales, variants, seeds, order: new Uint16Array(count).map((_, i) => i) }
  }, [puffs, count])

  useEffect(() => () => geometry.dispose(), [geometry])

  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        uniforms: {
          uMap: { value: getCloudAtlas() },
          uTime: atmo.uTime,
          uLit: atmo.uCloudLit,
          uShadow: atmo.uCloudShadow,
          uSunDir: atmo.uSunDir,
          uSunColor: atmo.uSunColor,
          uFogColor: atmo.uFogColor,
          uFogDensity: atmo.uFogDensity,
          uOpacity: { value: opacity },
          uDrift: { value: drift },
          uWrap: { value: wrap },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aOffset; attribute vec2 aScale; attribute float aVariant; attribute float aSeed;
          uniform float uTime; uniform float uDrift; uniform float uWrap;
          varying vec2 vUv; varying float vVariant; varying float vDist; varying vec3 vWorld; varying float vNear;
          void main() {
            vec3 c = aOffset;
            c.x += uTime * uDrift * (0.6 + aSeed * 0.8);
            if (uWrap > 0.0) c.x = mod(c.x + uWrap, uWrap * 2.0) - uWrap;
            c.y += sin(uTime * 0.12 + aSeed * 31.0) * 0.8;
            vec4 mv = modelViewMatrix * vec4(c, 1.0);
            float rot = (aSeed - 0.5) * 0.5;
            vec2 p = position.xy * aScale;
            p = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * p;
            mv.xy += p;
            vDist = -mv.z;
            vNear = smoothstep(aScale.x * 0.08, aScale.x * 0.55, vDist);
            vUv = uv;
            vVariant = aVariant;
            vWorld = (modelMatrix * vec4(c, 1.0)).xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap; uniform vec3 uLit; uniform vec3 uShadow; uniform vec3 uSunDir; uniform vec3 uSunColor;
          uniform vec3 uFogColor; uniform float uFogDensity; uniform float uOpacity;
          varying vec2 vUv; varying float vVariant; varying float vDist; varying vec3 vWorld; varying float vNear;
          void main() {
            vec2 cell = vec2(mod(vVariant, 2.0), 1.0 - floor(vVariant / 2.0)) * 0.5;
            vec4 tex = texture2D(uMap, cell + vec2(vUv.x, vUv.y) * 0.5);
            float a = tex.a * uOpacity * vNear;
            if (a < 0.004) discard;
            float shade = clamp(tex.r * 1.05 + (vUv.y - 0.5) * 0.25, 0.0, 1.0);
            vec3 col = mix(uShadow, uLit, shade);
            vec3 viewDir = normalize(vWorld - cameraPosition);
            float phase = pow(max(dot(viewDir, uSunDir), 0.0), 6.0);
            col += uSunColor * phase * (1.0 - tex.a) * 1.4;
            col += uSunColor * phase * 0.18;
            float fog = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
            col = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
            gl_FragColor = vec4(col, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    material.uniforms.uOpacity.value = opacity
    material.uniforms.uDrift.value = drift
    material.uniforms.uWrap.value = wrap
  }, [material, opacity, drift, wrap])

  const frame = useRef(0)
  useFrame(({ camera }) => {
    const g = geometry
    if (opacityRef) material.uniforms.uOpacity.value = opacityRef.current
    let n = count
    if (dynamic) {
      n = dynamic(offsets, scales)
      g.instanceCount = n
      if (n === 0) return
    } else if (frame.current++ % 8 !== 0) return

    // Back-to-front sort so overlapping puffs blend correctly.
    const cam = camera.position
    const dist = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      _v.set(offsets[i * 3], offsets[i * 3 + 1], offsets[i * 3 + 2])
      dist[i] = _v.distanceToSquared(cam)
    }
    const idx = Array.from(order.subarray(0, n)).sort((a, b) => dist[b] - dist[a])
    const ao = g.getAttribute('aOffset') as InstancedBufferAttribute
    const as = g.getAttribute('aScale') as InstancedBufferAttribute
    const av = g.getAttribute('aVariant') as InstancedBufferAttribute
    const ad = g.getAttribute('aSeed') as InstancedBufferAttribute
    const o = ao.array as Float32Array
    const s = as.array as Float32Array
    const v = av.array as Float32Array
    const d = ad.array as Float32Array
    for (let k = 0; k < n; k++) {
      const i = idx[k]
      o[k * 3] = offsets[i * 3]
      o[k * 3 + 1] = offsets[i * 3 + 1]
      o[k * 3 + 2] = offsets[i * 3 + 2]
      s[k * 2] = scales[i * 2]
      s[k * 2 + 1] = scales[i * 2 + 1]
      v[k] = variants[i]
      d[k] = seeds[i]
    }
    ao.needsUpdate = as.needsUpdate = av.needsUpdate = ad.needsUpdate = true
  })

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={renderOrder}
      userData={{ noShadow: true }}
      raycast={() => null}
    />
  )
}
