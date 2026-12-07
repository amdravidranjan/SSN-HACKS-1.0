import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CubicBezierCurve3, PerspectiveCamera, Vector3 } from 'three'
import { INTRO_POSE, chapterAt } from '@/config/journey'
import { useWorld } from '@/state/world'
import { clamp, damp, easeInOutCubic, lerp, smoothstep, softFloor, wrapAngle } from '@/lib/math'
import { journeyPose, makePose } from '@/world/journeyPath'
import { runtime, type TransitionRequest } from '@/world/runtime'

interface ActiveTransition {
  curve: CubicBezierCurve3
  fromTarget: Vector3
  toTarget: Vector3
  fromFov: number
  toFov: number
  duration: number
  t: number
  prevHeading: number | null
  turn: number
  onDone?: () => void
}

const UP = new Vector3(0, 1, 0)
const _v = new Vector3()
const _t = new Vector3()

function buildTransition(req: TransitionRequest, pos: Vector3, target: Vector3, fov: number, reduced: boolean): ActiveTransition {
  const from = pos.clone()
  const to = req.toPos.clone()
  const dir = to.clone().sub(from)
  const dist = dir.length()
  const side = new Vector3(-dir.z, 0, dir.x).normalize()
  const mid = from.clone().lerp(to, 0.5)
  const hm = Math.hypot(mid.x, mid.z)
  // Bend outward from the world centre so flights arc around the Summit.
  let sign = Math.sign(mid.x * side.x + mid.z * side.z) || 1
  let detour = dist * 0.1
  if (hm < 110) {
    detour = (110 - hm) * 1.5 + 24
    if (hm < 1) sign = 1
  }
  const lift = clamp(dist * 0.2, 6, 70)
  const p1 = from.clone().addScaledVector(dir, 0.3).addScaledVector(UP, lift).addScaledVector(side, sign * detour * 0.85)
  const p2 = from.clone().addScaledVector(dir, 0.72).addScaledVector(UP, lift * 0.55).addScaledVector(side, sign * detour)
  const curve = new CubicBezierCurve3(from, p1, p2, to)
  const duration = req.duration ?? (reduced ? 0.9 : clamp(2.3 + dist / 150, 2.4, 5.2))

  // Seed foreground clouds along the middle of the flight.
  runtime.transitionClouds = []
  if (req.clouds && !reduced && dist > 40) {
    for (let i = 0; i < 10; i++) {
      const u = 0.32 + (i / 9) * 0.4
      const p = curve.getPoint(u)
      p.addScaledVector(side, ((i % 3) - 1) * 9).add(new Vector3(0, ((i * 7) % 5) - 3, 0))
      runtime.transitionClouds.push(p)
    }
  }
  return {
    curve,
    fromTarget: target.clone(),
    toTarget: req.toTarget.clone(),
    fromFov: fov,
    toFov: req.toFov ?? fov,
    duration,
    t: 0,
    prevHeading: null,
    turn: 0,
    onDone: req.onDone,
  }
}

export function CameraRig() {
  const { camera, gl, size } = useThree()
  const cur = useRef({ pos: runtime.camPos.clone(), target: runtime.camTarget.clone(), fov: 52, roll: 0 })
  // Scroll speed (progress per second), smoothed: banking only happens while actually moving.
  const scrollSpeed = useRef({ last: runtime.progress, v: 0 })
  const parallax = useRef({ az: 0, polar: 0 })
  const lastBranch = useRef<'transition' | 'explore' | 'journey'>('journey')
  const active = useRef<ActiveTransition | null>(null)
  const pose = useMemo(makePose, [])
  const poseA = useMemo(makePose, [])
  const poseB = useMemo(makePose, [])
  const poseM = useMemo(makePose, [])

  // ---------------- Input (explore mode)
  useEffect(() => {
    const el = gl.domElement
    const ex = runtime.explore
    const pointers = new Map<number, { x: number; y: number }>()
    let last = { x: 0, y: 0 }
    let pinch = 0
    const exploring = () => {
      const s = useWorld.getState()
      return s.mode === 'explore' && !s.panel && !runtime.transitionActive
    }
    const spread = () => {
      const [a, b] = [...pointers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const down = (e: PointerEvent) => {
      if (!exploring()) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      last = { x: e.clientX, y: e.clientY }
      if (pointers.size === 2) pinch = spread()
    }
    const move = (e: PointerEvent) => {
      // Mouse-only parallax. On touch, the "pointer" is wherever the finger last was, which left
      // the camera parked slightly askew after arriving at an island.
      if (e.pointerType !== 'mouse') {
        runtime.pointer.x = runtime.pointer.y = 0
      } else {
        runtime.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
        runtime.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
      }
      if (!pointers.has(e.pointerId)) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (!exploring()) return
      const z = ex.zone
      if (pointers.size >= 2) {
        const d = spread()
        if (pinch > 0 && d > 0) ex.goalRadius = clamp((ex.goalRadius * pinch) / d, z.minRadius, z.maxRadius)
        pinch = d
        return
      }
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      last = { x: e.clientX, y: e.clientY }
      ex.goalAz -= dx * 0.0052
      ex.goalPolar = clamp(ex.goalPolar - dy * 0.0042, 0.22, 1.46)
    }
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId)
      if (pointers.size < 2) pinch = 0
      if (pointers.size === 1) last = [...pointers.values()][0]
    }
    const wheel = (e: WheelEvent) => {
      if (!exploring()) return
      e.preventDefault()
      const z = ex.zone
      ex.goalRadius = clamp(ex.goalRadius * Math.exp(e.deltaY * 0.0011), z.minRadius, z.maxRadius)
    }
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
    }
    const kd = (e: KeyboardEvent) => {
      if (typing(e)) return
      if (useWorld.getState().mode !== 'explore') return
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault()
      runtime.keys.add(e.code)
    }
    const ku = (e: KeyboardEvent) => runtime.keys.delete(e.code)
    const blur = () => runtime.keys.clear()
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('blur', blur)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('blur', blur)
    }
  }, [gl])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20)
    const s = useWorld.getState()
    const c = cur.current
    const cam = camera as PerspectiveCamera
    const aspect = size.width / Math.max(1, size.height)
    const reduced = s.reducedMotion
    let rollTarget = 0
    const branch = active.current || runtime.transition ? 'transition' : s.mode === 'explore' ? 'explore' : 'journey'

    if (runtime.transition) {
      active.current = buildTransition(runtime.transition, c.pos, c.target, c.fov, reduced)
      runtime.transition = null
      runtime.transitionActive = true
      runtime.transitionT = 0
    }

    if (active.current) {
      const T = active.current
      T.t = Math.min(1, T.t + dt / T.duration)
      const k = T.t
      const mv = easeInOutCubic(clamp((k - 0.1) / 0.9))
      const lk = easeInOutCubic(clamp(k / 0.62))
      T.curve.getPoint(mv, c.pos)
      c.target.lerpVectors(T.fromTarget, T.toTarget, lk)
      c.fov = lerp(T.fromFov, T.toFov, mv)
      T.curve.getTangent(clamp(mv, 0.002, 0.998), _v)
      const heading = Math.atan2(_v.x, _v.z)
      if (T.prevHeading !== null && mv > 0.01 && mv < 0.99) {
        T.turn = damp(T.turn, wrapAngle(heading - T.prevHeading) / Math.max(dt, 1e-3), 3, dt)
      }
      T.prevHeading = heading
      rollTarget = clamp(T.turn * 0.14, -0.24, 0.24) * Math.sin(Math.PI * mv)
      runtime.transitionT = k
      if (k >= 1) {
        active.current = null
        runtime.transitionActive = false
        runtime.transitionT = 0
        runtime.transitionClouds = []
        T.onDone?.()
      }
    } else if (s.mode === 'explore') {
      const ex = runtime.explore
      const z = ex.zone
      const keys = runtime.keys
      const on = (codes: string[]) => (codes.some((k) => keys.has(k)) ? 1 : 0)
      const mx = on(['KeyD', 'ArrowRight']) - on(['KeyA', 'ArrowLeft']) + runtime.move.x
      const mz = on(['KeyW', 'ArrowUp']) - on(['KeyS', 'ArrowDown']) + runtime.move.z
      const my = on(['Space']) - on(['ShiftLeft', 'ShiftRight']) + runtime.move.y
      const fx = -Math.sin(ex.az)
      const fz = -Math.cos(ex.az)
      const speed = ex.radius * 0.6
      let dx = (fx * mz - fz * mx) * speed * dt
      let dz = (fz * mz + fx * mx) * speed * dt
      let dy = my * speed * 0.5 * dt

      // Soft boundaries: slow down when heading out towards the edge of the zone and spring
      // back if past it, instead of stopping dead (a hard clamp shows up as a jolt).
      const ox = ex.goal.x - z.center.x
      const oz = ex.goal.z - z.center.z
      const od = Math.hypot(ox, oz)
      if (od > 1e-3 && dx * ox + dz * oz > 0) {
        const ease = 1 - smoothstep(z.maxOffset * 0.75, z.maxOffset, od)
        dx *= ease
        dz *= ease
      }
      if ((dy > 0 && ex.goal.y > z.maxY - 8) || (dy < 0 && ex.goal.y < z.minY + 8)) {
        dy *= dy > 0 ? 1 - smoothstep(z.maxY - 8, z.maxY, ex.goal.y) : 1 - smoothstep(-(z.minY + 8), -z.minY, -ex.goal.y)
      }
      ex.goal.x += dx
      ex.goal.z += dz
      ex.goal.y += dy
      const nx = ex.goal.x - z.center.x
      const nz = ex.goal.z - z.center.z
      const nd = Math.hypot(nx, nz)
      if (nd > z.maxOffset) {
        const back = damp(nd, z.maxOffset, 8, dt) / nd
        ex.goal.x = z.center.x + nx * back
        ex.goal.z = z.center.z + nz * back
      }
      if (ex.goal.y > z.maxY) ex.goal.y = damp(ex.goal.y, z.maxY, 8, dt)
      else if (ex.goal.y < z.minY) ex.goal.y = damp(ex.goal.y, z.minY, 8, dt)
      ex.goalRadius = clamp(ex.goalRadius, z.minRadius, z.maxRadius)
      ex.target.lerp(ex.goal, 1 - Math.exp(-6 * dt))
      ex.az = damp(ex.az, ex.goalAz, 7, dt)
      ex.polar = damp(ex.polar, ex.goalPolar, 7, dt)
      ex.radius = damp(ex.radius, ex.goalRadius, 6, dt)
      const p = parallax.current
      // Entering explore (after a flight or from the journey): the camera pose was captured with
      // no parallax applied, so start from zero and ease in, rather than snapping to a stale value.
      if (lastBranch.current !== 'explore') p.az = p.polar = 0
      p.az = damp(p.az, reduced ? 0 : runtime.pointer.x * 0.05, 2, dt)
      p.polar = damp(p.polar, reduced ? 0 : runtime.pointer.y * 0.03, 2, dt)
      const az = ex.az - p.az
      const pol = clamp(ex.polar + p.polar, 0.15, 1.52)
      c.target.copy(ex.target)
      c.pos.set(Math.sin(az) * Math.sin(pol), Math.cos(pol), Math.cos(az) * Math.sin(pol)).multiplyScalar(ex.radius).add(ex.target)
      c.pos.y = softFloor(c.pos.y, -42, 10)
      c.fov = damp(c.fov, aspect < 1 ? 60 : 50, 2, dt)
      rollTarget = clamp(-(mx * 0.04), -0.05, 0.05)
    } else {
      // Journey (and the intro rise that precedes it).
      journeyPose(runtime.progress, aspect, pose)
      if (!s.introComplete) {
        const e = runtime.introT
        _v.copy(INTRO_POSE.pos).lerp(pose.pos, e)
        _t.copy(INTRO_POSE.target).lerp(pose.target, smoothstep(0, 1, e))
        pose.pos.copy(_v)
        pose.target.copy(_t)
      }
      const k = 1 - Math.exp(-(s.introComplete ? 5 : 40) * dt)
      c.pos.lerp(pose.pos, k)
      c.target.lerp(pose.target, k)
      c.fov = damp(c.fov, pose.fov, 3, dt)
      // Bank into the curve of the designed path.
      const eps = 0.006
      const pc = clamp(runtime.progress, eps, 1 - eps)
      journeyPose(pc - eps, aspect, poseA)
      journeyPose(pc, aspect, poseM)
      journeyPose(pc + eps, aspect, poseB)
      const d1x = poseM.pos.x - poseA.pos.x
      const d1z = poseM.pos.z - poseA.pos.z
      const d2x = poseB.pos.x - poseM.pos.x
      const d2z = poseB.pos.z - poseM.pos.z
      // Bank only while actually travelling. Near a hold the step vectors shrink and their heading
      // becomes noisy, so fade the bank out with speed instead of switching it off (that switch
      // made the camera wobble as it settled onto an island).
      const step = Math.min(Math.hypot(d1x, d1z), Math.hypot(d2x, d2z))
      const travelling = smoothstep(0.5, 3, step)
      const sp = scrollSpeed.current
      sp.v = damp(sp.v, Math.abs(runtime.progress - sp.last) / Math.max(dt, 1e-3), 6, dt)
      sp.last = runtime.progress
      // Once scrolling stops (parked at an island) the horizon levels out, even where the path
      // still curves there — that leftover bank read as the island being slightly tilted.
      const moving = smoothstep(0.004, 0.03, sp.v)
      rollTarget =
        travelling > 0 ? clamp(wrapAngle(Math.atan2(d2x, d2z) - Math.atan2(d1x, d1z)) * 0.9, -0.13, 0.13) * travelling * moving : 0

      if (s.mode === 'journey') {
        const ch = chapterAt(runtime.progress)
        if (ch.id !== s.chapter) s.set({ chapter: ch.id, focus: ch.focus })
        const markers = runtime.progress > 0.36
        if (markers !== s.markersVisible) s.set({ markersVisible: markers })
        runtime.dayTarget = smoothstep(0.02, 0.5, runtime.progress)
      } else {
        runtime.dayTarget = 0
      }
    }

    lastBranch.current = branch
    c.roll = damp(c.roll, reduced ? 0 : rollTarget, 2.5, dt)
    cam.position.copy(c.pos)
    cam.up.set(0, 1, 0)
    cam.lookAt(c.target)
    cam.rotateZ(c.roll)
    if (Math.abs(cam.fov - c.fov) > 0.01) {
      cam.fov = c.fov
      cam.updateProjectionMatrix()
    }
    runtime.camPos.copy(c.pos)
    runtime.camTarget.copy(c.target)
    runtime.camHeading = Math.atan2(c.target.x - c.pos.x, c.target.z - c.pos.z)
  })

  return null
}
