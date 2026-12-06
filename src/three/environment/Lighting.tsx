import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { BackSide, Color, DirectionalLight, FogExp2, HemisphereLight, Object3D } from 'three'
import { damp } from '@/lib/math'
import { runtime } from '@/world/runtime'
import { windUniform } from '../terrain/Vegetation'
import { applyDay, atmo, lightState } from './atmosphere'

export function Lighting({ shadows }: { shadows: boolean }) {
  const { scene } = useThree()
  const sun = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const target = useMemo(() => new Object3D(), [])
  const fog = useMemo(() => new FogExp2(atmo.uFogColor.value.clone(), 0.0013), [])

  useEffect(() => {
    scene.fog = fog
    scene.background = new Color('#0a0b0c')
    return () => {
      scene.fog = null
    }
  }, [scene, fog])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    atmo.uTime.value += dt
    windUniform.value += dt
    runtime.time += dt
    runtime.day = damp(runtime.day, runtime.dayTarget, 0.65, dt)
    applyDay(runtime.day)
    fog.color.copy(atmo.uFogColor.value)
    fog.density = atmo.uFogDensity.value
    const s = sun.current
    if (s) {
      target.position.copy(runtime.camTarget)
      target.updateMatrixWorld()
      s.position.copy(runtime.camTarget).addScaledVector(atmo.uSunDir.value, 420)
      s.color.copy(lightState.sunColor)
      s.intensity = lightState.sunIntensity
    }
    const h = hemi.current
    if (h) {
      h.color.copy(lightState.hemiSky)
      h.groundColor.copy(lightState.hemiGround)
      h.intensity = lightState.hemiIntensity
    }
  })

  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={sun}
        target={target}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-130}
        shadow-camera-right={130}
        shadow-camera-top={130}
        shadow-camera-bottom={-130}
        shadow-camera-near={10}
        shadow-camera-far={900}
        shadow-bias={-0.0005}
        shadow-normalBias={0.6}
      />
      <hemisphereLight ref={hemi} />
      <ambientLight intensity={0.1} />
      <Environment resolution={256} frames={1} background={false} environmentIntensity={0.9}>
        <mesh scale={100}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#b9a894" side={BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={3} color="#ffd6a3" position={[-6, 4, -8]} scale={[14, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#cfe3ff" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
        <Lightformer form="ring" intensity={2} color="#9ff2e4" position={[8, 2, 6]} scale={4} />
        <Lightformer form="rect" intensity={1.2} color="#f2c59a" position={[0, -3, 10]} scale={[20, 2, 1]} />
      </Environment>
    </>
  )
}
