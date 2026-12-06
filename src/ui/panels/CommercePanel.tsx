import { Mail } from 'lucide-react'
import { EVENT } from '@/data/event'
import { SPONSORS, SPONSOR_CHALLENGES, type Sponsor } from '@/data/sponsors'
import { Corners, Label, Notice, SectionTitle, cx } from '../kit'
import { SponsorMark } from '../SponsorLogo'

function SponsorCard({ s, large }: { s: Sponsor; large?: boolean }) {
  return (
    <article
      className={cx(
        'group relative overflow-hidden rounded-xl border border-ivory/10 bg-ink/45 transition-colors hover:border-ivory/25',
        large ? 'p-7' : 'p-5',
      )}
    >
      <div
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-25 blur-3xl transition-opacity group-hover:opacity-45"
        style={{ background: s.color }}
      />
      <Corners className="opacity-60" />
      <div className={cx('flex items-start gap-4', large && 'gap-6')}>
        <div className={cx('grid shrink-0 place-items-center rounded-lg border border-ivory/10 bg-night', large ? 'size-20' : 'size-14')}>
          <SponsorMark sponsor={s} size={large ? 44 : 30} />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: s.color }}>
            {s.tier} · {s.sector}
          </div>
          <div className={cx('mt-1.5 font-display font-semibold tracking-tight text-ivory uppercase', large ? 'text-[24px]' : 'text-[16px]')}>{s.name}</div>
          <p className={cx('mt-2 leading-relaxed text-ivory/60', large ? 'text-[14px]' : 'text-[13px]')}>{s.description}</p>
        </div>
      </div>
    </article>
  )
}

export function SponsorsView() {
  const title = SPONSORS.filter((s) => s.tier === 'Title')
  const plat = SPONSORS.filter((s) => s.tier === 'Platinum')
  const gold = SPONSORS.filter((s) => s.tier === 'Gold')
  return (
    <div className="space-y-8">
      <SectionTitle kicker="The Exchange" title="The organisations powering the Archipelago." />
      <div>
        <Label className="mb-3">Title sponsor</Label>
        {title.map((s) => (
          <SponsorCard key={s.id} s={s} large />
        ))}
      </div>
      <div>
        <Label className="mb-3">Platinum</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          {plat.map((s) => (
            <SponsorCard key={s.id} s={s} />
          ))}
        </div>
      </div>
      <div>
        <Label className="mb-3">Gold</Label>
        <div className="grid gap-3">
          {gold.map((s) => (
            <SponsorCard key={s.id} s={s} />
          ))}
        </div>
      </div>
      <Notice tone="amber">Sponsor line-up shown here is a placeholder preview. Confirmed partners will be announced soon.</Notice>
    </div>
  )
}

export function PartnersView() {
  const partners = SPONSORS.filter((s) => s.tier === 'Partner')
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Partner organisations" title="Builders backing builders.">
        Hardware, tooling and design partners running labs, clinics and perks throughout the 24 hours.
      </SectionTitle>
      <div className="grid gap-3">
        {partners.map((s) => (
          <SponsorCard key={s.id} s={s} />
        ))}
      </div>
      <div className="relative rounded-xl border border-amber/25 bg-amber/[0.06] p-6">
        <Corners color="border-amber/50" />
        <div className="font-serif text-[26px] leading-tight text-ivory">Build an island with us.</div>
        <p className="mt-2 text-[14px] text-ivory/65">Sponsorship decks, challenge formats and booth space at the Exchange are available.</p>
        <a
          href={`mailto:${EVENT.contactEmail}?subject=Sponsoring%20SSN%20Hacks%201.0`}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-amber px-5 font-mono text-[12px] font-medium tracking-[0.14em] text-ink uppercase hover:bg-[#f7b965]"
        >
          <Mail className="size-3.5" /> Become a sponsor
        </a>
      </div>
    </div>
  )
}

export function ChallengesView() {
  return (
    <div className="space-y-6">
      <SectionTitle kicker="Sponsor challenges" title="Side quests with their own rewards.">
        Attempt any of these on top of your main track. Tag them when you submit at the Frontier.
      </SectionTitle>
      <div className="grid gap-3">
        {SPONSOR_CHALLENGES.map((c) => {
          const s = SPONSORS.find((x) => x.id === c.sponsor)!
          return (
            <article key={c.title} className="relative rounded-xl border border-ivory/10 bg-ink/45 p-5">
              <Corners className="opacity-50" />
              <div className="flex items-center gap-3">
                <SponsorMark sponsor={s} size={22} />
                <span className="font-mono text-[10px] tracking-[0.18em] text-ivory/55 uppercase">{s.name}</span>
              </div>
              <div className="mt-3 font-serif text-[24px] leading-tight text-ivory">{c.title}</div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ivory/60">{c.text}</p>
              <div className="mt-4 inline-flex rounded-full border border-teal/30 bg-teal/[0.06] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-teal uppercase">
                Reward · {c.reward}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
