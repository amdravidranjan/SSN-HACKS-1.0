import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export function CountUp({ to, active, prefix = '', duration = 2.2, className }: { to: number; active: boolean; prefix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obj = { v: active ? 0 : to }
    if (!active) {
      el.textContent = prefix + to.toLocaleString('en-IN')
      return
    }
    const tw = gsap.to(obj, {
      v: to,
      duration,
      ease: 'expo.out',
      delay: 0.25,
      onUpdate: () => {
        el.textContent = prefix + Math.round(obj.v).toLocaleString('en-IN')
      },
    })
    return () => {
      tw.kill()
    }
  }, [active, to, prefix, duration])
  return (
    <span ref={ref} className={className}>
      {prefix}
      {to.toLocaleString('en-IN')}
    </span>
  )
}
