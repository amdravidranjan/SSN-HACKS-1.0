import { useState } from 'react'
import { Radio } from 'lucide-react'
import { ANNOUNCEMENTS, EVENT, JUDGING, JUDGING_PROCESS, SCHEDULE, STAGES } from '@/data/event'
import { Chip, Corners, Label, SectionTitle, cx } from '../kit'
import { Countdown } from '../Countdown'

export function ScheduleView() {
  const [day, setDay] = useState(0)
  const d = SCHEDULE[day]
  return (
    <div>
      <SectionTitle kicker="Schedule" title="Twenty-four hours in the arena." />
      <div className="mb-6 flex gap-2">
        {SCHEDULE.map((s, i) => (
          <Chip key={s.day} active={day === i} onClick={() => setDay(i)}>
            {s.day} · {s.date.split('·')[1]}
          </Chip>
        ))}
      </div>
      <Label className="mb-4">{d.date}</Label>
      <ol className="relative ml-2 border-l border-ivory/12">
        {d.items.map((it) => (
          <li key={it.time + it.title} className="relative pb-6 pl-7 last:pb-0">
            <span
              className={cx(
                'absolute top-1 -left-[5px] size-2.5 rounded-full border',
                it.highlight ? 'border-amber bg-amber shadow-[0_0_14px_rgba(243,168,73,0.7)]' : 'border-ivory/40 bg-night',
              )}
            />
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className={cx('font-mono text-[13px] tabular-nums', it.highlight ? 'text-amber' : 'text-ivory/55')}>{it.time}</span>
              <span className={cx('text-[16px]', it.highlight ? 'font-medium text-ivory' : 'text-ivory/85')}>{it.title}</span>
            </div>
            <div className="mt-1 font-mono text-[10px] tracking-[0.14em] text-ivory/40 uppercase">{it.place}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function currentStage() {
  const now = Date.now()
  if (now < new Date('2027-02-08T23:59:00+05:30').getTime()) return 0
  if (now < new Date('2027-02-10T23:59:00+05:30').getTime()) return 1
  if (now < new Date('2027-02-14T23:59:00+05:30').getTime()) return 2
  if (now < new Date(EVENT.endISO).getTime()) return 3
  if (now < new Date(EVENT.resultsISO).getTime()) return 4
  return 5
}

export function StagesView() {
  const cur = currentStage()
  return (
    <div>
      <SectionTitle kicker="Event stages" title="From first registration to the final reveal." />
      <ol className="space-y-2.5">
        {STAGES.map((s, i) => (
          <li
            key={s.n}
            className={cx(
              'relative grid grid-cols-[auto_1fr_auto] items-start gap-5 rounded-xl border p-5',
              i === cur ? 'border-amber/40 bg-amber/[0.07]' : i < cur ? 'border-ivory/8 bg-ink/30 opacity-60' : 'border-ivory/10 bg-ink/40',
            )}
          >
            {i === cur && <Corners color="border-amber/60" />}
            <span className={cx('font-mono text-[12px]', i === cur ? 'text-amber' : 'text-ivory/40')}>{s.n}</span>
            <div>
              <div className="font-serif text-[22px] leading-none text-ivory">{s.title}</div>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory/60">{s.text}</p>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] tracking-[0.14em] text-ivory/55 uppercase">{s.date}</div>
              {i === cur && <div className="mt-1.5 font-mono text-[9px] tracking-[0.2em] text-amber uppercase">● Now</div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function JudgingView() {
  return (
    <div className="space-y-10">
      <SectionTitle kicker="Judging" title="How the jury decides.">
        Every project is scored on five weighted criteria by at least two judges, then finalists pitch on the main stage.
      </SectionTitle>
      <div className="space-y-4">
        {JUDGING.map((j) => (
          <div key={j.name}>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[15px] text-ivory">{j.name}</span>
              <span className="font-mono text-[12px] text-amber">{j.weight}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ivory/8">
              <div className="h-full rounded-full bg-gradient-to-r from-amber to-ember" style={{ width: `${j.weight * 4}%` }} />
            </div>
            <div className="mt-1.5 text-[12px] text-ivory/50">{j.text}</div>
          </div>
        ))}
      </div>
      <div>
        <Label className="mb-4">Process</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          {JUDGING_PROCESS.map((p) => (
            <div key={p.n} className="relative rounded-xl border border-ivory/10 bg-ink/40 p-5">
              <span className="font-mono text-[11px] text-teal">{p.n}</span>
              <div className="mt-2 font-serif text-[22px] leading-none text-ivory">{p.title}</div>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory/60">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AnnouncementsView() {
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-xl border border-teal/25 bg-teal/[0.05] p-6">
        <Corners color="border-teal/50" />
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-teal uppercase">
          <Radio className="size-3.5" /> Live event information
        </div>
        <div className="mt-3 font-serif text-[28px] leading-tight text-ivory">Registrations are open.</div>
        <p className="mt-1 text-[13px] text-ivory/60">Next milestone: registrations close 08 Feb 2027, 23:59 IST.</p>
        <div className="mt-5">
          <Countdown compact />
        </div>
      </div>
      <div>
        <Label className="mb-4">Announcements</Label>
        <ul className="space-y-3">
          {ANNOUNCEMENTS.map((a) => (
            <li key={a.title} className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
              <div className="flex items-center gap-3">
                <span
                  className={cx(
                    'rounded-full px-2.5 py-0.5 font-mono text-[9px] tracking-[0.2em] uppercase',
                    a.tag === 'Live' ? 'bg-teal/15 text-teal' : a.tag === 'Upcoming' ? 'bg-ivory/8 text-ivory/55' : 'bg-amber/15 text-amber',
                  )}
                >
                  {a.tag}
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-ivory/40 uppercase">{a.date}</span>
              </div>
              <div className="mt-2.5 text-[16px] font-medium text-ivory">{a.title}</div>
              <p className="mt-1 text-[13px] leading-relaxed text-ivory/60">{a.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
