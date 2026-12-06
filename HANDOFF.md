# Handover — SSN HACKS 1.0 website

**Status (7 Dec 2026):** a first pass on every item below has been implemented (PRs #3–#7) and
passes CI. What's left is **manual verification on real phones and desktops** against each
item's *Done when* criteria, plus the open items listed under H1 and H6. Each section explains
the problem, where it lives in the code, the fix, and how to know it's done.

Read [README.md](README.md) first for setup and the island ↔ section table.

---

## The one-paragraph brief

This is the website for a **hackathon at SSN College of Engineering**. A student landing on it
must find out, within ~10 seconds: *what is it, when, where, what can I win, and how do I
register.* The floating-island world is the hook that makes the site memorable — **keep it** —
but it must never stand between a visitor and those answers. Every change below serves that.

---

## Priority backlog

| ID | Problem | Priority | Status |
|----|---------|----------|--------|
| [H1](#h1--newcomers-dont-understand-the-islands) | Newcomers don't understand the islands; copy isn't about SSN / the event | **P0** | Done in #6 — verify venue address, add organiser details |
| [H2](#h2--navigation-is-tedious) | Navigation is tedious, especially on phones | **P0** | Done in #5 — needs device testing |
| [H3](#h3--camera-is-shaky-when-approaching-an-island) | Camera shakes when approaching an island | **P1** | Done in #4 — needs recording at 60/120 Hz |
| [H4](#h4--mobile-hide-island-sub-section-labels) | Mobile: island sub-section labels clutter the screen | **P1** | Done in #3 |
| [H5](#h5--mobile-shorten-island-intro-text) | Mobile: island intro text too long | **P1** | Done in #3 |
| [H6](#h6--housekeeping) | Housekeeping (bundle size, placeholders, warnings) | P2 | Partly done in #7 — see open items |

Also done in #3: the loading/intro sequence is shorter on every screen size (intro shows
immediately; *Begin* appears as soon as the world is built; the rise after *Begin* is ~4 s, was ~7 s).

Do one item per pull request; put the ID in the PR title (e.g. `H3: smooth camera near islands`).

---

### H1 — Newcomers don't understand the islands

**What happens.** The site leads with world-building ("Above the clouds, a civilization waits",
"Seven dimensions of innovation", "The Battleground"). A first-time visitor doesn't know that
*Arena* means *schedule & judging* or that *Frontier* means *submit your project*. SSN, the dates
and the prize only appear at Scene 03.

**Where.**
- Island names, epithets, section lists, summaries: `src/config/world.ts` (`ISLANDS`).
- Journey text for each scene: `src/ui/JourneyOverlay.tsx` (`Awakening`, `Vista`, `ArrivalTitle`, `Opens`, `IslandCard`, `SummitFinale`).
- Intro screen: `src/ui/Intro.tsx`.

**Suggested fix.**
1. **Lead with the event, then the world.** Scene 01 should say what this is in plain words, e.g.
   *"SSN HACKS 1.0 — a 24-hour hackathon at SSN College of Engineering, Chennai · 20–21 Feb 2027"*,
   with the poetic line underneath, not instead.
2. **Always pair the metaphor with the plain meaning.** Add a `plain` field to `IslandConfig`
   (e.g. Arena → *"Schedule & judging"*) and show it next to the island name everywhere: the
   marker above each island, the nav rail, the map, the island card and the panel header.
3. **A one-time legend.** On Scene 02 ("Seven islands"), list each island with its plain meaning
   (the README table is the source), not just codes and short names.
4. **SSN context.** Add an "About SSN" block on Arrival (college, location, how to reach campus,
   organising club/department, contact) using `EVENT` in `src/data/event.ts`.
5. Keep all copy in `src/config` / `src/data` — never hard-code it in components (see CONTRIBUTING).

**Done when.** Someone who has never seen the site can answer "when is it, where, how do I
register, where's the schedule" within one minute without help. Test with at least three
first-year students and note what they got stuck on in the PR.

---

### H2 — Navigation is tedious

**What happens.**
- The guided journey is a scroll track `JOURNEY_LENGTH_VH = 1100` (`src/config/journey.ts`) —
  about eleven screens of scrolling to see everything.
- The island nav rail is desktop-only (`NavRail` in `src/ui/HUD.tsx` is `hidden … lg:block`).
- The Journey/Explore switch is hidden below `sm` (`TopBar`, `hidden … sm:flex`).
- Keyboard shortcuts (`1`–`7`, `M`, `Esc`) exist but nothing tells people about them.
- **Net effect on phones:** no direct way to jump to an island; you scroll the whole journey or open the map.

**Suggested fix.**
1. **Persistent section bar on every screen size.** A compact bar of the seven islands showing the
   *plain* names (H1) — bottom tab bar on phones, the existing rail on desktop. Tapping calls
   `selectIsland(id)` (`src/world/navigation.ts`) — no new navigation logic needed.
2. **"Next / previous island" buttons** on each island card, using `ISLAND_ORDER` + `travelTo`.
3. **Shorter journey.** Try `JOURNEY_LENGTH_VH` ≈ 650–750. `KEYFRAMES` and `CHAPTERS` use 0–1
   progress, so they scale automatically. The config tests will catch broken ordering.
4. **Make shortcuts visible** — a small "Keys: 1–7 islands · M map · Esc back" hint in `Hints`.
5. **Register is always one tap away** — it already is in the top bar; keep it that way on mobile.
6. **Accessibility:** every control reachable by keyboard with a visible focus ring;
   `aria-label` on icon-only buttons; respect `reducedMotion` (already in the store) for all new motion.

**Done when.** From any point, any island is ≤ 2 taps/clicks away on phone and desktop, and
the whole site can be used with keyboard only.

---

### H3 — Camera is shaky when approaching an island

**What happens.** As the camera slows down into an island (journey mode "hold" keyframes, and the
end of explore-mode flights) it wobbles slightly instead of settling.

**Where.** `src/three/camera/CameraRig.tsx`, `useFrame`. Likely causes, in order — **verify each
before changing it**:
1. **Banking roll near stops (journey).** Roll is computed from the change in heading between
   three samples `eps = 0.006` apart. Near a hold keyframe the camera barely moves, so the heading
   of those tiny vectors is noisy, and the `moving` threshold flips on and off — the roll target
   jumps between a value and 0. *Fix:* scale roll by speed (fade to 0 smoothly as speed → 0)
   instead of the on/off `moving` test, and/or damp the roll more strongly.
2. **Hard clamps (explore).** `ex.goal` is clamped to `zone.maxOffset` and `c.pos.y` is hard-clamped
   at `-42`. A hard stop on an otherwise damped value shows as a jolt at the boundary.
   *Fix:* soft limits — let the value pass and spring it back with `damp`, or ease speed down
   as you approach the edge.
3. **Flight → explore hand-off.** When a flight ends, `initExploreFromCamera()` takes over while
   pointer parallax (`parallax.current`) still has its old value — a small snap is possible.
   *Fix:* reset or fade parallax at hand-off.
4. **Two smoothers in series.** Lenis smooths the scroll (`lerp: 0.075`, `src/ui/Experience.tsx`)
   and the camera lerps again (`k = 1 - exp(-5·dt)`). Fine on its own, but tune them together.

**Rules.** Keep everything frame-rate independent (use `damp`, never a fixed per-frame lerp; there's
a unit test for this). Test at 60 Hz and 120 Hz, and with Settings → Reduced motion on.

**Done when.** Recording the approach to each of the 7 islands at 60 fps shows no visible
wobble; the camera eases in and stops cleanly. Attach the recording to the PR.

---

### H4 — Mobile: hide island sub-section labels

**What happens.** On a phone, the floating hotspot labels on an island ("Research towers · Tracks",
"Observatory · Problem statements", …) overlap each other and the island card.

**Where.** `Hotspots` in `src/three/islands/IslandShell.tsx` — the `<span>` holding `{h.label}`.

**Suggested fix.** Below the `sm` breakpoint render **only the pulsing dot**, no text
(`hidden sm:inline` on the label span is enough). The same sections are already listed as
buttons on the island card, so nothing is lost. Optionally also hide the hover-only `cfg.sections`
line in `Marker` on touch devices.

**Done when.** At 390 × 844 (DevTools) no island shows hotspot text, the dots are still tappable
(≥ 44 × 44 px hit area), and desktop is unchanged.

---

### H5 — Mobile: shorten island intro text

**What happens.** On phones the island card (`IslandCard`, `src/ui/JourneyOverlay.tsx`) shows the
full name at 52 px, epithet, a 2–3 line summary, three stats, every tab as a chip and a button —
it covers most of the island it's describing. Scenes 01/02 have the same issue.

**Suggested fix.**
1. Add `summaryShort` (≤ 90 characters, plain language) to each island in `src/config/world.ts`;
   show `summaryShort` below `sm`, `summary` above. Add a test that enforces the 90-char limit.
2. Below `sm`: show **one** stat (or none), hide the tab chips (the panel has tabs), and reduce the
   heading to ~36–40 px.
3. Scenes 01/02: hide the secondary paragraph on phones, keep the headline + "Scroll" hint.

**Done when.** At 390 × 844 the island card takes up at most the bottom ~40 % of the screen and
the island itself is clearly visible above it.

---

### H6 — Housekeeping

- **Bundle size** — *done (#7):* post-processing and the Classic site are lazy-loaded; main chunk
  1.87 MB → 1.65 MB (577 → 479 kB gzip), and phones on the `lite` tier never download post-processing.
  *Open:* the island panels are still in the main chunk because `TABS` (`src/ui/Panel.tsx`) is imported
  by the journey overlay; splitting them needs `TABS` metadata separated from the render functions.
- **Placeholder content** — *open:* confirm with the organising team that everything in `src/data/event.ts`
  and `src/data/sponsors.ts` is final — contact email, venue address (`venueAddress`, marked TODO),
  sponsors, problem statements, schedule, prizes.
- **Forms** — *open:* registration / login / team / submission (`src/state/account.ts`) are front-end only.
  Decide on the real backend (or a Google Form link) before launch.
- **Console warning** — *not ours:* `THREE.Clock: This module has been deprecated` comes from inside
  `@react-three/fiber`, not this project's code. It goes away when R3F switches to `THREE.Timer`;
  upgrade R3F when a release does that, and re-test the camera.
- **Vite config warnings** (`__dirname`, JSON import attributes) are harmless now; fix when
  Figma Make's template does, since `vite.config.ts` is generated by it.

---

## Things that are fine — don't "fix" them

- `.figma/` and `postcss.config.mjs` look odd but are required (see README).
- `runtime` (`src/world/runtime.ts`) is mutable on purpose: per-frame values must not cause React renders.
- Quality tiers (`src/config/quality.ts`) auto-select `lite` on phones; test changes on `lite` too.

## Contacts & access

- Repository owner / approver for `main`: **@amdravidranjan**
- Event content questions: the SSN HACKS organising team (add names/emails here).
