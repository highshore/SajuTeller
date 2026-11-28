# Defect log (from real history and this test run)

Sources: merged PR descriptions (`gh pr view N`), the 16 Oct 2026 user interview, and the 4 Nov 2026 test run in this folder.
Severity uses the sample report's scale (Critical / Major / Minor / Trivial).

| ID | Summary | Severity | Found in | Found | Status | Evidence |
|---|---|---|---|---|---|---|
| DEF-001 | Production page rendered blank after the desktop redesign (blocking auth overlay; crashed when Supabase env missing) | Critical | Production (smoke) | 2026-09-12 | Closed | PR #2 |
| DEF-002 | Business chat failed on slow connections: Stream SDK 3 s timeout (ECONNABORTED) while querying channels | Major | System (live browser check) | 2026-10-10 | Closed | PR #12 |
| DEF-003 | Booking form fields overflowed the narrow mobile shell; long translations broke layout | Minor | System (responsive) | 2026-10-12 | Closed | PR #16 |
| DEF-004 | Desktop horizontal scroll | Major | User test (16 Oct) | 2026-10-16 | Closed | Interview notes; PR #17, #24 |
| DEF-005 | Booking / payment button disappeared on mobile | Major | User test (16 Oct) | 2026-10-16 | Closed | Interview notes; PR #17 (persistent CTA) |
| DEF-006 | Hard to find studios on the map | Minor | User test (16 Oct) | 2026-10-16 | Closed | Interview notes; PR #17, #19 |
| DEF-007 | Hero not full height on iPhone | Minor | User (manual, iPhone) | 2026-10-22 | Closed | PR #19 |
| DEF-008 | OpenAI API key shipped in the browser bundle (`VITE_OPENAI_API_KEY`) — anyone could copy it | Critical | Inspection (code review) | 2026-10-24 | Closed | PR #20; now guarded by `check:secrets` in CI |
| DEF-009 | Seed data: same traveller reviewed a studio twice; "30 minutes" review text on 50–90 min sessions; second seed run failed | Minor | Inspection (data review) | 2026-10-24 | Closed | PR #23 |
| DEF-010 | /map broke out of the 430px column on desktop; the old test *required* the wrong behaviour | Minor | System (responsive) | 2026-10-24 | Closed | PR #24 |
| DEF-011 | Live interpretation always translated into English: profile lookup used the wrong key (`id` vs `auth_user_id`) and read names instead of codes | Major | Unit (while writing AC-06a test) | 2026-10-25 | Closed | PR #25; `src/components/live/language.test.ts` |
| DEF-012 | Hero scrolled sideways when a control got focus (`overflow:hidden`); WebGL canvas ignored parent fade; `.outline` class collided with Tailwind | Minor | System (WebKit) | 2026-10-25 | Closed | PR #26 |
| DEF-013 | Companion captions couldn't open a room: deployed anon key had a trailing newline, Realtime rejected the websocket (close 1006) | Major | System (production) | 2026-10-30 | Closed | PR #29 |
| DEF-014 | Home page slow on mobile: Lighthouse performance 33, LCP 12.2 s, TBT 4.2 s | Major | Non-functional (Lighthouse) | 2026-11-04 | Open | `lighthouse/home.report.html` |
| DEF-015 | Layout shift on /experiences: CLS 0.293 (poor > 0.25); /face-reading CLS 0.186 | Minor | Non-functional (Lighthouse) | 2026-11-04 | Open | `lighthouse/experiences.report.html` |
| DEF-016 | Two JS chunks over 500 kB (messages 1.34 MB, index 907 kB) | Minor | Build | 2026-11-04 | Open | `build.txt` |
| DEF-017 | 192 lint errors in 12 files (93 `any`, 94 unused vars, 1 unsafe optional chaining), mostly unrouted legacy pages | Trivial | Inspection (ESLint) | 2026-11-04 | Open | `lint.txt` |
| DEF-019 | Couple reading accepted impossible dates (2026-02-29, 2026-02-30, 2026-04-31, 1900-02-29) and computed a chart for the wrong day; `chartFor` and `validDate` only checked day ≤ 31. Low impact: the date picker normally prevents such input | Trivial | Unit (boundary value analysis, AC-14d) | 2026-11-04 | Closed (PR #31, deployed 2026-11-04) | `def-019-before-fix.txt` (4 failures before the fix); `src/product/saju.test.ts` |
| DEF-020 | Spanish notifications inbox overflowed sideways at 390px: "Marcar todas como leídas" (`white-space:nowrap`) didn't fit beside the filter chips, widening the column to 444px and cutting off cards | Minor | System (e2e `notifications-check`, locale loop) | 2026-11-04 | Closed (toolbar wraps; PR #31, deployed 2026-11-04) | screenshot `bug-es-overflow-390.png`; check passes after fix |
| DEF-021 | A shared or reloaded `/map?studio=<id>` link showed all studios instead of centring the one linked: the map fitted an empty studio list before data loaded, using up the one-time focus. In-app "View on map" worked only because studios were cached | Major | System (e2e `google-maps-check`, both key modes) | 2026-11-04 | Closed (fit waits for studios; PR #31, deployed 2026-11-04) | `map-deeplink-nokey.png`; `src/components/discovery/studio-map.tsx` |
| DEF-022 | `/today-fortune` and `/map` had no `<h1>` after the redesign (accessibility regression; the pre-#19 pages had one) | Minor | System (e2e `visual-check`) | 2026-11-04 | Closed (h1 added, map's visually hidden; PR #31, deployed 2026-11-04) | `no-h1-today-fortune.png`, `no-h1-map.png` |
| DEF-018 | Name generator's local fallback pairs hangul and hanja that don't match: surname hangul is random but hanja is always 金, and the given name's hangul and hanja are drawn independently | Minor | Inspection (code) | 2026-11-04 | Open | `src/services/openai.ts:45-55` |
