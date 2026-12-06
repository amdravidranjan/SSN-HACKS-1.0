// All event content lives here so it can be updated without touching the world.

export const EVENT = {
  name: 'SSN HACKS 1.0',
  world: 'The Archipelago',
  tagline: 'A new world. A thousand possibilities. One place to build the future.',
  host: 'SSN College of Engineering',
  location: 'Kalavakkam, Chennai',
  // TODO(organisers): confirm the exact address and add the hall/building once allotted.
  venueAddress: 'SSN College of Engineering, Rajiv Gandhi Salai (OMR), Kalavakkam, Chennai 603110',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=SSN+College+of+Engineering+Kalavakkam',
  format: '24-hour national hackathon',
  mode: 'In person',
  dates: '20 — 21 Feb 2027',
  startISO: '2027-02-20T10:00:00+05:30',
  endISO: '2027-02-21T10:00:00+05:30',
  registrationCloseISO: '2027-02-08T23:59:00+05:30',
  resultsISO: '2027-02-21T15:00:00+05:30',
  prizePool: 70000,
  teamSize: '2 – 4',
  contactEmail: 'hello@ssnhacks.in',
  social: '@ssnhacks',
}

export const PRIZES = [
  { rank: '01', place: 'Champions', amount: 30000, note: 'Overall winner of SSN Hacks 1.0 · Summit trophy · fast-track interviews with partners' },
  { rank: '02', place: 'Runners-up', amount: 20000, note: 'Second place overall · medals · partner goodies' },
  { rank: '03', place: 'Second runners-up', amount: 10000, note: 'Third place overall · medals · partner goodies' },
  { rank: '04', place: 'Best track award', amount: 5000, note: 'Best project in a single track, chosen by track mentors' },
  { rank: '05', place: 'Best first-time team', amount: 5000, note: 'For the strongest team where every member is new to hackathons' },
]

export interface Track {
  id: string
  code: string
  name: string
  line: string
  description: string
  problems: { code: string; title: string; brief: string }[]
}

export const TRACKS: Track[] = [
  {
    id: 'ai',
    code: 'AI',
    name: 'Intelligent Systems',
    line: 'Machines that reason, see and assist.',
    description: 'Applied AI that is useful, trustworthy and grounded in real constraints: language, vision, agents and decision support.',
    problems: [
      { code: 'AI-01', title: 'Lecture to Lab', brief: 'Turn recorded lectures into interactive study material for learners studying in regional languages.' },
      { code: 'AI-02', title: 'Vision for the Last Mile', brief: 'Low-cost visual quality inspection that small manufacturers can run on a single camera.' },
      { code: 'AI-03', title: 'Agents that Ask', brief: 'A conversational guide that helps citizens navigate government services and paperwork.' },
    ],
  },
  {
    id: 'sustainability',
    code: 'SF',
    name: 'Sustainable Futures',
    line: 'Build for the planet we actually live on.',
    description: 'Climate resilience, energy, water and circular systems, designed for cities like Chennai.',
    problems: [
      { code: 'SF-01', title: 'Heat Map Chennai', brief: 'Hyperlocal urban heat-risk prediction with alerts for vulnerable neighbourhoods.' },
      { code: 'SF-02', title: 'Watershed', brief: 'Community water-usage monitoring and leak detection for apartment complexes.' },
      { code: 'SF-03', title: 'Circular Campus', brief: 'Waste segregation and end-to-end traceability for large institutions.' },
    ],
  },
  {
    id: 'health',
    code: 'HW',
    name: 'HealthTech & Wellbeing',
    line: 'Care that reaches everyone.',
    description: 'Tools for clinicians, patients and caregivers, with a focus on access, adherence and mental wellbeing.',
    problems: [
      { code: 'HW-01', title: 'First Responder', brief: 'Triage support for rural primary health centres with limited connectivity.' },
      { code: 'HW-02', title: 'Quiet Signals', brief: 'Privacy-preserving early indicators of student burnout, built only on voluntary signals.' },
      { code: 'HW-03', title: 'Rx Clarity', brief: 'Medication adherence for elderly patients managing several prescriptions.' },
    ],
  },
  {
    id: 'mobility',
    code: 'SM',
    name: 'Smart Mobility & Cities',
    line: 'Move people, not just traffic.',
    description: 'Public transport, accessibility and urban infrastructure that work better for the people using them.',
    problems: [
      { code: 'SM-01', title: 'Bus Bunching', brief: 'Predict and prevent bunching on high-frequency city bus routes.' },
      { code: 'SM-02', title: 'Accessible Routes', brief: 'Step-free wayfinding for wheelchair users across metro and suburban stations.' },
      { code: 'SM-03', title: 'Parking Pulse', brief: 'Real-time parking availability derived from existing CCTV feeds.' },
    ],
  },
  {
    id: 'fintech',
    code: 'FT',
    name: 'FinTech & Digital Trust',
    line: 'Money that is safer and fairer.',
    description: 'Payments, credit and security for the next hundred million users of digital finance.',
    problems: [
      { code: 'FT-01', title: 'Scam Shield', brief: 'Detect UPI fraud patterns and warn people before they pay.' },
      { code: 'FT-02', title: 'Credit for the Unbanked', brief: 'Alternative credit scoring for gig and informal workers.' },
      { code: 'FT-03', title: 'Ledger for Collectives', brief: 'Transparent, simple bookkeeping for self-help groups and co-operatives.' },
    ],
  },
  {
    id: 'open',
    code: 'OI',
    name: 'Open Innovation',
    line: 'Your problem. Your rules.',
    description: 'Bring a problem that matters to you. Judged on the same criteria, with no restrictions on domain.',
    problems: [
      { code: 'OI-01', title: 'Free Flight', brief: 'Any problem, any stack. Convince the judges it matters and that you solved it.' },
      { code: 'OI-02', title: 'Tools for Makers', brief: 'Developer tooling, infrastructure or workflows that make building faster.' },
      { code: 'OI-03', title: 'Living Heritage', brief: "Digitally preserving and sharing Tamil Nadu's art, language and heritage." },
    ],
  },
]

export const TECHNOLOGIES = [
  'Generative AI',
  'LLM agents',
  'Computer vision',
  'Edge & IoT',
  'Cloud native',
  'AR / VR',
  'Robotics',
  'Data visualisation',
  'Cybersecurity',
  'Blockchain',
  'Accessibility',
  'Open data',
]

export const THEMES = [
  { title: 'Built for Bharat', text: 'Solutions that work for multilingual, mobile-first and low-bandwidth users.' },
  { title: 'Responsible by design', text: 'Privacy, safety and fairness considered from the first commit.' },
  { title: 'Ship something real', text: 'A working demo beats a perfect slide deck. Every time.' },
]

export const RULES = [
  'Teams of 2 to 4 members. Cross-college and cross-discipline teams are welcome.',
  'Open to currently enrolled undergraduate and postgraduate students in India. Carry a valid college ID.',
  'All project code must be written during the 24-hour hacking window. Public libraries, APIs, boilerplates and pre-trained models are allowed, but must be declared.',
  'Each team submits one project to one track. Sponsor challenges can be attempted on top of your track.',
  'Repositories must be public, or shared with the judges, by the code freeze at 10:00 on 21 February.',
  'Plagiarism, pre-built projects or misrepresentation of work lead to disqualification.',
  'Follow the code of conduct: be kind, inclusive and safe. Organiser decisions are final.',
  'Participation is free. Meals, snacks and rest areas are provided on campus during the event.',
]

export const ELIGIBILITY = [
  { k: 'Who', v: 'UG & PG students from any institution in India' },
  { k: 'Team', v: '2 – 4 members, cross-college allowed' },
  { k: 'Fee', v: 'Free of charge' },
  { k: 'Mode', v: 'In person at SSN, Chennai' },
]

export const SCHEDULE = [
  {
    day: 'Day 01',
    date: 'Saturday · 20 Feb 2027',
    items: [
      { time: '07:30', title: 'Check-in & breakfast', place: 'Main block atrium' },
      { time: '09:00', title: 'Opening ceremony', place: 'Main auditorium' },
      { time: '10:00', title: 'Hacking begins', place: 'Hack halls A — D', highlight: true },
      { time: '13:00', title: 'Lunch', place: 'Food court' },
      { time: '16:00', title: 'Mentor round 01', place: 'At your table' },
      { time: '18:30', title: 'Sponsor tech talks', place: 'Seminar hall' },
      { time: '20:30', title: 'Dinner', place: 'Food court' },
      { time: '23:00', title: 'Checkpoint review', place: 'At your table' },
    ],
  },
  {
    day: 'Day 02',
    date: 'Sunday · 21 Feb 2027',
    items: [
      { time: '01:30', title: 'Midnight snacks & mini games', place: 'Open lawn' },
      { time: '05:00', title: 'Mentor round 02', place: 'At your table' },
      { time: '08:00', title: 'Breakfast', place: 'Food court' },
      { time: '10:00', title: 'Code freeze — submissions close', place: 'The Frontier', highlight: true },
      { time: '10:30', title: 'Judging round 01 · table demos', place: 'Hack halls A — D' },
      { time: '13:30', title: 'Finalist pitches', place: 'Main auditorium' },
      { time: '15:00', title: 'Closing ceremony & results', place: 'Main auditorium', highlight: true },
    ],
  },
]

export const STAGES = [
  { n: '01', title: 'Registration', date: 'Now — 08 Feb', text: 'Register individually or as a team. You can form or change teams until the deadline.' },
  { n: '02', title: 'Idea submission', date: 'By 10 Feb', text: 'Submit a one-page idea against a track and problem statement.' },
  { n: '03', title: 'Shortlist', date: '14 Feb', text: 'Up to 60 teams are invited to the finale. Everyone gets feedback.' },
  { n: '04', title: 'The hackathon', date: '20 — 21 Feb', text: 'Twenty-four hours of building on campus, with mentors on hand.' },
  { n: '05', title: 'Judging', date: '21 Feb', text: 'Table demos, then the top ten pitch on the main stage.' },
  { n: '06', title: 'Results', date: '21 Feb · 15:00', text: 'Winners announced at the closing ceremony and etched on the Summit.' },
]

export const JUDGING = [
  { name: 'Innovation', weight: 25, text: 'How original is the idea and the approach?' },
  { name: 'Technical execution', weight: 25, text: 'Does it work? How well is it built?' },
  { name: 'Impact & relevance', weight: 20, text: 'Does it solve the stated problem for real people?' },
  { name: 'Design & experience', weight: 15, text: 'Is it usable, accessible and considered?' },
  { name: 'Presentation', weight: 15, text: 'Can you explain what you built and why it matters?' },
]

export const JUDGING_PROCESS = [
  { n: '01', title: 'Table demos', text: 'Two judges visit every team for a 5-minute demo and 3 minutes of questions.' },
  { n: '02', title: 'Calibration', text: 'Scores are normalised across judging panels so every hall is treated fairly.' },
  { n: '03', title: 'Finalist pitches', text: 'The top ten present on stage: 4 minutes of pitch, 3 of Q&A.' },
  { n: '04', title: 'Deliberation', text: 'The jury confirms winners and track awards. Decisions are final.' },
]

export const ANNOUNCEMENTS = [
  { date: '05 Dec 2026', tag: 'Live', title: 'The Archipelago is open', text: 'Registrations for SSN Hacks 1.0 are now live. Teams of 2 to 4, free to join.' },
  { date: '05 Dec 2026', tag: 'Tracks', title: 'Six tracks, eighteen problem statements', text: 'Everything is published on Discovery Island. Open Innovation has no domain restrictions.' },
  { date: '20 Dec 2026', tag: 'Upcoming', title: 'Sponsor challenges revealed', text: 'Partner challenges and their special prizes will be announced at the Exchange.' },
  { date: '10 Jan 2027', tag: 'Upcoming', title: 'Mentor roster', text: 'Meet the engineers, founders and researchers mentoring the finale.' },
]

export const FAQS = [
  { q: 'Who can participate?', a: 'Any currently enrolled undergraduate or postgraduate student in India. You can team up with students from other colleges.' },
  { q: 'Does it cost anything?', a: 'No. Registration is free, and meals and snacks are provided during the event.' },
  { q: "I don't have a team. Can I still join?", a: 'Yes. Register on your own, then use Find teammates here in the Settlement to meet people with complementary skills.' },
  { q: 'Do I need to be an expert?', a: 'Not at all. First-time hackers are welcome, and there is a dedicated award for the best first-time team.' },
  { q: 'What should I bring?', a: 'Your laptop, charger, college ID, any hardware you plan to use, and something warm for the night.' },
  { q: 'Can we start building before the event?', a: 'You can research and plan, but all project code must be written during the 24-hour window.' },
  { q: 'Is travel or accommodation covered?', a: 'Travel is not covered. Rest areas are available on campus throughout the event.' },
  { q: 'How are winners chosen?', a: 'Through table demos and finalist pitches, scored on innovation, execution, impact, design and presentation.' },
]

export const TEAMMATE_BOARD = [
  { name: 'Aarav K.', college: 'SSN · 3rd year', skills: ['Python', 'PyTorch', 'FastAPI'], seeking: 'Frontend & design', track: 'Intelligent Systems' },
  { name: 'Diya R.', college: 'Anna University · 2nd year', skills: ['Figma', 'React', 'Motion'], seeking: 'Backend & ML', track: 'HealthTech & Wellbeing' },
  { name: 'Karthik S.', college: 'PSG Tech · 4th year', skills: ['Embedded C', 'IoT', 'ESP32'], seeking: 'App developer', track: 'Sustainable Futures' },
  { name: 'Meera P.', college: 'SSN · 2nd year', skills: ['SQL', 'Pandas', 'Tableau'], seeking: 'Full-stack', track: 'Smart Mobility & Cities' },
  { name: 'Rahul V.', college: 'VIT Chennai · 3rd year', skills: ['Flutter', 'Firebase', 'Kotlin'], seeking: 'Data & ML', track: 'FinTech & Digital Trust' },
  { name: 'Nila J.', college: 'IIITDM · 1st year PG', skills: ['Solidity', 'Go', 'Security'], seeking: 'Anyone curious', track: 'Open Innovation' },
]

export const SUBMISSION_GUIDELINES = [
  { title: 'One project per team', text: 'Submit to exactly one track. You may also tag any sponsor challenges you attempted.' },
  { title: 'Public repository', text: 'A GitHub (or GitLab) repository with a README explaining setup, stack and what was built during the event.' },
  { title: 'A working demo', text: 'A deployed link or a 2-minute demo video. Judges will try it before your table demo.' },
  { title: 'Declare what you reused', text: 'List libraries, APIs, boilerplates and pre-trained models. Undeclared prior work is disqualifying.' },
  { title: 'Edit until code freeze', text: 'You can update your submission as often as you like until 10:00 on 21 February. The last version counts.' },
]
