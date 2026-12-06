# SajuTeller test evidence — run of 2026-11-04

Everything here was produced by commands run on 2026-11-04 against `main` at `65b20c2` (local Mac, Node 23.9.0), plus the live site https://sajuteller.vercel.app. Raw outputs are in this folder; nothing is hand-edited except `DEFECTS.md`.

## 1. Unit and integration tests (vitest) — `vitest.txt`

| Level | Files | Tests | Passed | Failed |
|---|---|---|---|---|
| Unit (pure modules in `src/`) | 16 | 38 | 38 | 0 |
| Integration (API handlers in `api/` with OpenAI / Supabase mocked) | 4 | 19 | 19 | 0 |
| **Total** | **20** | **57** | **57** | **0** |

Coverage (v8), three ways — report the honest one, not the flattering one:

| Scope | Statements | Branches | Functions | Output |
|---|---|---|---|---|
| Only files the tests import | 96.4% | 87.1% | 85.6% | `coverage/` |
| All non-UI logic (`src/**/*.ts`, `api/`, `server/`; no i18n phrase tables) | **44.9%** | **84.1%** | 71.1% | `vitest-coverage-logic.txt` |
| Whole codebase incl. 74 `.tsx` UI files | 12.8% | 75.4% | 46.1% | `vitest-coverage-all.txt` |

Largest untested logic: `src/hooks/useRealtimeAgent.ts` (1,156 lines, 0%), `fortune.ts` (405, 0%), `src/product/saju.ts` couple calculation (176, 0%), `group-turns.ts` 65%, `instructions.ts` branches 20%, `api/business-chat.ts` 0% in vitest (covered by `business-chat-check` instead).

## 2. Traceability, build, static checks

| Check | Result | Output |
|---|---|---|
| `npm run trace -- --check` | PASS — 38 acceptance criteria and 5 quality goals each have at least one check | `trace.txt`, `docs/traceability.md` |
| `npm run build` (tsc + vite) | PASS; warning: 2 chunks > 500 kB (messages 1.34 MB, index 907 kB) | `build.txt` |
| `npm run check:secrets` (QA-06) | PASS — bundle clean | `secrets.txt` |
| ESLint (inspection) | 192 errors, 2 warnings in 12 files (94 unused vars, 93 `any`, 3 useless escapes, 1 unsafe optional chaining, 2 hook-deps) — mostly unrouted legacy pages and 3 edge functions | `lint.txt` |

## 3. End-to-end / system checks (Playwright, local Vite, backends mocked) — `e2e/`

Run with the same dummy Supabase env as CI (`*.ci-env.log`). The first run without env (`*.log`) failed for setup reasons only.

| Script | In CI? | Result | Notes |
|---|---|---|---|
| `responsive-layout-check` | yes | **PASS, 113 checks** | 320/390/768/1440 px, 5 languages, 430px column on every route |
| `business-chat-check` | no | **PASS, 22 assertions** | real handler, mocked Stream/Supabase |
| `onboarding-check` | no | **PASS** | 3 steps, consent gate, retry, back keeps state |
| `auth-check` | no | FAIL — stale | waits for the crystal-ball loader emoji removed in the redesign (#19, 23 Oct) |
| `global-experience-check` | no | FAIL — stale | catalog heading text changed in the redesign |
| `google-maps-check` | no | FAIL — stale | expects `.chooser` buttons; 0 matches in `src` |
| `notifications-check` | no | FAIL — stale | old notifications page structure |
| `visual-check` | no | FAIL — stale | expects `article h3` on Home; Home was rebuilt |
| `progressive-rendering-check` | no | FAIL — stale | waits for an `<h1>Experiences</h1>`; the page's h1 is now "Readings in Seoul" ("Experiences" became the kicker) |

Finding: only 1 of 9 system suites runs in CI. The 6 stale ones were last changed 10 Oct and broke silently when #19 redesigned every page. That is a regression-testing gap, not a product defect (spot-checked: `/sign-in` renders "Continue with email" under the same mocks — `probe` in scratchpad).

## 4. Non-functional — Lighthouse 12.6.1, mobile, live site — `lighthouse/`

| Page | Perf | A11y | Best pr. | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/` Home | **33** | 96 | 100 | 92 | **12.2 s** | **4,160 ms** | 0 |
| `/experiences` | 57 | 94 | 100 | 92 | 9.4 s | 100 ms | **0.293** |
| `/live-translation` | 78 | 100 | 100 | 91 | 5.7 s | 90 ms | 0 |
| `/face-reading` | 81 | 96 | 100 | 91 | 3.3 s | 20 ms | 0.186 |

Lighthouse simulates a slow 4G phone; one run per page, so treat ±10 points as noise.

## 5. Production database (read-only)

`sajuteller_claim_realtime_key`, `sajuteller_realtime_key_log`, `sajuteller_live_session_metrics` and `sajuteller_booking_requests` exist — the PR #25 migration is applied, so the 20-keys/hour limit (AC-06b) does not fail open in production.
Not collected: real interpretation latency (QA-01) from `sajuteller_live_session_metrics` — the read was blocked by the permission check and needs the user's OK.

## 6. Not yet measured

- QA-02 meaning preserved: `npm run eval:interpretation` needs `OPENAI_API_KEY` locally. Never run.
- QA-01 interpretation delay on real sessions: needs the metrics read above, or a scripted session.
- User acceptance: only the 16 Oct interview (1 person, no purchase).

## 7. Defects

18 defects from PR history, the 16 Oct interview and this run — see `DEFECTS.md`.

## 8. After PR #31 (branch `test/design-techniques`, same day)

New tests by technique (boundary values, equivalence partitions, decision tables, state transitions), six stale e2e suites updated, all nine e2e suites in CI. Outputs: `vitest-after.txt`, `vitest-coverage-logic-after.txt`, `e2e-after.txt`.

| Measure | Before | After |
|---|---|---|
| Unit + integration tests | 57 (20 files) | **189 (23 files), all pass** |
| Non-UI logic coverage — statements / branches | 44.9% / 84.1% | **49.0% / 87.0%** |
| `src/product/saju.ts` statements | 0% | 94.2% |
| Acceptance criteria traced | 38 | **46** (+AC-05c, AC-05d, AC-14a–f) |
| End-to-end suites passing | 3 / 9 | **9 / 9** |
| End-to-end suites in CI | 1 | 9 |

Defects found by the new tests and fixed in the PR: DEF-019 (boundary values), DEF-020, DEF-021, DEF-022 (e2e) — see `DEFECTS.md`.
Database tests, run 2026-11-04 against the production project inside a transaction that always rolls back (user approved):

| Test | Technique | Result | Output |
|---|---|---|---|
| `supabase/tests/request_states.sql` (AC-05d) | State transitions + boundaries (date today/yesterday, guests = limit / limit + 1) | **PASS, 11 checks** (demo reply ended `confirmed`) | `db-request-states.txt` |
| `supabase/tests/key_limit.sql` (AC-06b) | Boundary values (keys 1–20 allowed, 21st refused; limit clamped to 1..100) | **PASS** | `db-key-limit.txt` |

The CLI prints these as `ERROR: P0001: PASS …` — the RAISE is how the test forces the rollback.
Test fix (not a product defect): `auth-check` reloaded before Supabase stored the session and failed ~half the time; now waits for the stored session (5/5 passes).

## 9. Deploy and production check (2026-11-04)

PR #31 squash-merged to main as `f204229` and deployed to production (Vercel deployment `dpl_6nr7zDCpbJAK15Y7FzMCRGuUcVbq`, aliased to sajuteller.vercel.app). Checked on the live site:

- DEF-021: headless Chromium against production, 390×844 and 800×600, repeated loads — `/map?studio=<id>` opens at zoom 15 centred on that studio (two studios checked); plain `/map` still fits all studios.
  Note: the in-app browser pane first showed the default view; that was its background tab not delivering ResizeObserver callbacks (a foreground fresh tab showed zoom 15), not a site defect.
- DEF-022: `/today-fortune` h1 "When were you born?", `/map` h1 "Readings in Seoul".
- DEF-020: live notifications chunk contains the wrapping toolbar CSS (the inbox itself needs sign-in).
- DEF-019: live couple chunk contains the calendar check (`[31, leap ? 29 : 28, …]`).
