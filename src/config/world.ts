import { Vector3 } from 'three'

export type IslandId = 'arrival' | 'discovery' | 'commerce' | 'arena' | 'community' | 'frontier' | 'summit'
export type V3 = [number, number, number]

export interface Hotspot {
  id: string
  label: string
  tab: string
  /** Local island coordinates (+z faces outward, towards the island's viewpoint). */
  position: V3
}

export interface IslandConfig {
  id: IslandId
  index: number
  code: string
  name: string
  short: string
  /** What the island means in plain words, shown next to the name (max 22 characters, test-enforced). */
  plain: string
  epithet: string
  sections: string
  summary: string
  /** Plain-language summary shown on phones. Max 90 characters (enforced by tests). */
  summaryShort: string
  stats: { value: string; label: string }[]
  position: V3
  radius: number
  depth: number
  rotationY: number
  /** Camera viewpoint in island-local space. */
  viewLocal: { position: V3; target: V3; fov: number }
  labelHeight: number
  image: string
  defaultTab: string
  hotspots: Hotspot[]
}

const ring = (angleDeg: number, r: number, y: number): V3 => {
  const a = (angleDeg * Math.PI) / 180
  return [Math.round(Math.sin(a) * r * 10) / 10, y, Math.round(Math.cos(a) * r * 10) / 10]
}

/** Rotation so that the island's local +z axis faces away from the world centre. */
const outward = (p: V3) => (p[0] === 0 && p[2] === 0 ? 0 : Math.atan2(p[0], p[2]))

const base = (p: V3) => ({ position: p, rotationY: outward(p) })

export const ISLANDS: IslandConfig[] = [
  {
    id: 'arrival',
    index: 1,
    code: '01',
    name: 'Arrival Island',
    short: 'Gateway',
    plain: 'Start & register',
    epithet: 'The Gateway',
    sections: 'Welcome · Registration',
    summary:
      'Every voyage across the Archipelago begins at the Gateway. Register your crew, claim your place on the landing platform and watch the clock run down to launch.',
    summaryShort: 'Start here: register your team of 2–4 and see the ₹70K prize pool.',
    stats: [
      { value: '₹70K', label: 'Prize pool' },
      { value: '24h', label: 'Of building' },
      { value: '2–4', label: 'Per team' },
    ],
    ...base(ring(0, 165, 0)),
    radius: 20,
    depth: 40,
    viewLocal: { position: [16, 12, 60], target: [-2, 4, 0], fov: 48 },
    labelHeight: 24,
    image: '/images/arrival.webp',
    defaultTab: 'overview',
    hotspots: [
      { id: 'register', label: 'Registration terminal', tab: 'register', position: [3, 7, -10] },
      { id: 'monument', label: 'The monument · Prizes', tab: 'prizes', position: [-4, 17, -1] },
      { id: 'pad', label: 'Landing platform', tab: 'overview', position: [9, 4, 13] },
    ],
  },
  {
    id: 'discovery',
    index: 2,
    code: '02',
    name: 'Discovery Island',
    short: 'Discovery',
    plain: 'Tracks & rules',
    epithet: 'The Knowledge Grounds',
    sections: 'Tracks · Challenges · Rules',
    summary:
      'Research towers, observatories and glass biodomes hold the six tracks, eighteen problem statements and the rules that govern the world.',
    summaryShort: 'Six tracks, eighteen problem statements and the rules.',
    stats: [
      { value: '06', label: 'Tracks' },
      { value: '18', label: 'Problem statements' },
      { value: '12', label: 'Technologies' },
    ],
    ...base(ring(-60, 160, 14)),
    radius: 28,
    depth: 56,
    viewLocal: { position: [26, 18, 90], target: [0, 3, 0], fov: 48 },
    labelHeight: 36,
    image: '/images/discovery.webp',
    defaultTab: 'tracks',
    hotspots: [
      { id: 'tower', label: 'Research towers · Tracks', tab: 'tracks', position: [-10, 30, -6] },
      { id: 'observatory', label: 'Observatory · Problem statements', tab: 'problems', position: [11, 12, -8] },
      { id: 'dome', label: 'Biodome · Rules & eligibility', tab: 'rules', position: [3, 8, 9] },
      { id: 'lab', label: 'Experiment · Technologies', tab: 'tech', position: [-6, 13, 5] },
    ],
  },
  {
    id: 'commerce',
    index: 3,
    code: '03',
    name: 'Commerce Island',
    short: 'Exchange',
    plain: 'Sponsors',
    epithet: 'The Exchange',
    sections: 'Sponsors · Partners',
    summary:
      'A floating market of ideas. Meet the organisations powering SSN Hacks, the partners behind it and the challenges they have brought aboard.',
    summaryShort: 'The sponsors and partners behind SSN Hacks and their challenges.',
    stats: [
      { value: '09', label: 'Organisations' },
      { value: '04', label: 'Sponsor challenges' },
      { value: '01', label: 'Exhibition hall' },
    ],
    ...base(ring(-120, 160, 24)),
    radius: 26,
    depth: 50,
    viewLocal: { position: [-24, 26, 88], target: [0, 11, 0], fov: 48 },
    labelHeight: 52,
    image: '/images/commerce.webp',
    defaultTab: 'sponsors',
    hotspots: [
      { id: 'hall', label: 'Exhibition hall · Sponsors', tab: 'sponsors', position: [0, 8, 8] },
      { id: 'tower', label: 'Exchange tower · Partners', tab: 'partners', position: [-1, 46, -12] },
      { id: 'plaza', label: 'Display plaza · Challenges', tab: 'challenges', position: [7, 7, 16] },
    ],
  },
  {
    id: 'arena',
    index: 4,
    code: '04',
    name: 'Arena Island',
    short: 'Arena',
    plain: 'Schedule & judging',
    epithet: 'The Battleground',
    sections: 'Schedule · Judging',
    summary:
      'Twenty-four hours, one arena. The full schedule, the stages of the competition, how judging works and every live announcement.',
    summaryShort: 'The 24-hour schedule, the competition stages and how judging works.',
    stats: [
      { value: '24h', label: 'Hacking window' },
      { value: '06', label: 'Stages' },
      { value: '05', label: 'Judging criteria' },
    ],
    ...base(ring(180, 166, 6)),
    radius: 32,
    depth: 56,
    viewLocal: { position: [28, 26, 100], target: [0, 3, 0], fov: 48 },
    labelHeight: 30,
    image: '/images/arena.webp',
    defaultTab: 'schedule',
    hotspots: [
      { id: 'screens', label: 'Arena screens · Schedule', tab: 'schedule', position: [-9, 15, 21] },
      { id: 'stage', label: 'Centre stage · Stages', tab: 'stages', position: [0, 13, 0] },
      { id: 'tower', label: 'Observation tower · Judging', tab: 'judging', position: [22, 25, 13] },
      { id: 'feed', label: 'Broadcast · Announcements', tab: 'announcements', position: [9, 15, 21] },
    ],
  },
  {
    id: 'community',
    index: 5,
    code: '05',
    name: 'Community Island',
    short: 'Community',
    plain: 'Teams & help',
    epithet: 'The Settlement',
    sections: 'Teams · Participants',
    summary:
      'Where builders find each other. Your participant dashboard, team management, a board for finding teammates, answers and a line to the organisers.',
    summaryShort: 'Your dashboard, your team, finding teammates, FAQ and support.',
    stats: [
      { value: '2–4', label: 'Team size' },
      { value: '08', label: 'Answers' },
      { value: '24/7', label: 'Support' },
    ],
    ...base(ring(120, 160, -4)),
    radius: 26,
    depth: 46,
    viewLocal: { position: [-22, 18, 84], target: [0, 1, 0], fov: 48 },
    labelHeight: 28,
    image: '/images/community.webp',
    defaultTab: 'dashboard',
    hotspots: [
      { id: 'home', label: 'Your pod · Dashboard', tab: 'dashboard', position: [-7, 6, 6] },
      { id: 'plaza', label: 'Gathering plaza · Your team', tab: 'team', position: [1, 4, 3] },
      { id: 'tower', label: 'Comms tower · Find teammates', tab: 'find', position: [-12, 22, -10] },
      { id: 'faq', label: 'Archive · FAQ', tab: 'faq', position: [10, 6, 7] },
      { id: 'support', label: 'Relay · Support', tab: 'support', position: [13, 18, -6] },
    ],
  },
  {
    id: 'frontier',
    index: 6,
    code: '06',
    name: 'The Frontier',
    short: 'Frontier',
    plain: 'Submit project',
    epithet: 'The Unknown',
    sections: 'Submissions · Guidelines',
    summary:
      'Beyond the gateway lies everything you have built. Submit your project, link the repository and demo, edit until code freeze and follow its status.',
    summaryShort: 'Submit your project: repository, demo link and status until code freeze.',
    stats: [
      { value: '01', label: 'Submission per team' },
      { value: '10:00', label: 'Code freeze' },
      { value: '03', label: 'Required links' },
    ],
    ...base(ring(60, 160, 16)),
    radius: 24,
    depth: 62,
    viewLocal: { position: [22, 12, 78], target: [0, 5, 0], fov: 48 },
    labelHeight: 30,
    image: '/images/frontier.webp',
    defaultTab: 'submit',
    hotspots: [
      { id: 'facility', label: 'Submission facility', tab: 'submit', position: [11, 8, 7] },
      { id: 'monolith', label: 'Monoliths · Guidelines', tab: 'guidelines', position: [-11, 11, 2] },
      { id: 'gate', label: 'The gateway · Status', tab: 'status', position: [0, 20, -4] },
    ],
  },
  {
    id: 'summit',
    index: 7,
    code: '07',
    name: 'The Summit',
    short: 'Summit',
    plain: 'Prizes & winners',
    epithet: 'The Pinnacle',
    sections: 'Winners · Hall of fame',
    summary:
      'The monument that rises above every cloud. Where the prizes are distributed, the results unveiled and the winners of SSN Hacks 1.0 etched for every future voyager.',
    summaryShort: 'Prizes, winners and the SSN Hacks 1.0 hall of fame.',
    stats: [
      { value: '₹70K', label: 'Prize pool' },
      { value: '05', label: 'Awards' },
      { value: '01', label: 'Hall of fame' },
    ],
    position: [0, 12, 0],
    rotationY: 0,
    radius: 46,
    depth: 92,
    viewLocal: { position: [44, 58, 182], target: [0, 58, 0], fov: 50 },
    labelHeight: 156,
    image: '/images/summit.webp',
    defaultTab: 'prizes',
    hotspots: [
      { id: 'crown', label: 'The crown · Prize distribution', tab: 'prizes', position: [0, 133, 0] },
      { id: 'displays', label: 'Grand displays · Winners', tab: 'winners', position: [0, 10, 25] },
      { id: 'hall', label: 'Spire base · Hall of fame', tab: 'hall', position: [-12, 26, 6] },
    ],
  },
]

export const ISLAND_MAP = Object.fromEntries(ISLANDS.map((i) => [i.id, i])) as Record<IslandId, IslandConfig>
export const ISLAND_ORDER: IslandId[] = ISLANDS.map((i) => i.id)

export function localToWorld(id: IslandId, local: V3, out = new Vector3()): Vector3 {
  const cfg = ISLAND_MAP[id]
  const c = Math.cos(cfg.rotationY)
  const s = Math.sin(cfg.rotationY)
  const [x, y, z] = local
  return out.set(cfg.position[0] + x * c + z * s, cfg.position[1] + y, cfg.position[2] - x * s + z * c)
}

export function islandView(id: IslandId) {
  const cfg = ISLAND_MAP[id]
  return {
    position: localToWorld(id, cfg.viewLocal.position),
    target: localToWorld(id, cfg.viewLocal.target),
    fov: cfg.viewLocal.fov,
  }
}

export const WORLD_OVERVIEW = {
  position: new Vector3(205, 150, 330),
  target: new Vector3(0, 12, 0),
  fov: 50,
}

/** Pairs of islands linked by grand suspended bridges. */
export const BRIDGES: [IslandId, IslandId][] = [
  ['arrival', 'summit'],
  ['arena', 'summit'],
]

/** Energy routes: spokes to the summit plus the outer ring. */
export const ROUTES: { from: IslandId; to: IslandId; arc: number; pods: number }[] = [
  { from: 'discovery', to: 'summit', arc: 16, pods: 2 },
  { from: 'commerce', to: 'summit', arc: 10, pods: 2 },
  { from: 'community', to: 'summit', arc: 20, pods: 2 },
  { from: 'frontier', to: 'summit', arc: 12, pods: 2 },
  { from: 'arrival', to: 'discovery', arc: 8, pods: 1 },
  { from: 'discovery', to: 'commerce', arc: 6, pods: 1 },
  { from: 'commerce', to: 'arena', arc: 9, pods: 1 },
  { from: 'arena', to: 'community', arc: 7, pods: 1 },
  { from: 'community', to: 'frontier', arc: 10, pods: 1 },
  { from: 'frontier', to: 'arrival', arc: 8, pods: 1 },
]
