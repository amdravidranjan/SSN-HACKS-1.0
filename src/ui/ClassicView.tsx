import { useState } from 'react'
import { ArrowRight, Globe } from 'lucide-react'
import { ISLANDS, type IslandId } from '@/config/world'
import { EVENT } from '@/data/event'
import { useWorld } from '@/state/world'
import { hasWebGL } from '@/config/quality'
import { IslandContent } from './Panel'
import { Countdown } from './Countdown'
import { Button, formatINR } from './kit'

function Section({ id }: { id: IslandId }) {
  const cfg = ISLANDS.find((i) => i.id === id)!
  const [tab, setTab] = useState(cfg.defaultTab)
  return (
    <section id={id} className="scroll-mt-20 border-t border-ivory/8 py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[380px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-ivory/10">
            <img src={cfg.image} alt={`${cfg.name} concept art`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
          </div>
          <div className="mt-6 font-mono text-[10px] tracking-[0.24em] text-amber uppercase">
            {cfg.code} / 07 · {cfg.epithet}
          </div>
          <h2 className="mt-2 font-serif text-[48px] leading-none text-ivory">{cfg.name}</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-ivory/65">{cfg.summary}</p>
        </div>
        <div className="min-w-0">
          <IslandContent island={id} tab={tab} onTab={setTab} />
        </div>
      </div>
    </section>
  )
}

export function ClassicView() {
  const set = useWorld((s) => s.set)
  const webgl = hasWebGL()
  return (
    <div className="min-h-screen bg-ink text-ivory">
      <header className="sticky top-0 z-40 border-b border-ivory/8 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <a href="#top" className="font-display text-[15px] font-semibold tracking-[0.06em]">
            SSN HACKS <span className="text-amber">1.0</span>
          </a>
          <nav className="hidden gap-5 lg:flex">
            {ISLANDS.map((i) => (
              <a key={i.id} href={`#${i.id}`} className="font-mono text-[10px] tracking-[0.2em] text-ivory/60 uppercase hover:text-ivory">
                {i.short}
              </a>
            ))}
          </nav>
          {webgl && (
            <Button size="sm" variant="ghost" onClick={() => set({ classic: false })}>
              <Globe className="size-3.5" /> Enter the 3D world
            </Button>
          )}
        </div>
      </header>
      <section id="top" className="relative isolate overflow-hidden">
        <img src="/images/keyart.webp" alt="The Archipelago: seven floating islands above the clouds" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/30 via-ink/40 to-ink" />
        <div className="mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-end px-6 pt-32 pb-20">
          <div className="font-mono text-[11px] tracking-[0.28em] text-ivory/80 uppercase">The Archipelago · {EVENT.dates}</div>
          <h1 className="mt-4 font-display text-[64px] leading-[0.85] font-extrabold tracking-tight sm:text-[128px]">
            SSN HACKS <span className="text-transparent" style={{ WebkitTextStroke: '1.5px #f3a849' }}>1.0</span>
          </h1>
          <p className="mt-6 max-w-xl font-serif text-[26px] leading-tight text-ivory/90">{EVENT.tagline}</p>
          <div className="mt-10 flex flex-wrap items-end gap-10">
            <div>
              <div className="hud-label">Prize pool</div>
              <div className="mt-2 font-display text-[48px] leading-none font-bold text-amber">{formatINR(EVENT.prizePool)}</div>
            </div>
            <div>
              <div className="hud-label mb-2">Hacking begins in</div>
              <Countdown />
            </div>
          </div>
          <div className="mt-10">
            <a href="#arrival" className="inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 font-mono text-[13px] font-medium tracking-[0.14em] text-ink uppercase">
              Register now <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </section>
      {ISLANDS.map((i) => (
        <Section key={i.id} id={i.id} />
      ))}
      <footer className="border-t border-ivory/8 py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 font-mono text-[10px] tracking-[0.2em] text-ivory/45 uppercase">
          <span>SSN Hacks 1.0 · {EVENT.host}</span>
          <span>{EVENT.contactEmail}</span>
        </div>
      </footer>
    </div>
  )
}
