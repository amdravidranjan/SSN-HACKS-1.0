import { EVENT } from '@/data/event'
import { cx } from './kit'
import { useCountdown } from './useCountdown'

export function Countdown({ compact = false, className }: { compact?: boolean; className?: string }) {
  const c = useCountdown(EVENT.startISO)
  const units = [
    { v: c.days, l: 'Days' },
    { v: c.hours, l: 'Hrs' },
    { v: c.minutes, l: 'Min' },
    { v: c.seconds, l: 'Sec' },
  ]
  return (
    <div className={cx('flex items-end', compact ? 'gap-3' : 'gap-4 sm:gap-6', className)}>
      {units.map((u, i) => (
        <div key={u.l} className="flex items-end gap-3 sm:gap-5">
          <div className="flex flex-col">
            <span className={cx('font-display font-semibold tabular-nums text-ivory', compact ? 'text-[20px]' : 'text-[30px] sm:text-[38px]')} style={{ lineHeight: 1 }}>
              {String(u.v).padStart(2, '0')}
            </span>
            <span className="mt-1.5 font-mono text-[9px] tracking-[0.24em] text-ivory/50 uppercase">{u.l}</span>
          </div>
          {i < units.length - 1 && <span className={cx('mb-5 font-display text-ivory/25', compact ? 'text-base' : 'text-2xl')}>:</span>}
        </div>
      ))}
    </div>
  )
}
