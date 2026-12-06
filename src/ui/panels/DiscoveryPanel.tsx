import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ELIGIBILITY, RULES, TECHNOLOGIES, THEMES, TRACKS } from '@/data/event'
import { useWorld } from '@/state/world'
import { Chip, Corners, Label, SectionTitle, cx } from '../kit'

export function TracksView() {
  const open = useWorld((s) => s.openPanel)
  return (
    <div>
      <SectionTitle kicker="Six tracks" title="Choose the dimension you'll build in.">
        Each team submits to one track. Every track is judged on the same criteria and is eligible for every overall prize.
      </SectionTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TRACKS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => open('discovery', `problems:${t.id}`)}
            className="group relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-xl border border-ivory/10 bg-ink/40 p-5 text-left transition-colors hover:border-teal/40"
          >
            <Corners className="opacity-0 transition-opacity group-hover:opacity-100" color="border-teal/60" />
            <div className="flex items-start justify-between">
              <span className="font-mono text-[11px] tracking-[0.2em] text-teal">
                {String(i + 1).padStart(2, '0')} · {t.code}
              </span>
              <ArrowUpRight className="size-4 text-ivory/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal" />
            </div>
            <div>
              <div className="font-serif text-[26px] leading-none text-ivory">{t.name}</div>
              <div className="mt-2 text-[13px] text-ivory/60">{t.line}</div>
              <div className="mt-4 font-mono text-[10px] tracking-[0.16em] text-ivory/40 uppercase">{t.problems.length} problem statements</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export function ProblemsView({ initial }: { initial?: string }) {
  const [filter, setFilter] = useState<string>(initial || 'all')
  const list = TRACKS.filter((t) => filter === 'all' || t.id === filter)
  return (
    <div>
      <SectionTitle kicker="Eighteen problem statements" title="Real problems, worth a sleepless night." />
      <div className="mb-6 flex flex-wrap gap-2">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
          All
        </Chip>
        {TRACKS.map((t) => (
          <Chip key={t.id} active={filter === t.id} onClick={() => setFilter(t.id)}>
            {t.code} · {t.name}
          </Chip>
        ))}
      </div>
      <div className="space-y-8">
        {list.map((t) => (
          <section key={t.id}>
            <div className="mb-3 flex items-baseline justify-between border-b border-ivory/10 pb-2">
              <h4 className="font-serif text-[22px] text-ivory">{t.name}</h4>
              <span className="font-mono text-[10px] tracking-[0.18em] text-teal uppercase">{t.code}</span>
            </div>
            <p className="mb-4 text-[13px] text-ivory/55">{t.description}</p>
            <ul className="space-y-2">
              {t.problems.map((p) => (
                <li key={p.code} className="flex gap-4 rounded-lg border border-ivory/8 bg-ink/30 px-4 py-3.5">
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] text-amber">{p.code}</span>
                  <div>
                    <div className="text-[15px] font-medium text-ivory">{p.title}</div>
                    <div className="mt-1 text-[13px] leading-relaxed text-ivory/60">{p.brief}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

export function RulesView() {
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Rules & eligibility" title="The laws of the world." />
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ivory/10 bg-ivory/10">
        {ELIGIBILITY.map((e) => (
          <div key={e.k} className="bg-night/90 p-4">
            <div className="hud-label mb-1.5">{e.k}</div>
            <div className="text-[14px] text-ivory/90">{e.v}</div>
          </div>
        ))}
      </div>
      <ol className="space-y-0 border-t border-ivory/10">
        {RULES.map((r, i) => (
          <li key={i} className="flex gap-5 border-b border-ivory/10 py-4">
            <span className="font-mono text-[11px] text-ivory/35">{String(i + 1).padStart(2, '0')}</span>
            <span className="text-[14px] leading-relaxed text-ivory/80">{r}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function TechView() {
  return (
    <div className="space-y-10">
      <SectionTitle kicker="Technologies & themes" title="Bring any stack. These are the currents we're watching." />
      <div className="flex flex-wrap gap-2">
        {TECHNOLOGIES.map((t, i) => (
          <span
            key={t}
            className={cx(
              'rounded-full border px-4 py-2 font-mono text-[11px] tracking-[0.12em] uppercase',
              i % 3 === 0 ? 'border-teal/40 text-teal' : i % 3 === 1 ? 'border-amber/40 text-amber' : 'border-ivory/20 text-ivory/80',
            )}
          >
            {t}
          </span>
        ))}
      </div>
      <div>
        <Label className="mb-4">Guiding themes</Label>
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map((t) => (
            <div key={t.title} className="relative rounded-xl border border-ivory/10 bg-ink/40 p-5">
              <Corners />
              <div className="font-serif text-[22px] leading-tight text-ivory">{t.title}</div>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory/60">{t.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
