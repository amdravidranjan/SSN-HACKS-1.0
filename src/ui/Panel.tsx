import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { ISLAND_MAP, localToWorld, type IslandId } from '@/config/world'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'
import { ArrivalOverview, LoginForm, PrizeList, RegisterForm } from './panels/ArrivalPanel'
import { ProblemsView, RulesView, TechView, TracksView } from './panels/DiscoveryPanel'
import { ChallengesView, PartnersView, SponsorsView } from './panels/CommercePanel'
import { AnnouncementsView, JudgingView, ScheduleView, StagesView } from './panels/ArenaPanel'
import { DashboardView, FaqView, FindView, SupportView, TeamView } from './panels/CommunityPanel'
import { GuidelinesView, StatusView, SubmitView } from './panels/FrontierPanel'
import { HallView, SummitPrizes, WinnersView } from './panels/SummitPanel'
import { cx } from './kit'

interface TabDef {
  id: string
  label: string
  render: (param?: string) => ReactNode
}

export const TABS: Record<IslandId, TabDef[]> = {
  arrival: [
    { id: 'overview', label: 'Welcome', render: () => <ArrivalOverview /> },
    { id: 'register', label: 'Register', render: () => <RegisterForm /> },
    { id: 'login', label: 'Log in', render: () => <LoginForm /> },
    { id: 'prizes', label: 'Prize pool', render: () => <PrizeList /> },
  ],
  discovery: [
    { id: 'tracks', label: 'Tracks', render: () => <TracksView /> },
    { id: 'problems', label: 'Problem statements', render: (p) => <ProblemsView initial={p} /> },
    { id: 'rules', label: 'Rules & eligibility', render: () => <RulesView /> },
    { id: 'tech', label: 'Technologies', render: () => <TechView /> },
  ],
  commerce: [
    { id: 'sponsors', label: 'Sponsors', render: () => <SponsorsView /> },
    { id: 'partners', label: 'Partners', render: () => <PartnersView /> },
    { id: 'challenges', label: 'Challenges', render: () => <ChallengesView /> },
  ],
  arena: [
    { id: 'schedule', label: 'Schedule', render: () => <ScheduleView /> },
    { id: 'stages', label: 'Stages', render: () => <StagesView /> },
    { id: 'judging', label: 'Judging', render: () => <JudgingView /> },
    { id: 'announcements', label: 'Live', render: () => <AnnouncementsView /> },
  ],
  community: [
    { id: 'dashboard', label: 'Dashboard', render: () => <DashboardView /> },
    { id: 'team', label: 'Your team', render: () => <TeamView /> },
    { id: 'find', label: 'Find teammates', render: () => <FindView /> },
    { id: 'faq', label: 'FAQ', render: () => <FaqView /> },
    { id: 'support', label: 'Support', render: () => <SupportView /> },
  ],
  frontier: [
    { id: 'submit', label: 'Submit', render: () => <SubmitView /> },
    { id: 'guidelines', label: 'Guidelines', render: () => <GuidelinesView /> },
    { id: 'status', label: 'Status', render: () => <StatusView /> },
  ],
  summit: [
    { id: 'prizes', label: 'Prizes', render: () => <SummitPrizes /> },
    { id: 'winners', label: 'Winners', render: () => <WinnersView /> },
    { id: 'hall', label: 'Hall of fame', render: () => <HallView /> },
  ],
}

export function IslandContent({ island, tab, onTab }: { island: IslandId; tab: string; onTab: (t: string) => void }) {
  const tabs = TABS[island]
  const [id, param] = (tab || ISLAND_MAP[island].defaultTab).split(':')
  const current = tabs.find((t) => t.id === id) ?? tabs[0]
  return (
    <>
      <div className="scrollbar-thin -mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === current.id}
            type="button"
            onClick={() => onTab(t.id)}
            className={cx(
              'relative shrink-0 rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors',
              t.id === current.id ? 'bg-ivory text-ink' : 'text-ivory/60 hover:bg-ivory/8 hover:text-ivory',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div key={island + current.id + (param ?? '')} className="pt-8" style={{ animation: 'marker-in 0.6s cubic-bezier(0.22,1,0.36,1) both' }}>
        {current.render(param)}
      </div>
    </>
  )
}

/** Nudge the explore camera towards the opened structure and leave room for the panel. */
function usePanelCamera(open: boolean, island: IslandId | undefined, tab: string | undefined) {
  const saved = useRef<{ goal: [number, number, number]; radius: number; island: IslandId } | null>(null)
  useEffect(() => {
    const s = useWorld.getState()
    const ex = runtime.explore
    if (open && island && s.mode === 'explore' && s.focus === island) {
      if (!saved.current) saved.current = { goal: ex.goal.toArray() as [number, number, number], radius: ex.goalRadius, island }
      const base = saved.current
      const cfg = ISLAND_MAP[island]
      const spot = cfg.hotspots.find((h) => h.tab === (tab ?? '').split(':')[0])
      ex.goal.fromArray(base.goal)
      if (spot) ex.goal.lerp(localToWorld(island, spot.position), 0.45)
      const wide = window.innerWidth > 900
      ex.goalRadius = base.radius * (spot ? 0.82 : 0.95)
      if (wide) {
        const rx = Math.cos(ex.goalAz)
        const rz = -Math.sin(ex.goalAz)
        ex.goal.x += rx * ex.goalRadius * 0.3
        ex.goal.z += rz * ex.goalRadius * 0.3
      }
    }
    if (!open && saved.current) {
      if (s.mode === 'explore' && s.focus === saved.current.island) {
        ex.goal.fromArray(saved.current.goal)
        ex.goalRadius = saved.current.radius
      }
      saved.current = null
    }
  }, [open, island, tab])
}

export function Panel() {
  const panel = useWorld((s) => s.panel)
  const close = useWorld((s) => s.closePanel)
  const openPanel = useWorld((s) => s.openPanel)
  const mode = useWorld((s) => s.mode)
  const [shown, setShown] = useState(panel)
  const open = !!panel
  useEffect(() => {
    if (panel) setShown(panel)
  }, [panel])
  useEffect(() => {
    if (mode !== 'journey') return
    if (open) runtime.lenis?.stop()
    else runtime.lenis?.start()
  }, [open, mode])
  usePanelCamera(open, panel?.island, panel?.tab)

  const cfg = shown ? ISLAND_MAP[shown.island] : null
  return (
    <div className={cx('fixed inset-0 z-50', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <div
        onClick={close}
        className={cx(
          'absolute inset-0 bg-gradient-to-r from-transparent via-ink/10 to-ink/50 transition-opacity duration-700 max-sm:bg-ink/55',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-label={cfg?.name}
        className={cx(
          // Phones: leave a strip of the scene visible above the panel; tapping it closes the panel.
          'absolute top-0 right-0 flex h-full w-full flex-col sm:w-[min(780px,94vw)] max-sm:top-14 max-sm:h-[calc(100%-3.5rem)] max-sm:overflow-hidden max-sm:rounded-t-2xl',
          'transition-[transform,opacity] duration-[900ms] ease-[var(--ease-world)]',
          open ? 'translate-x-0 opacity-100' : 'translate-x-[106%] opacity-60',
        )}
      >
        <div className="glass relative flex h-full flex-col overflow-hidden border-y-0 border-r-0 shadow-[-40px_0_80px_-20px_rgba(0,0,0,0.6)]">
          {cfg && shown && (
            <>
              <header className="relative h-[220px] shrink-0 overflow-hidden sm:h-[250px]">
                <img
                  key={cfg.image}
                  src={cfg.image}
                  alt=""
                  className="absolute inset-0 size-full object-cover transition-transform duration-[2400ms] ease-[var(--ease-world)]"
                  style={{ transform: open ? 'scale(1.02)' : 'scale(1.12)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/20 to-[#0e1011]" />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-7">
                  <div className="font-mono text-[10px] tracking-[0.24em] text-ivory/80 uppercase">
                    {cfg.code} / 07 · {cfg.sections}
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    className="glass grid size-10 place-items-center rounded-full text-ivory transition-colors hover:border-ivory/40"
                    aria-label="Close panel"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="absolute inset-x-0 bottom-0 px-6 pb-5 sm:px-10">
                  <div className="font-mono text-[10px] tracking-[0.24em] text-amber uppercase">{cfg.plain}</div>
                  <h2 className="mt-1 font-serif text-[46px] leading-none text-ivory sm:text-[56px]">{cfg.name}</h2>
                </div>
              </header>
              <div data-lenis-prevent className="scrollbar-thin flex-1 overflow-y-auto px-6 pt-5 pb-16 sm:px-10">
                <IslandContent island={shown.island} tab={shown.tab} onTab={(t) => openPanel(shown.island, t)} />
              </div>
              <footer className="flex shrink-0 items-center justify-between border-t border-ivory/8 px-6 py-3 sm:px-10">
                <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/40 uppercase">Esc · return to the world</span>
                <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/40 uppercase">SSN Hacks 1.0</span>
              </footer>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
