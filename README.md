# SSN HACKS 1.0 — Website

The official website for **SSN HACKS 1.0**, a 24-hour national hackathon hosted by
**SSN College of Engineering, Kalavakkam, Chennai** (20–21 Feb 2027, in person, ₹70K prize pool).

The site presents the event as a 3D world called **The Archipelago**: each floating island
holds one part of the event information. A lighter **Classic site** view shows the same
content as a normal page, for older devices or anyone who wants it quickly.

> New to the project? Read this file, then [HANDOFF.md](HANDOFF.md) (what's next and why),
> then [CONTRIBUTING.md](CONTRIBUTING.md) (how we work).

---

## What each island means

The islands are a metaphor. If you only remember one table, make it this one:

| # | Island | Plain meaning | What you'll find there |
|---|--------|---------------|------------------------|
| 01 | **Arrival** · The Gateway | Start here / About the event | Welcome, registration, log in, prize pool |
| 02 | **Discovery** · Knowledge Grounds | What to build | Tracks, problem statements, rules & eligibility, technologies |
| 03 | **Commerce** · The Exchange | Who supports us | Sponsors, partners, sponsor challenges |
| 04 | **Arena** · The Battleground | When & how it's judged | Schedule, stages, judging, live announcements |
| 05 | **Community** · The Settlement | People & help | Dashboard, your team, find teammates, FAQ, support |
| 06 | **Frontier** · The Unknown | Hand in your project | Submission form, guidelines, submission status |
| 07 | **Summit** · The Pinnacle | Results | Prizes, winners, hall of fame |

All of this is defined in [`src/config/world.ts`](src/config/world.ts); the event facts
(dates, prizes, tracks, schedule, FAQ…) are in [`src/data/event.ts`](src/data/event.ts).

## How visitors move around

- **Journey mode** (default): scrolling plays a guided camera flight past every island.
- **Explore mode**: free camera. Drag to look around, scroll/pinch to zoom, `W A S D` / arrow keys to move.
- **Shortcuts**: `1`–`7` jump to an island, `M` opens the map, `Esc` closes panels / returns to the journey.
- **Deep links**: `/#register`, `/#tracks`, `/#schedule`, `/#faq`, `/#submit`, `/#winners` … open the right panel directly
  (full list in `DEEP_LINKS`, [`src/ui/Experience.tsx`](src/ui/Experience.tsx)).
- **Classic site**: link on the intro screen; also used automatically when WebGL isn't available.

## Run it locally

Requirements: **Node 22+** and **pnpm** (version pinned in `package.json` → `packageManager`).

```bash
pnpm install
pnpm dev          # http://localhost:8443
```

| Script | What it does |
|--------|--------------|
| `pnpm dev` | Dev server with hot reload on port 8443 (`PORT=xxxx` to change) |
| `pnpm build` | Production build into `dist/` |
| `pnpm preview` | Serve the production build |
| `pnpm typecheck` | TypeScript, no emit |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm check` | typecheck + tests + build — run this before opening a PR |
| `pnpm format` | Format with oxfmt |

**Windows / OneDrive notes**

- If `pnpm dev` says *"Found another Vite dev process"*, an old server is still running — close it (or end the `node` process) and retry.
- `postcss.config.mjs` is intentionally empty: it stops Vite from picking up a PostCSS config from a parent folder.
- The 3D scene is heavy. On a low-memory machine, close other tabs, or use the Classic site.

## Project layout

```
src/
  App.tsx              chooses 3D experience vs Classic view
  config/              world.ts (islands), journey.ts (camera path), quality.ts (device tiers)
  data/                event.ts, sponsors.ts  ← all event copy lives here
  state/               zustand stores (world UI state, account)
  world/               navigation.ts (travel/explore logic), journeyPath.ts, runtime.ts (per-frame state)
  three/               everything rendered in 3D: islands, camera rig, environment, water, terrain
  ui/                  2D overlay: intro, HUD, journey text, panels, map, touch controls, classic view
.figma/                Figma Make tooling — keep it, vite.config.ts reads .figma/make/site.json
.github/workflows/     CI (typecheck, tests, build)
```

## Contributing

`main` is protected: work on a branch, open a pull request, CI must pass, and the repo
owner approves before merge. Details in [CONTRIBUTING.md](CONTRIBUTING.md).
