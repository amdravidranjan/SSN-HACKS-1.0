# Contributing guidelines

How we work on the SSN HACKS 1.0 website. Short version: **branch → PR → green CI →
owner approval → merge.** Nobody pushes to `main` directly.

## 1. Workflow

1. Pull the latest `main`, then branch from it:
   - `feat/<short-name>` new behaviour (e.g. `feat/mobile-tab-bar`)
   - `fix/<short-name>` bug fixes (e.g. `fix/camera-roll-jitter`)
   - `content/<short-name>` copy / event data only
   - `docs/…`, `chore/…`, `ci/…`, `test/…` for the rest
2. Run `pnpm check` (typecheck + tests + build) before pushing.
3. Open a pull request into `main`. Fill in the template. Reference the HANDOFF item if any (`H1`–`H6`).
4. CI (**Typecheck, test & build**) must pass.
5. The repository owner reviews and approves. Only then can it be merged. Prefer **Squash and merge**.
6. Delete the branch after merging.

## 2. Commit messages

`type: short summary in the imperative` — e.g. `fix: fade camera roll to zero near island holds`.
Types: `feat`, `fix`, `content`, `docs`, `test`, `ci`, `build`, `chore`, `refactor`, `perf`.
Keep the summary ≤ 72 characters; explain the *why* in the body when it isn't obvious.

## 3. Content guidelines (copy)

The site is for students deciding whether to join a hackathon at SSN. Write for them.

- **Event first, world second.** Every screen should make clear this is *SSN HACKS 1.0 at SSN College of Engineering*. The island story decorates the facts; it never replaces them.
- **Metaphor + plain meaning, always together.** "Arena — Schedule & judging", never just "The Battleground".
- **Plain, short, specific.** Dates, times (IST), amounts in ₹, team size. No "dimensions of innovation"-style filler in places where a fact fits.
- **Length limits.** Island `summaryShort` ≤ 90 chars (mobile), `summary` ≤ 220 chars, headings ≤ 6 words.
- **Single source of truth.** All copy and event facts live in `src/data/event.ts`, `src/data/sponsors.ts` and `src/config/world.ts`. Do not hard-code event text inside components — the Classic site reuses the same data.
- **Check facts with the organising team** before changing dates, prizes, rules or sponsors.

## 4. Code guidelines

**General**
- TypeScript strict; no `any` unless unavoidable and commented.
- Tailwind utility classes in JSX; global styles only in `src/index.css` (inside `@layer base`).
- Use the `@/` import alias for anything under `src/`.
- Small, focused components; one concern per PR.

**3D / performance**
- Per-frame values (camera, scroll progress, input) live in `runtime` (`src/world/runtime.ts`), **not** React state. Never call `set()` on the store every frame.
- All smoothing must be frame-rate independent: use `damp()` from `src/lib/math.ts`, not `lerp(a, b, 0.1)` per frame.
- No allocations in `useFrame` — reuse module-level `Vector3`s.
- New geometry/effects must respect the quality tiers in `src/config/quality.ts` and look acceptable on `lite`.
- Keep the main bundle from growing: lazy-load anything not needed for the first screen.

**Mobile**
- Design mobile-first; verify at **390 × 844** and **360 × 800** in DevTools.
- Touch targets ≥ 44 × 44 px. No hover-only information.
- On phones, show less: no floating hotspot text over islands; short summaries; at most one stat.

**Accessibility**
- Everything reachable and usable with a keyboard; visible focus styles.
- Icon-only buttons need `aria-label`.
- Respect `reducedMotion` (store) for any new animation or camera move.
- Text over the 3D scene needs enough contrast — use the existing `text-shadow-world` / glass styles.

## 5. Tests

- `pnpm test` runs Vitest. Tests sit next to the code as `*.test.ts`.
- Changing `src/config/journey.ts` or `src/config/world.ts`? The config tests check keyframe order, chapter coverage, island jump targets and camera-path continuity — keep them green, extend them for new rules (e.g. the 90-char mobile summary limit).
- New pure logic (maths, navigation decisions, data transforms) should come with a unit test.
- Visual / camera changes: attach a screenshot or short recording to the PR.

## 6. Review checklist (for the approver)

- [ ] CI green
- [ ] Matches the content guidelines; facts verified
- [ ] Checked on desktop and at phone width
- [ ] No per-frame React state, no frame-rate-dependent smoothing
- [ ] Classic site still works if `src/data` / `src/config` changed
