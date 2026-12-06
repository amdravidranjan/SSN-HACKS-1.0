import { Color, Vector3 } from 'three'

// Shared atmosphere uniforms. Every custom shader references these exact objects,
// so a single per-frame update drives the whole time-of-day transition.

export const atmo = {
  uTime: { value: 0 },
  uSunDir: { value: new Vector3(-0.5, 0.2, -0.8).normalize() },
  uSunColor: { value: new Color('#ffb77d') },
  uZenith: { value: new Color('#24365a') },
  uHorizon: { value: new Color('#f0a070') },
  uBelow: { value: new Color('#e8b394') },
  uFogColor: { value: new Color('#d9a588') },
  uFogDensity: { value: 0.0013 },
  uCloudLit: { value: new Color('#ffe2c4') },
  uCloudShadow: { value: new Color('#8d7f98') },
  uMountain: { value: new Color('#7b7f95') },
}

interface Palette {
  zenith: string
  horizon: string
  below: string
  sun: string
  fog: string
  cloudLit: string
  cloudShadow: string
  mountain: string
  sunDir: [number, number, number]
  fogDensity: number
  sunIntensity: number
  hemiSky: string
  hemiGround: string
  hemiIntensity: number
}

export const SUNRISE: Palette = {
  zenith: '#22324f',
  horizon: '#f2a46f',
  below: '#efb995',
  sun: '#ffb070',
  fog: '#dba58a',
  cloudLit: '#ffd8b4',
  cloudShadow: '#8a7b93',
  mountain: '#6f6f88',
  sunDir: [-0.46, 0.07, -0.88],
  fogDensity: 0.00118,
  sunIntensity: 2.2,
  hemiSky: '#9fb0d4',
  hemiGround: '#a27d62',
  hemiIntensity: 0.75,
}

export const DAY: Palette = {
  zenith: '#4475b0',
  horizon: '#ecdcc6',
  below: '#eee4d6',
  sun: '#fff0d8',
  fog: '#dcd2c3',
  cloudLit: '#fffaf1',
  cloudShadow: '#a3a8ba',
  mountain: '#8f99ab',
  sunDir: [-0.38, 0.72, 0.58],
  fogDensity: 0.00105,
  sunIntensity: 3.1,
  hemiSky: '#c2d6f0',
  hemiGround: '#a8906f',
  hemiIntensity: 1.0,
}

const ca = new Color()
const cb = new Color()
const va = new Vector3()
const vb = new Vector3()

function mix(target: Color, a: string, b: string, t: number) {
  ca.set(a)
  cb.set(b)
  target.copy(ca).lerp(cb, t)
}

export const lightState = {
  sunColor: new Color(),
  sunIntensity: 2,
  hemiSky: new Color(),
  hemiGround: new Color(),
  hemiIntensity: 1,
}

export function applyDay(t: number) {
  const a = SUNRISE
  const b = DAY
  mix(atmo.uZenith.value, a.zenith, b.zenith, t)
  mix(atmo.uHorizon.value, a.horizon, b.horizon, t)
  mix(atmo.uBelow.value, a.below, b.below, t)
  mix(atmo.uSunColor.value, a.sun, b.sun, t)
  mix(atmo.uFogColor.value, a.fog, b.fog, t)
  mix(atmo.uCloudLit.value, a.cloudLit, b.cloudLit, t)
  mix(atmo.uCloudShadow.value, a.cloudShadow, b.cloudShadow, t)
  mix(atmo.uMountain.value, a.mountain, b.mountain, t)
  va.set(...a.sunDir).normalize()
  vb.set(...b.sunDir).normalize()
  atmo.uSunDir.value.copy(va).lerp(vb, t).normalize()
  atmo.uFogDensity.value = a.fogDensity + (b.fogDensity - a.fogDensity) * t
  lightState.sunColor.copy(atmo.uSunColor.value)
  lightState.sunIntensity = a.sunIntensity + (b.sunIntensity - a.sunIntensity) * t
  mix(lightState.hemiSky, a.hemiSky, b.hemiSky, t)
  mix(lightState.hemiGround, a.hemiGround, b.hemiGround, t)
  lightState.hemiIntensity = a.hemiIntensity + (b.hemiIntensity - a.hemiIntensity) * t
}

applyDay(0)

export const GLSL_NOISE = /* glsl */ `
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
               mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) {
      v += a * vnoise(p);
      p = m * p;
      a *= 0.5;
    }
    return v;
  }
`
