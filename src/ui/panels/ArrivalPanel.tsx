import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, LogOut, Ticket } from 'lucide-react'
import { EVENT, PRIZES, TRACKS } from '@/data/event'
import { ISLANDS } from '@/config/world'
import { useAccount, useMe } from '@/state/account'
import { useWorld } from '@/state/world'
import { travelTo } from '@/world/navigation'
import { Countdown } from '../Countdown'
import { Button, Chip, Corners, Field, Input, Label, Notice, SectionTitle, Select, formatINR } from '../kit'

const SKILLS = ['Frontend', 'Backend', 'ML / AI', 'Design', 'Mobile', 'Hardware', 'Data', 'Product', 'Security', 'Cloud']

export function ArrivalOverview() {
  const open = useWorld((s) => s.openPanel)
  const facts = [
    { k: 'Dates', v: EVENT.dates },
    { k: 'Venue', v: `${EVENT.host}, ${EVENT.location}` },
    { k: 'Format', v: `${EVENT.format} · ${EVENT.mode}` },
    { k: 'Team size', v: `${EVENT.teamSize} members` },
    { k: 'Registration closes', v: '08 Feb 2027 · 23:59 IST' },
    { k: 'Fee', v: 'Free for all participants' },
  ]
  return (
    <div className="space-y-10">
      <SectionTitle kicker="Welcome, explorer" title={<>A new world. A thousand possibilities. <em className="text-amber">One place to build the future.</em></>}>
        SSN Hacks 1.0 is a 24-hour national hackathon hosted by SSN College of Engineering. Seven islands, six tracks and a ₹70,000 prize pool, suspended above the clouds.
      </SectionTitle>
      <div className="relative rounded-xl border border-ivory/10 bg-ink/40 p-6">
        <Corners />
        <Label className="mb-4">Hacking begins in</Label>
        <Countdown />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => open('arrival', 'register')}>
            Register now <ArrowRight className="size-3.5" />
          </Button>
          <Button variant="ghost" onClick={() => open('arrival', 'login')}>
            Log in
          </Button>
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-ivory/10 bg-ivory/10 sm:grid-cols-2">
        {facts.map((f) => (
          <div key={f.k} className="bg-night/90 p-4">
            <dt className="hud-label mb-1.5">{f.k}</dt>
            <dd className="text-[14px] text-ivory/90">{f.v}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-xl border border-ivory/10 bg-ink/40 p-5">
        <Label className="mb-2">Getting there</Label>
        <p className="text-[14px] leading-relaxed text-ivory/85">{EVENT.venueAddress}</p>
        <a
          href={EVENT.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-11 items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-amber uppercase hover:text-ivory"
        >
          Open in Google Maps <ArrowRight className="size-3.5" />
        </a>
      </div>
      <div>
        <Label className="mb-4">The seven islands</Label>
        <ul className="divide-y divide-ivory/8 border-y border-ivory/8">
          {ISLANDS.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => (i.id === 'arrival' ? open('arrival', 'register') : travelTo(i.id))}
                className="group flex w-full items-center gap-4 py-3.5 text-left"
              >
                <span className="font-mono text-[11px] text-ivory/40">{i.code}</span>
                <span className="flex-1">
                  <span className="block font-serif text-[20px] leading-none text-ivory">{i.name}</span>
                  <span className="mt-1 block font-mono text-[10px] tracking-[0.16em] text-ivory/45 uppercase">{i.sections}</span>
                </span>
                <ArrowRight className="size-4 text-ivory/30 transition-all group-hover:translate-x-1 group-hover:text-amber" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BoardingPass() {
  const me = useMe()
  const logout = useAccount((s) => s.logout)
  const open = useWorld((s) => s.openPanel)
  if (!me) return null
  const id = 'SSN-' + me.createdAt.slice(2, 10).split('-').join('') + '-' + me.email.length.toString().padStart(2, '0')
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-amber/30 bg-gradient-to-br from-amber/[0.12] via-ink/60 to-teal/[0.06] p-6">
        <Corners color="border-amber/50" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <Label className="!text-amber/80">Boarding pass · confirmed</Label>
            <div className="mt-3 font-serif text-[34px] leading-none text-ivory">{me.name}</div>
            <div className="mt-2 font-mono text-[11px] tracking-[0.14em] text-ivory/55 uppercase">
              {me.college} · {me.year}
            </div>
          </div>
          <Ticket className="size-7 text-amber" strokeWidth={1.4} />
        </div>
        <div className="my-5 border-t border-dashed border-ivory/20" />
        <div className="grid grid-cols-3 gap-4 font-mono text-[11px]">
          <div>
            <div className="hud-label mb-1">Explorer ID</div>
            <div className="text-ivory">{id}</div>
          </div>
          <div>
            <div className="hud-label mb-1">Track</div>
            <div className="text-ivory">{me.track || 'Undecided'}</div>
          </div>
          <div>
            <div className="hud-label mb-1">Departs</div>
            <div className="text-ivory">20 FEB 2027</div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => open('community', me.teamCode ? 'dashboard' : 'team')}>
          {me.teamCode ? 'Open dashboard' : 'Form your team'} <ArrowRight className="size-3.5" />
        </Button>
        <Button variant="ghost" onClick={() => open('discovery', 'tracks')}>
          Explore tracks
        </Button>
        <Button variant="quiet" onClick={logout}>
          <LogOut className="size-3.5" /> Log out
        </Button>
      </div>
    </div>
  )
}

export function RegisterForm() {
  const me = useMe()
  const register = useAccount((s) => s.register)
  const [skills, setSkills] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (me) {
    return (
      <div className="space-y-6">
        <SectionTitle kicker={done ? 'Welcome aboard' : 'Already registered'} title={done ? 'You have arrived.' : 'Your place is secured.'}>
          {done ? 'Your registration is confirmed. Next stop: find your crew in the Settlement.' : 'You are registered for SSN Hacks 1.0. Here is your boarding pass.'}
        </SectionTitle>
        <BoardingPass />
      </div>
    )
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k: string) => String(f.get(k) ?? '').trim()
    if (get('password').length < 6) return setError('Choose a password with at least 6 characters.')
    if (!/^\S+@\S+\.\S+$/.test(get('email'))) return setError('That email does not look right.')
    const res = register(
      {
        name: get('name'),
        email: get('email'),
        phone: get('phone'),
        college: get('college'),
        degree: get('degree'),
        year: get('year'),
        github: get('github'),
        track: get('track'),
        skills,
      },
      get('password'),
    )
    if (!res.ok) return setError(res.error ?? 'Something went wrong.')
    setError(null)
    setDone(true)
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <SectionTitle kicker="Registration · free" title="Claim your place in the Archipelago.">
        Register individually. You can create or join a team afterwards, up to the 08 February deadline.
      </SectionTitle>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Full name">
          <Input name="name" required placeholder="Ada Lovelace" autoComplete="name" />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" required placeholder="you@college.edu" autoComplete="email" />
        </Field>
        <Field label="Phone">
          <Input name="phone" type="tel" required placeholder="+91 98xxx xxxxx" autoComplete="tel" />
        </Field>
        <Field label="College">
          <Input name="college" required placeholder="SSN College of Engineering" />
        </Field>
        <Field label="Degree">
          <Select name="degree" defaultValue="B.E. / B.Tech">
            <option>B.E. / B.Tech</option>
            <option>B.Sc / BCA</option>
            <option>M.E. / M.Tech</option>
            <option>M.Sc / MCA</option>
            <option>Other</option>
          </Select>
        </Field>
        <Field label="Year of study">
          <Select name="year" defaultValue="2nd year">
            <option>1st year</option>
            <option>2nd year</option>
            <option>3rd year</option>
            <option>4th year</option>
            <option>Postgraduate</option>
          </Select>
        </Field>
        <Field label="GitHub" hint="Optional">
          <Input name="github" placeholder="github.com/you" />
        </Field>
        <Field label="Preferred track">
          <Select name="track" defaultValue="">
            <option value="">Undecided</option>
            {TRACKS.map((t) => (
              <option key={t.id}>{t.name}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="What do you bring?">
        <div className="flex flex-wrap gap-2 pt-1">
          {SKILLS.map((s) => (
            <Chip key={s} active={skills.includes(s)} onClick={() => setSkills((v) => (v.includes(s) ? v.filter((x) => x !== s) : [...v, s]))}>
              {skills.includes(s) && <Check className="size-3" />}
              {s}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Password" hint="Min. 6 characters">
        <Input name="password" type="password" required autoComplete="new-password" />
      </Field>
      <label className="flex items-start gap-3 text-[13px] text-ivory/65">
        <input type="checkbox" required className="mt-0.5 size-4 accent-[#f3a849]" />
        <span>I am a currently enrolled student and agree to the rules and code of conduct.</span>
      </label>
      {error && <Notice tone="ember">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg">
          Register for SSN Hacks <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
        <span className="font-mono text-[10px] tracking-wide text-ivory/40">Demo mode · saved in this browser</span>
      </div>
    </form>
  )
}

export function LoginForm() {
  const me = useMe()
  const login = useAccount((s) => s.login)
  const open = useWorld((s) => s.openPanel)
  const [error, setError] = useState<string | null>(null)
  if (me) {
    return (
      <div className="space-y-6">
        <SectionTitle kicker="Signed in" title={`Welcome back, ${me.name.split(' ')[0]}.`} />
        <BoardingPass />
      </div>
    )
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const res = login(String(f.get('email') ?? ''), String(f.get('password') ?? ''))
    if (!res.ok) return setError(res.error ?? 'Could not log in.')
    setError(null)
  }
  return (
    <form onSubmit={submit} className="max-w-md space-y-6">
      <SectionTitle kicker="Returning explorer" title="Log in to the Archipelago." />
      <Field label="Email">
        <Input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Password">
        <Input name="password" type="password" required autoComplete="current-password" />
      </Field>
      {error && <Notice tone="ember">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg">
          Log in <ArrowRight className="size-4" />
        </Button>
        <Button variant="quiet" onClick={() => open('arrival', 'register')}>
          New here? Register
        </Button>
      </div>
    </form>
  )
}

export function PrizeList() {
  return (
    <div className="space-y-6">
      <SectionTitle kicker="Prize pool" title={<span className="font-display text-[44px] font-bold tracking-tight text-amber">{formatINR(EVENT.prizePool)}</span>}>
        Distributed across three overall places and two special awards. Sponsor challenges add further rewards on top.
      </SectionTitle>
      <ul className="space-y-2.5">
        {PRIZES.map((p) => (
          <li key={p.rank} className="relative flex items-center gap-5 rounded-xl border border-ivory/10 bg-ink/40 px-5 py-4">
            <span className="font-mono text-[11px] text-ivory/40">{p.rank}</span>
            <div className="flex-1">
              <div className="font-serif text-[22px] leading-none text-ivory">{p.place}</div>
              <div className="mt-1.5 text-[12px] text-ivory/55">{p.note}</div>
            </div>
            <div className="font-display text-[20px] font-semibold text-ivory tabular-nums">{formatINR(p.amount)}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
