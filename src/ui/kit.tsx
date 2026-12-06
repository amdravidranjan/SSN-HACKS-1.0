import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('hud-label', className)}>{children}</div>
}

type BtnVariant = 'primary' | 'ghost' | 'quiet' | 'teal'

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg' }>(
  function Button({ variant = 'primary', size = 'md', className, children, ...rest }, ref) {
    const sizes = { sm: 'h-8 px-3.5 text-[11px]', md: 'h-10 px-5 text-[12px]', lg: 'h-12 px-6 text-[13px]' }
    const variants: Record<BtnVariant, string> = {
      primary: 'bg-amber text-ink hover:bg-[#f7b965] shadow-[0_8px_30px_-8px_rgba(243,168,73,0.6)]',
      teal: 'bg-teal text-ink hover:bg-[#8cebdc]',
      ghost: 'border border-ivory/25 text-ivory hover:border-ivory/60 hover:bg-ivory/5 backdrop-blur-md bg-ink/20',
      quiet: 'text-ivory/70 hover:text-ivory',
    }
    return (
      <button
        ref={ref}
        type="button"
        className={cx(
          'group inline-flex items-center justify-center gap-2 rounded-full font-mono font-medium tracking-[0.14em] uppercase transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40',
          sizes[size],
          variants[variant],
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    )
  },
)

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('flex flex-col gap-2', className)}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="hud-label !text-ivory/60">{label}</span>
        {hint && <span className="font-mono text-[10px] text-ivory/35">{hint}</span>}
      </span>
      {children}
      {error && <span className="font-mono text-[10px] tracking-wide text-ember">{error}</span>}
    </label>
  )
}

const inputBase =
  'w-full rounded-lg border border-ivory/12 bg-ink/40 px-3.5 py-2.5 text-[14px] text-ivory placeholder:text-ivory/30 outline-none transition-colors focus:border-amber/70 focus:bg-ink/60'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cx(inputBase, className)} {...rest} />
})

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(inputBase, 'appearance-none bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-9', className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23f4ede0' stroke-opacity='0.5' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  )
}

export function TextArea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(inputBase, 'min-h-[110px] resize-y leading-relaxed', className)} {...rest} />
}

export function Chip({ children, active, onClick, className }: { children: ReactNode; active?: boolean; onClick?: () => void; className?: string }) {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors',
        active ? 'border-amber/70 bg-amber/15 text-amber' : 'border-ivory/15 text-ivory/70',
        onClick && !active && 'hover:border-ivory/40 hover:text-ivory',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/** Thin corner ticks that frame a surface like an instrument readout. */
export function Corners({ className, color = 'border-ivory/30' }: { className?: string; color?: string }) {
  const c = cx('pointer-events-none absolute size-3', color)
  return (
    <div aria-hidden className={cx('pointer-events-none absolute inset-0', className)}>
      <span className={cx(c, 'top-0 left-0 border-t border-l')} />
      <span className={cx(c, 'top-0 right-0 border-t border-r')} />
      <span className={cx(c, 'bottom-0 left-0 border-b border-l')} />
      <span className={cx(c, 'right-0 bottom-0 border-r border-b')} />
    </div>
  )
}

export function SectionTitle({ kicker, title, children }: { kicker?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6">
      {kicker && <Label className="mb-3">{kicker}</Label>}
      <h3 className="font-serif text-[34px] leading-[1.02] text-ivory">{title}</h3>
      {children && <p className="mt-3 max-w-prose text-[14px] leading-relaxed text-ivory/65">{children}</p>}
    </div>
  )
}

export function Notice({ children, tone = 'teal' }: { children: ReactNode; tone?: 'teal' | 'amber' | 'ember' }) {
  const tones = {
    teal: 'border-teal/30 bg-teal/[0.06] text-teal',
    amber: 'border-amber/30 bg-amber/[0.07] text-amber',
    ember: 'border-ember/40 bg-ember/[0.08] text-ember',
  }
  return <div className={cx('rounded-lg border px-4 py-3 font-mono text-[11px] leading-relaxed tracking-wide', tones[tone])}>{children}</div>
}

export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN')
