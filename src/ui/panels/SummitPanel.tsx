import { Crown, Lock } from 'lucide-react'
import { EVENT, PRIZES } from '@/data/event'
import { Corners, Label, SectionTitle, cx, formatINR } from '../kit'
import { useCountdown } from '../useCountdown'

export function SummitPrizes() {
  const podium = [PRIZES[1], PRIZES[0], PRIZES[2]]
  return (
    <div className="space-y-10">
      <SectionTitle kicker="Prize distribution" title={<>A ₹70,000 pool, <em className="text-amber">shared at the top of the world.</em></>} />
      <div className="grid grid-cols-3 items-end gap-3">
        {podium.map((p, i) => (
          <div key={p.rank} className="flex flex-col items-center text-center">
            <div className="font-display text-[18px] font-semibold text-ivory tabular-nums sm:text-[22px]">{formatINR(p.amount)}</div>
            <div className="mt-1 mb-3 font-mono text-[9px] tracking-[0.18em] text-ivory/50 uppercase">{p.place}</div>
            <div
              className={cx(
                'relative w-full rounded-t-xl border border-b-0',
                i === 1 ? 'h-40 border-amber/40 bg-gradient-to-b from-amber/25 to-amber/[0.02]' : i === 0 ? 'h-28 border-ivory/15 bg-gradient-to-b from-ivory/12 to-transparent' : 'h-20 border-ivory/15 bg-gradient-to-b from-ember/15 to-transparent',
              )}
            >
              <span className="absolute top-3 left-1/2 -translate-x-1/2 font-display text-[28px] font-bold text-ivory/80">{p.rank.slice(1)}</span>
            </div>
          </div>
        ))}
      </div>
      <ul className="space-y-2">
        {PRIZES.slice(3).map((p) => (
          <li key={p.rank} className="flex items-center gap-4 rounded-xl border border-ivory/10 bg-ink/40 px-5 py-4">
            <Crown className="size-4 text-teal" strokeWidth={1.5} />
            <div className="flex-1">
              <div className="text-[15px] text-ivory">{p.place}</div>
              <div className="text-[12px] text-ivory/50">{p.note}</div>
            </div>
            <div className="font-display text-[17px] font-semibold text-ivory">{formatINR(p.amount)}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function WinnersView() {
  const c = useCountdown(EVENT.resultsISO)
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Winners & final results" title="The displays are dark — for now.">
        Results are unveiled at the closing ceremony on 21 February 2027 at 15:00 IST, and appear here the moment they are announced.
      </SectionTitle>
      <div className="relative overflow-hidden rounded-2xl border border-amber/25 bg-ink/50 p-6">
        <Corners color="border-amber/50" />
        <Label className="mb-3">Results unveil in</Label>
        <div className="font-display text-[40px] font-semibold text-ivory tabular-nums">
          {c.days}
          <span className="text-ivory/40">d</span> {String(c.hours).padStart(2, '0')}
          <span className="text-ivory/40">h</span> {String(c.minutes).padStart(2, '0')}
          <span className="text-ivory/40">m</span>
        </div>
      </div>
      <ul className="space-y-2.5">
        {['Champions', 'Runners-up', 'Second runners-up'].map((p, i) => (
          <li key={p} className="flex items-center gap-5 rounded-xl border border-dashed border-ivory/15 px-5 py-5">
            <span className="font-display text-[22px] font-bold text-ivory/30">0{i + 1}</span>
            <div className="flex-1">
              <div className="font-mono text-[10px] tracking-[0.18em] text-ivory/45 uppercase">{p}</div>
              <div className="mt-1 h-3 w-40 rounded bg-ivory/8" />
            </div>
            <Lock className="size-4 text-ivory/30" />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HallView() {
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Hall of fame" title={<>The first edition. <em className="text-amber">The first names.</em></>}>
        Every edition of SSN Hacks etches its champions into the base of the Summit. Edition 1.0 is waiting for its first.
      </SectionTitle>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {['1.0', '2.0', '3.0', '4.0', '5.0', '6.0'].map((e, i) => (
          <div
            key={e}
            className={cx(
              'relative flex aspect-[4/5] flex-col justify-between rounded-xl border p-4',
              i === 0 ? 'border-amber/40 bg-gradient-to-b from-amber/[0.12] to-transparent' : 'border-ivory/8 bg-ink/30',
            )}
          >
            {i === 0 && <Corners color="border-amber/60" />}
            <span className={cx('font-mono text-[10px] tracking-[0.2em] uppercase', i === 0 ? 'text-amber' : 'text-ivory/25')}>Edition</span>
            <span className={cx('font-display text-[40px] font-bold', i === 0 ? 'text-ivory' : 'text-ivory/15')}>{e}</span>
            <span className={cx('font-mono text-[10px] tracking-[0.12em] uppercase', i === 0 ? 'text-ivory/60' : 'text-ivory/20')}>
              {i === 0 ? 'Feb 2027 · awaiting' : 'Future'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
