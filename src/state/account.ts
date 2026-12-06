import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Front-end demo accounts, persisted to this browser only. Swap for a real backend later.

export interface Profile {
  name: string
  email: string
  phone: string
  college: string
  year: string
  degree: string
  github: string
  track: string
  skills: string[]
  teamCode: string | null
  createdAt: string
}

export interface TeamMember {
  name: string
  email: string
  role: 'Captain' | 'Member'
}

export interface Team {
  code: string
  name: string
  track: string
  members: TeamMember[]
  lookingFor: string
  createdAt: string
}

export type SubmissionStatus = 'draft' | 'submitted'

export interface Submission {
  title: string
  tagline: string
  track: string
  challenges: string[]
  repo: string
  demo: string
  video: string
  description: string
  reused: string
  status: SubmissionStatus
  updatedAt: string
  submittedAt: string | null
  versions: number
}

interface Result {
  ok: boolean
  error?: string
}

interface AccountState {
  accounts: Record<string, { profile: Profile; password: string }>
  session: string | null
  teams: Record<string, Team>
  submissions: Record<string, Submission>

  register: (p: Omit<Profile, 'teamCode' | 'createdAt'>, password: string) => Result
  login: (email: string, password: string) => Result
  logout: () => void
  updateProfile: (patch: Partial<Profile>) => void
  createTeam: (name: string, track: string, lookingFor: string) => Result
  joinTeam: (code: string) => Result
  leaveTeam: () => void
  saveSubmission: (data: Omit<Submission, 'status' | 'updatedAt' | 'submittedAt' | 'versions'>, submit: boolean) => Result
  withdrawSubmission: () => void
}

const norm = (e: string) => e.trim().toLowerCase()
const makeCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let c = 'ARC-'
  for (let i = 0; i < 5; i++) c += chars[Math.floor(Math.random() * chars.length)]
  return c
}

export const useAccount = create<AccountState>()(
  persist(
    (set, get) => ({
      accounts: {},
      session: null,
      teams: {},
      submissions: {},

      register: (p, password) => {
        const email = norm(p.email)
        if (get().accounts[email]) return { ok: false, error: 'An explorer with this email already exists. Log in instead.' }
        const profile: Profile = { ...p, email, teamCode: null, createdAt: new Date().toISOString() }
        set((s) => ({ accounts: { ...s.accounts, [email]: { profile, password } }, session: email }))
        return { ok: true }
      },
      login: (emailRaw, password) => {
        const email = norm(emailRaw)
        const acc = get().accounts[email]
        if (!acc) return { ok: false, error: 'No explorer found with that email. Register first.' }
        if (acc.password !== password) return { ok: false, error: 'That password does not match.' }
        set({ session: email })
        return { ok: true }
      },
      logout: () => set({ session: null }),
      updateProfile: (patch) => {
        const email = get().session
        if (!email) return
        set((s) => ({
          accounts: { ...s.accounts, [email]: { ...s.accounts[email], profile: { ...s.accounts[email].profile, ...patch } } },
        }))
      },
      createTeam: (name, track, lookingFor) => {
        const email = get().session
        if (!email) return { ok: false, error: 'Log in to create a team.' }
        const me = get().accounts[email].profile
        if (me.teamCode) return { ok: false, error: 'You are already in a team.' }
        const code = makeCode()
        const team: Team = {
          code,
          name: name.trim(),
          track,
          lookingFor,
          members: [{ name: me.name, email, role: 'Captain' }],
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ teams: { ...s.teams, [code]: team } }))
        get().updateProfile({ teamCode: code })
        return { ok: true }
      },
      joinTeam: (codeRaw) => {
        const email = get().session
        if (!email) return { ok: false, error: 'Log in to join a team.' }
        const code = codeRaw.trim().toUpperCase()
        const team = get().teams[code]
        if (!team) return { ok: false, error: 'No team found with that code. Codes look like ARC-7KQ2M.' }
        if (team.members.length >= 4) return { ok: false, error: 'That team is already full (4 members).' }
        const me = get().accounts[email].profile
        if (me.teamCode) return { ok: false, error: 'Leave your current team first.' }
        set((s) => ({
          teams: { ...s.teams, [code]: { ...team, members: [...team.members, { name: me.name, email, role: 'Member' }] } },
        }))
        get().updateProfile({ teamCode: code })
        return { ok: true }
      },
      leaveTeam: () => {
        const email = get().session
        if (!email) return
        const code = get().accounts[email].profile.teamCode
        if (!code) return
        const team = get().teams[code]
        const members = team ? team.members.filter((m) => m.email !== email) : []
        set((s) => {
          const teams = { ...s.teams }
          if (!team || members.length === 0) delete teams[code]
          else {
            if (!members.some((m) => m.role === 'Captain')) members[0] = { ...members[0], role: 'Captain' }
            teams[code] = { ...team, members }
          }
          return { teams }
        })
        get().updateProfile({ teamCode: null })
      },
      saveSubmission: (data, submit) => {
        const email = get().session
        if (!email) return { ok: false, error: 'Log in to submit.' }
        const code = get().accounts[email].profile.teamCode
        if (!code) return { ok: false, error: 'Join or create a team before submitting.' }
        const prev = get().submissions[code]
        const now = new Date().toISOString()
        const next: Submission = {
          ...data,
          status: submit ? 'submitted' : prev?.status === 'submitted' ? 'submitted' : 'draft',
          updatedAt: now,
          submittedAt: submit ? now : (prev?.submittedAt ?? null),
          versions: (prev?.versions ?? 0) + 1,
        }
        set((s) => ({ submissions: { ...s.submissions, [code]: next } }))
        return { ok: true }
      },
      withdrawSubmission: () => {
        const email = get().session
        if (!email) return
        const code = get().accounts[email].profile.teamCode
        if (!code || !get().submissions[code]) return
        set((s) => ({ submissions: { ...s.submissions, [code]: { ...s.submissions[code], status: 'draft' } } }))
      },
    }),
    { name: 'ssn-hacks-archipelago' },
  ),
)

export function useMe() {
  return useAccount((s) => (s.session ? (s.accounts[s.session]?.profile ?? null) : null))
}
export function useMyTeam() {
  return useAccount((s) => {
    const code = s.session ? s.accounts[s.session]?.profile.teamCode : null
    return code ? (s.teams[code] ?? null) : null
  })
}
export function useMySubmission() {
  return useAccount((s) => {
    const code = s.session ? s.accounts[s.session]?.profile.teamCode : null
    return code ? (s.submissions[code] ?? null) : null
  })
}
