import { useMemo } from 'react'
import { ShaderMaterial } from 'three'
import { atmo, GLSL_NOISE } from './atmosphere'

export const CLOUD_SEA_Y = -64

export function CloudSea() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        fog: false,
        uniforms: {
          uTime: atmo.uTime,
          uLit: atmo.uCloudLit,
          uShadow: atmo.uCloudShadow,
          uSunDir: atmo.uSunDir,
          uSunColor: atmo.uSunColor,
          uHorizon: atmo.uBelow,
          uFogDensity: atmo.uFogDensity,
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform vec3 uLit; uniform vec3 uShadow; uniform vec3 uSunDir;
          uniform vec3 uSunColor; uniform vec3 uHorizon; uniform float uFogDensity;
          varying vec3 vWorld;
          ${GLSL_NOISE}
          float field(vec2 p) {
            vec2 q = p * 0.0042 + vec2(uTime * 0.0035, uTime * 0.0016);
            float a = fbm(q);
            float b = fbm(q * 2.7 - vec2(uTime * 0.006, 0.0) + a);
            return a * 0.62 + b * 0.38;
          }
          void main() {
            vec2 p = vWorld.xz;
            float e = 3.0;
            float h = field(p);
            float hx = field(p + vec2(e, 0.0));
            float hz = field(p + vec2(0.0, e));
            vec3 n = normalize(vec3((h - hx) * 160.0, 1.0, (h - hz) * 160.0));
            float lambert = clamp(dot(n, normalize(uSunDir + vec3(0.0, 0.35, 0.0))) * 0.5 + 0.5, 0.0, 1.0);
            float billow = smoothstep(0.28, 0.78, h);
            vec3 col = mix(uShadow, uLit, clamp(lambert * 0.75 + billow * 0.45, 0.0, 1.0));
            vec3 viewDir = normalize(vWorld - cameraPosition);
            float glow = pow(max(dot(viewDir, uSunDir), 0.0), 10.0);
            col += uSunColor * glow * 0.35;
            float dist = length(vWorld - cameraPosition);
            float fog = 1.0 - exp(-pow(dist * uFogDensity * 0.62, 2.0));
            col = mix(col, uHorizon, clamp(fog, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )

  return (
    <mesh material={material} position={[0, CLOUD_SEA_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-5} userData={{ noShadow: true }}>
      <planeGeometry args={[12000, 12000, 1, 1]} />
    </mesh>
  )
}
