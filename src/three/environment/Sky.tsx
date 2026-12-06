import { useMemo } from 'react'
import { BackSide, ShaderMaterial } from 'three'
import { atmo } from './atmosphere'

export function Sky() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith: atmo.uZenith,
          uHorizon: atmo.uHorizon,
          uBelow: atmo.uBelow,
          uSunDir: atmo.uSunDir,
          uSunColor: atmo.uSunColor,
          uTime: atmo.uTime,
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uBelow;
          uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uTime;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.62, h), 0.62));
            col = mix(col, uBelow, smoothstep(0.0, -0.12, h));
            float s = max(dot(d, uSunDir), 0.0);
            // Broad glow, tight halo and the disc itself.
            col += uSunColor * (pow(s, 6.0) * 0.32 + pow(s, 48.0) * 0.55);
            col += uSunColor * smoothstep(0.99955, 0.99975, s) * 6.0;
            // Warm haze band hugging the horizon.
            col = mix(col, uHorizon * 1.04, exp(-abs(h) * 16.0) * 0.55);
            // Gentle dithering against banding.
            col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )

  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false} userData={{ noShadow: true }}>
      <sphereGeometry args={[5000, 48, 24]} />
    </mesh>
  )
}
