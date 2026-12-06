import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, ExternalLink, GitBranch, PencilLine, Play, Globe } from 'lucide-react'
import { SUBMISSION_GUIDELINES, TRACKS } from '@/data/event'
import { SPONSOR_CHALLENGES } from '@/data/sponsors'
import { useAccount, useMe, useMyTeam, useMySubmission } from '@/state/account'
import { useWorld } from '@/state/world'
import { Button, Chip, Corners, Field, Input, Label, Notice, SectionTitle, Select, TextArea, cx } from '../kit'

const fmt = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

function Gate({ children }: { children: React.ReactNode }) {
  const me = useMe()
  const team = useMyTeam()
  const open = useWorld((s) => s.openPanel)
  if (!me || !team) {
    return (
      <div className="relative rounded-xl border border-ivory/10 bg-ink/40 p-8 text-center">
        <Corners />
        <div className="font-serif text-[28px] leading-tight text-ivory">{me ? 'Form a team to pass the gateway.' : 'Sign in to pass the gateway.'}</div>
        <p className="mx-auto mt-2 max-w-sm text-[13px] text-ivory/55">Submissions are made per team. One project, one track.</p>
        <div className="mt-6 flex justify-center gap-3">
          {me ? (
            <Button onClick={() => open('community', 'team')}>Go to team management</Button>
          ) : (
            <>
              <Button onClick={() => open('arrival', 'register')}>Register</Button>
              <Button variant="ghost" onClick={() => open('arrival', 'login')}>
                Log in
              </Button>
            </>
          )}
        </div>
      </div>
    )
  }
  return <>{children}</>
}

function SubmissionSummary({ onEdit }: { onEdit: () => void }) {
  const sub = useMySubmission()!
  const team = useMyTeam()!
  const links = [
    { icon: GitBranch, label: 'Repository', href: sub.repo },
    { icon: Globe, label: 'Live demo', href: sub.demo },
    { icon: Play, label: 'Demo video', href: sub.video },
  ].filter((l) => l.href)
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-teal/30 bg-gradient-to-br from-teal/[0.10] via-ink/60 to-amber/[0.05] p-6">
        <Corners color="border-teal/50" />
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className={cx('size-1.5 rounded-full', sub.status === 'submitted' ? 'bg-teal' : 'bg-amber')} />
          <span className={sub.status === 'submitted' ? 'text-teal' : 'text-amber'}>{sub.status === 'submitted' ? 'Submitted' : 'Draft'}</span>
          <span className="text-ivory/35">· v{sub.versions} · {fmt(sub.updatedAt)}</span>
        </div>
        <div className="mt-3 font-serif text-[34px] leading-none text-ivory">{sub.title}</div>
        <div className="mt-2 text-[14px] text-ivory/65">{sub.tagline}</div>
        <div className="mt-4 font-mono text-[10px] tracking-[0.14em] text-ivory/45 uppercase">
          {team.name} · {sub.track}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-xl border border-ivory/10 bg-ink/40 px-4 py-3 hover:border-ivory/30">
            <l.icon className="size-4 text-ivory/60" />
            <span className="flex-1 text-[13px] text-ivory">{l.label}</span>
            <ExternalLink className="size-3.5 text-ivory/30 group-hover:text-ivory/70" />
          </a>
        ))}
      </div>
      <Button variant="ghost" onClick={onEdit}>
        <PencilLine className="size-3.5" /> Edit submission
      </Button>
    </div>
  )
}

export function SubmitView() {
  const sub = useMySubmission()
  const team = useMyTeam()
  const save = useAccount((s) => s.saveSubmission)
  const show = useWorld((s) => s.showToast)
  const [editing, setEditing] = useState(!sub)
  const [challenges, setChallenges] = useState<string[]>(sub?.challenges ?? [])
  const [error, setError] = useState<string | null>(null)

  const handle = (e: FormEvent<HTMLFormElement>, final: boolean) => {
    e.preventDefault()
    const form = (e.currentTarget.closest('form') ?? e.currentTarget) as HTMLFormElement
    const f = new FormData(form)
    const get = (k: string) => String(f.get(k) ?? '').trim()
    const repo = get('repo')
    if (final && !/^https?:\/\/(www\.)?(github|gitlab)\.com\/.+/i.test(repo)) return setError('Add a public GitHub or GitLab repository URL.')
    if (final && !get('demo') && !get('video')) return setError('Add a live demo link or a demo video.')
    if (!get('title')) return setError('Give your project a title.')
    const res = save(
      {
        title: get('title'),
        tagline: get('tagline'),
        track: get('track'),
        challenges,
        repo,
        demo: get('demo'),
        video: get('video'),
        description: get('description'),
        reused: get('reused'),
      },
      final,
    )
    if (!res.ok) return setError(res.error ?? 'Could not save')
    setError(null)
    show(final ? 'Project submitted through the gateway' : 'Draft saved')
    if (final) setEditing(false)
  }

  return (
    <Gate>
      {!editing && sub ? (
        <SubmissionSummary onEdit={() => setEditing(true)} />
      ) : (
        <form className="space-y-6" onSubmit={(e) => handle(e, true)}>
          <SectionTitle kicker="Project submission" title="Send your work through the gateway.">
            Editable until code freeze at 10:00 on 21 February. The last version counts.
          </SectionTitle>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Project title">
              <Input name="title" required defaultValue={sub?.title} placeholder="Skyward" />
            </Field>
            <Field label="Track">
              <Select name="track" defaultValue={sub?.track ?? team?.track ?? TRACKS[0].name}>
                {TRACKS.map((t) => (
                  <option key={t.id}>{t.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="One-line pitch">
            <Input name="tagline" defaultValue={sub?.tagline} placeholder="What it does, in one breath." />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="GitHub repository">
              <Input name="repo" defaultValue={sub?.repo} placeholder="https://github.com/…" />
            </Field>
            <Field label="Live demo" hint="Optional">
              <Input name="demo" defaultValue={sub?.demo} placeholder="https://…" />
            </Field>
            <Field label="Demo video" hint="Optional">
              <Input name="video" defaultValue={sub?.video} placeholder="https://youtu.be/…" />
            </Field>
          </div>
          <Field label="Sponsor challenges attempted">
            <div className="flex flex-wrap gap-2 pt-1">
              {SPONSOR_CHALLENGES.map((c) => (
                <Chip key={c.title} active={challenges.includes(c.title)} onClick={() => setChallenges((v) => (v.includes(c.title) ? v.filter((x) => x !== c.title) : [...v, c.title]))}>
                  {challenges.includes(c.title) && <Check className="size-3" />}
                  {c.title}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="Description">
            <TextArea name="description" defaultValue={sub?.description} placeholder="The problem, your approach, what works today." />
          </Field>
          <Field label="Declared reuse" hint="Libraries, APIs, models, boilerplates">
            <Input name="reused" defaultValue={sub?.reused} placeholder="Next.js, OpenStreetMap, Whisper…" />
          </Field>
          {error && <Notice tone="ember">{error}</Notice>}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg">
              {sub?.status === 'submitted' ? 'Update submission' : 'Submit project'} <ArrowRight className="size-4" />
            </Button>
            <Button variant="ghost" onClick={(e) => handle(e as unknown as FormEvent<HTMLFormElement>, false)}>
              Save draft
            </Button>
            {sub && (
              <Button variant="quiet" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </Gate>
  )
}

export function GuidelinesView() {
  return (
    <div>
      <SectionTitle kicker="Submission guidelines" title="What crosses the gateway." />
      <ol className="space-y-2.5">
        {SUBMISSION_GUIDELINES.map((g, i) => (
          <li key={g.title} className="flex gap-5 rounded-xl border border-ivory/10 bg-ink/40 p-5">
            <span className="font-mono text-[11px] text-teal">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className="font-serif text-[22px] leading-none text-ivory">{g.title}</div>
              <p className="mt-2 text-[13px] leading-relaxed text-ivory/60">{g.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function StatusView() {
  const sub = useMySubmission()
  const states = [
    { k: 'draft', label: 'Draft', text: 'Saved but not yet submitted.' },
    { k: 'submitted', label: 'Submitted', text: 'Received at the Frontier. You can still edit until code freeze.' },
    { k: 'review', label: 'Under review', text: 'Judges review projects after 10:00 on 21 Feb.' },
    { k: 'results', label: 'Results', text: 'Announced at the Summit, 15:00 on 21 Feb.' },
  ]
  const idx = !sub ? -1 : sub.status === 'submitted' ? 1 : 0
  return (
    <Gate>
      <SectionTitle kicker="Submission status" title={sub ? sub.title : 'Nothing submitted yet.'}>
        {sub ? `Version ${sub.versions} · last updated ${fmt(sub.updatedAt)}` : 'Start a draft in the Submit tab. The gateway activates once it receives your work.'}
      </SectionTitle>
      <ol className="relative ml-2 border-l border-ivory/12">
        {states.map((s, i) => (
          <li key={s.k} className="relative pb-7 pl-7 last:pb-0">
            <span
              className={cx(
                'absolute top-1 -left-[6px] grid size-3 place-items-center rounded-full border',
                i < idx ? 'border-teal bg-teal' : i === idx ? 'border-amber bg-amber shadow-[0_0_14px_rgba(243,168,73,0.8)]' : 'border-ivory/30 bg-night',
              )}
            />
            <div className={cx('text-[16px]', i <= idx ? 'text-ivory' : 'text-ivory/45')}>{s.label}</div>
            <div className="mt-1 text-[13px] text-ivory/50">{s.text}</div>
          </li>
        ))}
      </ol>
      {sub?.challenges.length ? (
        <div className="mt-8">
          <Label className="mb-3">Challenges tagged</Label>
          <div className="flex flex-wrap gap-2">
            {sub.challenges.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </div>
        </div>
      ) : null}
    </Gate>
  )
}
