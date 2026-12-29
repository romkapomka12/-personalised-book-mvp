# Studio v0.6.0

Status: PLAN_REVIEW

Owner approved implementation on 2026-12-28. Four sequential PRs; owner merges each before the next branch starts. No hosted changes, AI calls, real photos, new dependencies or runtime services.

- [x] Verify PR #4 merged at 96147e7 and main CI 52180939660 SUCCESS; fast-forward local main and create feat/studio-domain.
- [x] Create this workstream and activate it after approval.
- [x] PR 1: centralized square-24-v1 layout, strict contracts, book validation/build/spreads, Template/Mock providers and asset registry.
- [x] PR 1: original Ukrainian shared scene blocks with cast/age variants, 27 original technical SVGs; materialize all 12 cases for owner editorial review (approval pending).
- [x] PR 1: malformed output, unknown layout/version/reference, cancellation, pagination, gender/cast/name and deterministic Mock tests; 49 new tests.
- [x] PR 1: document Character Engine research and future AI economics only; no implementation of these systems.
- [x] PR 1: local verify:full passed (152 unit/PostgreSQL tests, 14 browser tests); publish implementation 72ce436 and open GitHub PR #5 after interrupted session.
- [ ] PR 1: owner editorial review/Merge of PR #5 after successful current-head GitHub Actions and Vercel Preview (final evidence linked in PR/final report).
- [x] PR #5 editorial iteration: typed natural personalization, shared teamwork scenes, age-specific full/short text, actor-derived heroIds/artBrief and year/date contract.
- [x] Regenerate all 12 editorial baselines and add one/two/three-child before/after examples and expanded grammar/cast/date/fallback tests.
- [x] Editorial revision local verify:full passed: 181 unit/PostgreSQL tests (78 Studio), lint/typecheck/build, 12 client files clean and 14 browser regressions.
- [ ] Owner repeat editorial review/Merge of PR #5; final current-head CI/Preview evidence linked in PR/final report. No new PR/Merge or PR 2 implementation by agent.
- [ ] PR 2 after PR 1 merge: separate site/Studio shells; server Production gate; Wizard, PhotoSession and opt-in local draft.
- [ ] PR 3 after PR 2 merge: page map, inspector, field overrides, 50-command Undo/Redo, confirmed rebuild and stale-result protection.
- [ ] PR 4 after PR 3 merge: 14-position Reader, paper-turn CSS animation, reduced motion, keyboard/swipes/thumbnails, personalized cover and shared dedication; separate explicit Unslop audit.

Every functional PR requires npm run verify:full, successful current-head CI and Preview. Production /studio must remain disabled; intake remains false. PR 2 includes local production-denial checks on port 3101 without hosted changes.
