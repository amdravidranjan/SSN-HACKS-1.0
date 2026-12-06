import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Copy, Mail, Minus, Plus, Send, UserPlus, Users } from 'lucide-react'
import { EVENT, FAQS, TEAMMATE_BOARD, TRACKS } from '@/data/event'
import { useAccount, useMe, useMyTeam, useMySubmission } from '@/state/account'
import { useWorld } from '@/state/world'
import { Button, Chip, Corners, Field, Input, Label, Notice, SectionTitle, Select, TextArea, cx } from '../kit'
import { Countdown } from '../Countdown'

function NeedLogin({ what }: { what: string }) {
  const open = useWorld((s) => s.openPanel)
  return (
    <div className="relative rounded-xl border border-ivory/10 bg-ink/40 p-8 text-center">
      <Corners />
      <Users className="mx-auto size-7 text-ivory/40" strokeWidth={1.3} />
      <div className="mt-4 font-serif text-[28px] leading-tight text-ivory">Sign in to {what}.</div>
      <p className="mx-auto mt-2 max-w-sm text-[13px] text-ivory/55">Your explorer profile unlocks the Settlement: teams, dashboard and submissions.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={() => open('arrival', 'register')}>Register</Button>
        <Button variant="ghost" onClick={() => open('arrival', 'login')}>
          Log in
        </Button>
      </div>
    </div>
  )
}

export function DashboardView() {
  const me = useMe()
  const team = useMyTeam()
  const sub = useMySubmission()
  const open = useWorld((s) => s.openPanel)
  if (!me) return <NeedLogin what="open your dashboard" />
  const steps = [
    { done: true, label: 'Registered', action: null },
    { done: !!team, label: team ? `In team “${team.name}”` : 'Join or create a team', action: () => open('community', 'team') },
    { done: !!team && team.members.length >= 2, label: 'Team has at least 2 members', action: () => open('community', 'find') },
    { done: sub?.status === 'submitted', label: sub ? (sub.status === 'submitted' ? 'Project submitted' : 'Draft saved — submit it') : 'Submit your project', action: () => open('frontier', 'submit') },
  ]
  const progress = steps.filter((s) => s.done).length / steps.length
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Participant dashboard" title={`Good to see you, ${me.name.split(' ')[0]}.`} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
          <div className="hud-label mb-2">Team</div>
          <div className="font-serif text-[22px] leading-none text-ivory">{team ? team.name : '—'}</div>
          <div className="mt-2 font-mono text-[10px] text-ivory/45">{team ? `${team.members.length}/4 members` : 'No team yet'}</div>
        </div>
        <div className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
          <div className="hud-label mb-2">Track</div>
          <div className="font-serif text-[22px] leading-none text-ivory">{team?.track || me.track || 'Undecided'}</div>
        </div>
        <div className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
          <div className="hud-label mb-2">Submission</div>
          <div className={cx('font-serif text-[22px] leading-none', sub?.status === 'submitted' ? 'text-teal' : 'text-ivory')}>
            {sub ? (sub.status === 'submitted' ? 'Submitted' : 'Draft') : 'Not started'}
          </div>
        </div>
      </div>
      <div className="relative rounded-xl border border-ivory/10 bg-ink/40 p-6">
        <Corners />
        <div className="mb-5 flex items-center justify-between">
          <Label>Launch checklist</Label>
          <span className="font-mono text-[11px] text-amber">{Math.round(progress * 100)}%</span>
        </div>
        <div className="mb-5 h-1 overflow-hidden rounded-full bg-ivory/8">
          <div className="h-full rounded-full bg-amber transition-all duration-700" style={{ width: `${progress * 100}%` }} />
        </div>
        <ul className="space-y-1">
          {steps.map((s) => (
            <li key={s.label}>
              <button
                type="button"
                disabled={!s.action || s.done}
                onClick={() => s.action?.()}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors enabled:hover:bg-ivory/5"
              >
                <span className={cx('grid size-5 place-items-center rounded-full border', s.done ? 'border-teal bg-teal text-ink' : 'border-ivory/25')}>
                  {s.done && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className={cx('flex-1 text-[14px]', s.done ? 'text-ivory/60' : 'text-ivory')}>{s.label}</span>
                {!s.done && s.action && <ArrowRight className="size-3.5 text-ivory/40" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <Label className="mb-3">Hacking begins in</Label>
        <Countdown compact />
      </div>
    </div>
  )
}

export function TeamView() {
  const me = useMe()
  const team = useMyTeam()
  const { createTeam, joinTeam, leaveTeam } = useAccount()
  const show = useWorld((s) => s.showToast)
  const [mode, setMode] = useState<'create' | 'join'>('create')
  const [error, setError] = useState<string | null>(null)
  if (!me) return <NeedLogin what="manage your team" />

  if (team) {
    return (
      <div className="space-y-8">
        <SectionTitle kicker="Team management" title={team.name}>
          {team.track || 'Track not chosen yet'} · {team.members.length} of 4 members
        </SectionTitle>
        <div className="relative rounded-xl border border-amber/30 bg-amber/[0.06] p-5">
          <Corners color="border-amber/50" />
          <Label className="mb-2 !text-amber/80">Invite code</Label>
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-[28px] font-semibold tracking-[0.08em] text-ivory">{team.code}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(team.code).catch(() => {})
                show('Invite code copied')
              }}
            >
              <Copy className="size-3.5" /> Copy
            </Button>
          </div>
          <p className="mt-2 text-[12px] text-ivory/55">Share it with teammates. They join from this same screen.</p>
        </div>
        <ul className="space-y-2">
          {team.members.map((m) => (
            <li key={m.email} className="flex items-center gap-4 rounded-xl border border-ivory/10 bg-ink/40 px-4 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-ivory/10 font-display text-[12px] text-ivory">
                {m.name
                  .split(' ')
                  .map((x) => x[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              <div className="flex-1">
                <div className="text-[14px] text-ivory">{m.name}</div>
                <div className="font-mono text-[10px] text-ivory/45">{m.email}</div>
              </div>
              <span className={cx('font-mono text-[10px] tracking-[0.16em] uppercase', m.role === 'Captain' ? 'text-amber' : 'text-ivory/45')}>{m.role}</span>
            </li>
          ))}
          {Array.from({ length: 4 - team.members.length }, (_, i) => (
            <li key={i} className="flex items-center gap-4 rounded-xl border border-dashed border-ivory/12 px-4 py-3 text-ivory/35">
              <span className="grid size-9 place-items-center rounded-full border border-dashed border-ivory/20">
                <Plus className="size-3.5" />
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] uppercase">Open seat</span>
            </li>
          ))}
        </ul>
        <Button variant="quiet" onClick={leaveTeam}>
          <Minus className="size-3.5" /> Leave team
        </Button>
      </div>
    )
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const res =
      mode === 'create'
        ? createTeam(String(f.get('name') ?? ''), String(f.get('track') ?? ''), String(f.get('looking') ?? ''))
        : joinTeam(String(f.get('code') ?? ''))
    if (!res.ok) setError(res.error ?? 'Something went wrong')
    else {
      setError(null)
      show(mode === 'create' ? 'Team created. Share your invite code.' : 'You joined the team.')
    }
  }

  return (
    <div className="space-y-6">
      <SectionTitle kicker="Team formation" title="Assemble your crew.">
        Teams of 2 to 4. Create a team and share the invite code, or join one with a code from your captain.
      </SectionTitle>
      <div className="flex gap-2">
        <Chip active={mode === 'create'} onClick={() => setMode('create')}>
          <Plus className="size-3" /> Create a team
        </Chip>
        <Chip active={mode === 'join'} onClick={() => setMode('join')}>
          <UserPlus className="size-3" /> Join with code
        </Chip>
      </div>
      <form onSubmit={submit} className="space-y-5">
        {mode === 'create' ? (
          <>
            <Field label="Team name">
              <Input name="name" required maxLength={40} placeholder="The Cartographers" />
            </Field>
            <Field label="Track">
              <Select name="track" defaultValue={me.track}>
                <option value="">Decide later</option>
                {TRACKS.map((t) => (
                  <option key={t.id}>{t.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Looking for" hint="Optional">
              <Input name="looking" placeholder="A designer and someone who loves data" />
            </Field>
          </>
        ) : (
          <Field label="Invite code">
            <Input name="code" required placeholder="ARC-7KQ2M" className="font-mono tracking-[0.2em] uppercase" />
          </Field>
        )}
        {error && <Notice tone="ember">{error}</Notice>}
        <Button type="submit">
          {mode === 'create' ? 'Create team' : 'Join team'} <ArrowRight className="size-3.5" />
        </Button>
      </form>
    </div>
  )
}

export function FindView() {
  const [track, setTrack] = useState('all')
  const show = useWorld((s) => s.showToast)
  const list = TEAMMATE_BOARD.filter((p) => track === 'all' || p.track === track)
  return (
    <div>
      <SectionTitle kicker="Find teammates" title="Signals from the comms tower.">
        Builders looking for a crew. Say hello and team up before 08 February.
      </SectionTitle>
      <div className="mb-5 flex flex-wrap gap-2">
        <Chip active={track === 'all'} onClick={() => setTrack('all')}>
          All tracks
        </Chip>
        {TRACKS.map((t) => (
          <Chip key={t.id} active={track === t.name} onClick={() => setTrack(t.name)}>
            {t.code}
          </Chip>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((p) => (
          <article key={p.name} className="relative flex flex-col rounded-xl border border-ivory/10 bg-ink/40 p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-amber/40 to-teal/30 font-display text-[12px] text-ivory">
                {p.name.slice(0, 1)}
              </span>
              <div>
                <div className="text-[15px] text-ivory">{p.name}</div>
                <div className="font-mono text-[10px] text-ivory/45">{p.college}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <span key={s} className="rounded-full bg-ivory/8 px-2.5 py-0.5 font-mono text-[10px] text-ivory/75">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-3 text-[12px] text-ivory/55">
              Seeking <span className="text-ivory/85">{p.seeking}</span> · {p.track}
            </div>
            <Button variant="ghost" size="sm" className="mt-4 self-start" onClick={() => show(`Hello sent to ${p.name}`)}>
              <Send className="size-3" /> Say hello
            </Button>
          </article>
        ))}
      </div>
    </div>
  )
}

export function FaqView() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div>
      <SectionTitle kicker="Frequently asked" title="Answers from the archive." />
      <ul className="border-t border-ivory/10">
        {FAQS.map((f, i) => (
          <li key={f.q} className="border-b border-ivory/10">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-4 py-4 text-left" aria-expanded={open === i}>
              <span className="font-mono text-[11px] text-ivory/35">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 text-[15px] text-ivory">{f.q}</span>
              <Plus className={cx('size-4 text-ivory/40 transition-transform duration-300', open === i && 'rotate-45 text-amber')} />
            </button>
            <div className={cx('grid transition-all duration-500 ease-[var(--ease-world)]', open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
              <div className="overflow-hidden">
                <p className="pr-8 pb-5 pl-9 text-[14px] leading-relaxed text-ivory/65">{f.a}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SupportView() {
  const me = useMe()
  const [sent, setSent] = useState(false)
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Contact & support" title="A line to the organisers.">
        Questions about eligibility, travel, teams or sponsorship. We reply within a day.
      </SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <a href={`mailto:${EVENT.contactEmail}`} className="group rounded-xl border border-ivory/10 bg-ink/40 p-5 transition-colors hover:border-amber/40">
          <Mail className="size-5 text-amber" strokeWidth={1.5} />
          <div className="mt-3 hud-label">Email</div>
          <div className="mt-1 text-[15px] text-ivory">{EVENT.contactEmail}</div>
        </a>
        <div className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
          <Users className="size-5 text-teal" strokeWidth={1.5} />
          <div className="mt-3 hud-label">Community</div>
          <div className="mt-1 text-[15px] text-ivory">{EVENT.social} on Instagram & Discord</div>
        </div>
      </div>
      {sent ? (
        <Notice>Message relayed. The organisers will get back to you shortly.</Notice>
      ) : (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name">
              <Input required defaultValue={me?.name} />
            </Field>
            <Field label="Email">
              <Input type="email" required defaultValue={me?.email} />
            </Field>
          </div>
          <Field label="Topic">
            <Select defaultValue="General">
              <option>General</option>
              <option>Registration & eligibility</option>
              <option>Teams</option>
              <option>Submissions</option>
              <option>Sponsorship</option>
            </Select>
          </Field>
          <Field label="Message">
            <TextArea required placeholder="How can we help?" />
          </Field>
          <Button type="submit">
            Send message <Send className="size-3.5" />
          </Button>
        </form>
      )}
    </div>
  )
}
