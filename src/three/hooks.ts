import { createContext, useContext, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, MeshBasicMaterial, NormalBlending, type Texture } from 'three'

/** 0..1 activation level of the island a component lives on (approach / focus driven). */
export const ActivationContext = createContext<{ current: number }>({ current: 1 })
export const useActivation = () => useContext(ActivationContext)

interface GlowOpts {
  flicker?: number
  speed?: number
  phase?: number
  additive?: boolean
  opacity?: number
  map?: Texture | null
  /** Use activation delayed by this amount (staggered switch-on). */
  delay?: number
}

/** HDR emissive material whose intensity follows the island's activation. */
export function useGlow(hex: string, min: number, max: number, opts: GlowOpts = {}) {
  const act = useActivation()
  const { flicker = 0, speed = 2, phase = 0, additive = false, opacity = 1, map = null, delay = 0 } = opts
  const base = useMemo(() => new Color(hex), [hex])
  const mat = useMemo(
    () =>
      new MeshBasicMaterial({
        color: hex,
        toneMapped: false,
        transparent: additive || opacity < 1,
        opacity,
        blending: additive ? AdditiveBlending : NormalBlending,
        depthWrite: !additive,
        map,
        fog: !additive,
      }),
    [hex, additive, opacity, map],
  )
  useFrame(({ clock }) => {
    const a = delay > 0 ? Math.max(0, Math.min(1, (act.current - delay) / (1 - delay))) : act.current
    let k = min + (max - min) * a
    if (flicker) k *= 1 + flicker * Math.sin(clock.elapsedTime * speed + phase)
    mat.color.copy(base).multiplyScalar(Math.max(0, k))
  })
  return mat
}
