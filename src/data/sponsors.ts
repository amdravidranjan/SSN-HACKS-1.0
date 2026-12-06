// Placeholder organisations. Replace with confirmed sponsors before launch.

export type SponsorTier = 'Title' | 'Platinum' | 'Gold' | 'Partner'

export interface Sponsor {
  id: string
  name: string
  tier: SponsorTier
  sector: string
  description: string
  /** 24×24 SVG path data (even-odd fill). Shared by HTML and in-world signage. */
  mark: string
  color: string
}

export const SPONSORS: Sponsor[] = [
  {
    id: 'northwind',
    name: 'Northwind Labs',
    tier: 'Title',
    sector: 'Applied AI research',
    description: 'Builds on-device AI for the next billion users. Title sponsor of SSN Hacks 1.0 and host of the Intelligent Systems mentor bench.',
    mark: 'M12 2 22.5 20.5H1.5Z M12 8.4 17 17.2H7Z',
    color: '#f3a849',
  },
  {
    id: 'kestrel',
    name: 'Kestrel Cloud',
    tier: 'Platinum',
    sector: 'Cloud infrastructure',
    description: 'Developer-first cloud credits for every finalist team, plus engineers on site through the night.',
    mark: 'M2 15C6 6 10 6 12 12s6 6 10-3v5c-4 9-8 9-10 3S6 11 2 20Z',
    color: '#74e4d2',
  },
  {
    id: 'aurum',
    name: 'Aurum Capital',
    tier: 'Platinum',
    sector: 'Venture & fintech',
    description: 'Early-stage investors backing student founders. Running the FinTech & Digital Trust challenge.',
    mark: 'M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 1 0 0-21Z M12 7a5 5 0 1 1 0 10 5 5 0 1 1 0-10Z',
    color: '#e8c27a',
  },
  {
    id: 'monolith',
    name: 'Monolith Systems',
    tier: 'Gold',
    sector: 'Enterprise software',
    description: 'Infrastructure software for large organisations. Offering internship interviews to standout builders.',
    mark: 'M3 3h18v4.5H3Z M3 9.75h18v4.5H3Z M3 16.5h11v4.5H3Z',
    color: '#d9c8a9',
  },
  {
    id: 'tidewater',
    name: 'Tidewater AI',
    tier: 'Gold',
    sector: 'Climate intelligence',
    description: 'Climate risk models for coastal cities. Mentoring the Sustainable Futures track.',
    mark: 'M12 1.5 21.5 7v10L12 22.5 2.5 17V7Z M12 7.2l4.6 2.65v5.3L12 17.8l-4.6-2.65v-5.3Z',
    color: '#74e4d2',
  },
  {
    id: 'fernhill',
    name: 'Fernhill Energy',
    tier: 'Gold',
    sector: 'Renewables',
    description: 'Distributed solar for homes and campuses. Bringing real energy datasets to the arena.',
    mark: 'M3 21C3 10 10 3 21 3c0 11-7 18-18 18Z M6 18.6 18.4 6.2l-.8-.8L5.2 17.8Z',
    color: '#9cbf7d',
  },
  {
    id: 'lattice',
    name: 'Lattice Devices',
    tier: 'Partner',
    sector: 'Hardware partner',
    description: 'Sensor kits, boards and a hardware lab for teams building physical products.',
    mark: 'M3 3h5v5H3Z M9.5 3h5v5h-5Z M16 3h5v5h-5Z M3 9.5h5v5H3Z M16 9.5h5v5h-5Z M3 16h5v5H3Z M9.5 16h5v5h-5Z M16 16h5v5h-5Z',
    color: '#d9c8a9',
  },
  {
    id: 'quarry',
    name: 'Quarry.dev',
    tier: 'Partner',
    sector: 'Developer tools',
    description: 'Code search and review tools. Free pro licences for every participant.',
    mark: 'M12 1.5 22.5 12 12 22.5 1.5 12Z M12 7.5 16.5 12 12 16.5 7.5 12Z',
    color: '#f3a849',
  },
  {
    id: 'halcyon',
    name: 'Halcyon Studio',
    tier: 'Partner',
    sector: 'Design partner',
    description: 'Product design studio running UX clinics during the event.',
    mark: 'M2 15a10 10 0 0 1 20 0Z M2 17.5h20v2.5H2Z',
    color: '#ff8a3d',
  },
]

export const SPONSOR_CHALLENGES = [
  { sponsor: 'northwind', title: 'Best on-device AI', text: 'Run your model fully on a phone or laptop, with no cloud calls at inference.', reward: 'Hardware kits + interview fast-track' },
  { sponsor: 'kestrel', title: 'Best use of cloud', text: 'Architect something that genuinely scales, and show us the dashboard.', reward: 'Cloud credits for every member' },
  { sponsor: 'aurum', title: 'Founder potential', text: 'The project most likely to become a company within a year.', reward: 'Mentorship with the Aurum partners' },
  { sponsor: 'tidewater', title: 'Climate resilience', text: 'Use open climate data to protect a real neighbourhood.', reward: 'Research residency invitation' },
]
