import { useWorld } from '@/state/world'

export function Toast() {
  const toast = useWorld((s) => s.toast)
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center transition-all duration-500 ease-[var(--ease-world)]"
      style={{ opacity: toast ? 1 : 0, transform: `translateY(${toast ? 0 : 10}px)` }}
      role="status"
      aria-live="polite"
    >
      {toast && (
        <div className="glass rounded-full px-5 py-2.5 font-mono text-[11px] tracking-[0.14em] text-ivory uppercase">{toast.text}</div>
      )}
    </div>
  )
}
