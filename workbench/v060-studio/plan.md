# Studio v0.6.0

Status: IN_PROGRESS

Owner approved implementation on 2026-12-28. Four sequential PRs; owner merges each before the next branch starts. No hosted changes, AI calls, real photos, new dependencies or runtime services.

- [x] Verify PR #4 merged at 96147e7 and main CI 52180939660 SUCCESS; fast-forward local main and create feat/studio-domain.
- [x] Create this workstream and activate it after approval.
- [x] PR 1: centralized square-24-v1 layout, strict contracts, book validation/build/spreads, Template/Mock providers and asset registry.
- [x] PR 1: original Ukrainian shared scene blocks with cast/age variants, 27 original technical SVGs; all 12 cases materialized and later approved for demo by owner.
- [x] PR 1: malformed output, unknown layout/version/reference, cancellation, pagination, gender/cast/name and deterministic Mock tests; 49 new tests.
- [x] PR 1: document Character Engine research and future AI economics only; no implementation of these systems.
- [x] PR 1: local verify:full passed (152 unit/PostgreSQL tests, 14 browser tests); publish implementation 72ce436 and open GitHub PR #5 after interrupted session.
- [x] PR 1: owner approved demo editorial content and merged PR #5 at 2d33ef0; main CI 52614288337 SUCCESS.
- [x] PR #5 editorial iteration: typed natural personalization, shared teamwork scenes, age-specific full/short text, actor-derived heroIds/artBrief and year/date contract.
- [x] Regenerate all 12 editorial baselines and add one/two/three-child before/after examples and expanded grammar/cast/date/fallback tests.
- [x] Editorial revision local verify:full passed: 181 unit/PostgreSQL tests (78 Studio), lint/typecheck/build, 12 client files clean and 14 browser regressions.
- [x] Owner repeat editorial review/Merge of PR #5; PR 2 separately authorized afterward.
- [x] PR 2: fast-forward main to 2d33ef0 and create feat/studio-wizard-draft; preserve Workbench Protocol.
- [x] PR 2 implementation: isolated shells, runtime Production 404 gate, three Wizard steps, visual styles/demo approvals, PhotoSession, DraftV1/repository, restore/delete/conflict handling and temporary result; no Workspace/Reader.
- [x] PR 2: local verify:full SUCCESS (203 unit/PostgreSQL, 31 browser, lint/typecheck/build, 14 clean client artifacts); desktop/mobile inspection and three review captures.
- [x] PR 2: open PR #6; implementation f0c9771 passed remote Actions 52686708541 and exact-SHA protected Preview/browser/privacy smoke checks. Final documentation-checkpoint head must also pass; evidence recorded in PR #6 before handoff.
- [x] Owner accepted the main functional flow of PR #6; independent technical review requested three scoped corrections.
- [x] PR #6 review corrections: stale photo ownership, unconditional volatile deletion cleanup, settings/snapshot cover consistency; 209 unit/PostgreSQL and 49 browser tests, lint/typecheck/build and client audit pass in verify:full. Exact-head CI/Preview receipts tracked in PR #6 before handoff. See pr6-review-corrections.md.
- [ ] Owner repeat technical review and Merge of PR #6; no PR 3 work before separate approval.
- [ ] PR 3 after PR 2 merge: page map, inspector, field overrides, 50-command Undo/Redo, confirmed rebuild and stale-result protection.
- [ ] PR 4 after PR 3 merge: 14-position Reader, paper-turn CSS animation, reduced motion, keyboard/swipes/thumbnails, personalized cover and shared dedication; separate explicit Unslop audit.

Every functional PR requires npm run verify:full, successful current-head CI and Preview. Production /studio must remain disabled; intake remains false. PR 2 includes local production-denial checks on port 3101 without hosted changes.
