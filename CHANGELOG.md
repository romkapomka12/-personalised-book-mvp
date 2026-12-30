# Changelog

## Studio v0.6.0 — in development, PR 2

- PR #6 technical corrections: invalidate older photo decodes even for invalid replacements and guard stale UI effects; always clear volatile tab data on confirmed deletion while truthfully preserving/reporting an inaccessible or cross-tab-changed saved copy; separate current settings cover from composed result snapshot. Add six unit cases and nine desktop/mobile regression scenarios; no architecture/design/hosted/dependency changes.

- PR 2 (Shells, Wizard & Local Draft): independent/scoped shells, runtime Production-denied /studio, three Wizard steps, visual demo styles/acknowledgments, volatile decoded PhotoSession and opt-in bounded DraftV1 with restore/delete/conflict handling. Integrate existing providers with cancellation and metadata-only plan reuse; temporary result only. No editor/Reader, new dependencies, API/Supabase/hosted setting changes.

- PR #5 editorial revision: typed name/gender/cast fragments replace appended hero actions, with shared scenes and synchronized illustration participants. Same-age compact text preserves long names/cast; dedication accepts empty, year or full calendar date. Twelve original editorial cases and before/after review updated; no template engine, UI or new dependencies.

- Add pure layout-driven Story Engine contracts, book validation/build and 14 Reader positions for square-24-v1; no Studio route or UI yet.
- Add original shared Ukrainian template blocks, deterministic Template/Mock providers, replaceable sample registry and original technical SVGs. Twelve complete editorial cases await owner review; no reference content copied or paid API used.
- Activate v060-studio after owner-approved PR #4 merge; document future Character Engine references and AI economics without implementation. Package version remains 0.5.1, dependencies/CI/hosted settings unchanged.

## 0.5.1 — 2026-12-27

- Owner merged PR #2 (d9bdd7a) and PR #3 (7ca8d05). PR #3 removed the automatic-main-deployment override; Production Ready at 7ca8d05, root 200/API 503. Previous Production preserved; version stays 0.5.1.
- Main CI 52152668244 SUCCESS. Release closure, approved tag targets/publication status, deferred environment-separation backlog and existing Story Engine material inventory documented. No v0.6 implementation, paid AI or Production Supabase introduced. See docs/development/release-closure.md for verified tag status.

- Synchronize from merged PR #1 (7c128a1); preserve missing local Unslop, DEV-health and hosted verification documentation.
- Distinguish provider acceptance, confirmed rejection and unknown notification outcome. Retain the 8s timeout and legacy sent compatibility; do not infer inbox delivery from HTTP 2xx or retry unknown outcomes.
- Add allowlisted diagnostics, failure/replay tests, guarded verify/verify:full/browser commands and client-bundle audit. Fix unused Unslop import with provenance retained.
- 2026-12-27: apply separately owner-approved 20261227112303_notification_outcomes.sql to DEV after exact dry-run and compatibility checks. Four local/remote versions match; Development/Preview audits 8/8, Security Advisor no WARN/ERROR. Preserve data, RLS/GRANT, auto-RLS and DEV-only health monitoring; intake remains false. No new email or hosted test requests.
- Read-only verification: existing old Vercel Production and foundation Preview return API 503, public browser bundles contain no detected server secrets. Owner resolved the historical GitHub billing lock: run 52103388137 attempt 2 passed all checks on 4c2493b. No agent Production settings, Pages or billing changes.
- Application checks now targets PRs into main, pushes to main and manual dispatch, with obsolete-run cancellation per PR/branch. Contents permission remains read-only; existing npm ci/lint/typecheck/unit/integration/build/Playwright steps preserved. Current-head remote CI success is part of the required merge process; local verify:full retained.
- Actual receipt of the previous single hosted test email is already verified; no new email or hosted synthetic submission in this sprint.

- 2026-12-20: applied both owner-approved foundation migrations and the separately approved auto-RLS EXECUTE fix to hosted dev after dry-runs. Migration history matches; all eight request-security checks pass in Development/Preview and Security Advisor has no WARN/ERROR. Intake remains disabled; owner deferred the hosted request/email test.

## 0.5.0 — Foundation merged 2026-12-27 (release tag not published)

- Next.js, strict TypeScript, Tailwind, shared validation, guest request API.
- SQL: requests/consents transaction, idempotency, persistent rate limit, denied browser access.
- Server-side Formspree adapter with independent delivery state.
- Local React photo preview, privacy page and legacy URL redirect.
- Owner-approved minimal temporary landing; premium redesign deferred.
- Public Supabase browser/SSR clients, typed migration interfaces and safe environment validation.
- Explicit server grants, restrictive browser deny policies and server-only permission audit.
- Supabase CLI 3.7.0, local TOML configuration, Vercel link to existing Next.js/Node 24 project.
- Vitest/PostgreSQL/Playwright checks and GitHub Actions.
- Hosted schema, runtime server key and access checks verified. Approved single hosted request/consent/replay/email test completed, actual receipt confirmed and synthetic data/enabled deployment removed. Notification failed-vs-delivered discrepancy is the v0.5.1 follow-up; historical exact cause remains unproven.

## 0.4.0 — Baseline confirmed 2026-12-19

- Static StoryHero, Formspree email and Apps Script/Google Sheets tracking.
- Owner confirmed website submission in both email and Google Sheets.
- Photos remain local. Historic commit: 27ed24f; tag: v0.4.
