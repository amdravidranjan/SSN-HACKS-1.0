import type { Sponsor } from '@/data/sponsors'

export function SponsorMark({ sponsor, size = 28 }: { sponsor: Sponsor; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d={sponsor.mark} fill={sponsor.color} fillRule="evenodd" />
    </svg>
  )
}

export function SponsorLockup({ sponsor, size = 26 }: { sponsor: Sponsor; size?: number }) {
  return (
    <div className="flex items-center gap-3">
      <SponsorMark sponsor={sponsor} size={size} />
      <span className="font-display text-[13px] font-semibold tracking-[0.04em] text-ivory uppercase">{sponsor.name}</span>
    </div>
  )
}
