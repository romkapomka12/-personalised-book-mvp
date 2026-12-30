# Studio PR 2 verification — 2026-12-30

[PR #6](https://github.com/romkapomka12/-personalised-book-mvp/pull/6), branch `feat/studio-wizard-draft`, base `2d33ef010d8748ae5a3a5daf9f2e58f928120332` (owner-merged PR #5). Owner accepted the main user flow and requested scoped technical corrections. Repeat technical review is pending; no Merge performed.

## Technical correction round 1

All three findings confirmed and fixed. Photo selection invalidates previous decodes before checking a replacement; per-selection UI guards prevent stale success/error/finally/input mutations. Confirmed deletion clears volatile form/book/photo/acknowledgment state and pending composition regardless of unavailable storage, removeItem exception or cross-tab conflict, without erasing another tab's changed copy or re-enabling autosave. Settings covers use current mode/template; results use the composed snapshot; navigation does not compose a new plan.

Local `npm run verify:full` SUCCESS: lint, typecheck, **209 unit/PostgreSQL tests and 49 browser tests**, production build, 14 client artifacts/zero sensitive matches. New unit cases reproduce invalid replacements and hero removal/selection races plus repository removal failures. Nine new browser scenarios run on desktop and mobile, covering those races, three storage-failure/conflict cleanup paths, cancellation through delete and cover/snapshot consistency. Existing decode/privacy, draft and Production gate checks remain intact.

[Task packet and limitations](../../workbench/v060-studio/pr6-review-corrections.md) records the frozen acceptance and Developer evidence; it is not independent QA. PR #7 Software Factory principles were read at eb5d0ca without copying its pending process changes or activating the future pilot. Exact corrected-head CI and Preview evidence is attached to PR #6 before handoff. The following initial results are historical and do not verify a later changed head.

## Initial implementation evidence

Implementation commit: `f0c9771452072486ecbc0d587af561c0e41d76c9`.

| Check | Result |
| --- | --- |
| Local `npm run verify:full` | SUCCESS: lint, typecheck, 203 unit/PostgreSQL tests, production build and 31 browser tests |
| Local bundle audit | 14 client artifacts, zero sensitive matches |
| Runtime Production check | Same Preview-built artifact: direct `/studio` 404; API 503, even with APP_ENV=preview |
| Remote Application checks | [Run 52686708541](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52686708541) SUCCESS; all required steps passed |
| Vercel implementation Preview | [80urdf62n](https://yours-in-story-80urdf62n-yours-in-story.vercel.app/studio), READY at exact implementation SHA |
| Preview routes | Home, privacy and Studio HTTP 200; Studio noindex |
| Preview intake | Empty POST returned HTTP 503; no request records or emails created |
| Preview browser flow | Template Wizard composed a synthetic book entirely in the browser, saving off; user-entered name absent from HTTP requests |
| Preview script audit | 11 script files across home/privacy/Studio, zero detected server credential/identifier matches |
| Visual inspection | [Three captures](../design/studio-pr2/README.md), 1440/390 px; no mobile horizontal overflow |

The documentation-only checkpoint after this implementation does not alter executable code or tests. Its final-head Actions and Preview must also pass before handoff; the exact final SHA, run and deployment are recorded in [PR #6 validation](https://github.com/romkapomka12/-personalised-book-mvp/pull/6) and the owner handoff report. Do not substitute this implementation result for a later changed application head.

Production, Supabase, intake, CI workflow, dependencies and hosted settings were not changed. No real photographs, live application submission or AI call was used. Existing Preview protection was retained; owner access may require Vercel sign-in. Photo privacy is additionally covered by local synthetic-photo browser tests; this hosted smoke test did not select a photograph.
