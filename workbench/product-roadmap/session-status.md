# Session Status

- Workstream: product-roadmap
- Status: IN_PROGRESS
- Last Updated: 2026-12-27

## Current release closure

- Functional v0.5.1 complete: PR #2/#3 merged, final main 7ca8d05, main CI SUCCESS and automatic Production Ready; root 200/API 503. Intake stays false; no paid AI or Production Supabase. GitHub Pages is legacy.
- Local main synchronized. All three approved annotated tags published and dereferenced remote targets verified; owner Git sign-in resolved credential blocker. v0.5.1 closure complete; documentation PR #4 awaits owner review/Merge. Release record: docs/development/release-closure.md.
- Deferred environment separation and launch safeguards added to docs/product/backlog.md. v0.6 material inventory: docs/product/story-engine-inventory.md; architecture review/new task required, no implementation or new architecture.

## Earlier final release checkpoint

- v0.5.1: owner-approved fourth DEV migration applied 2026-12-27; local/remote history 4/4, Development/Preview 8/8, Security Advisor no WARN/ERROR. accepted/unknown/legacy sent supported, auto-RLS and DEV health preserved. Intake false; no new requests/email. Evidence: docs/development/notification-migration-verification.md.
- Billing blocker closed. Final current-head CI/Preview and Ready for Review handoff tracked in active v051 checkpoint/PR #2. Owner handles final Merge and main CI/automatic Production; Story Engine begins only after release confirmation/new instruction. Historical blockers below are superseded, not active.

## Progress

- Current stabilization: PR #1 merged at 7c128a1; v0.5.1 active on fix/v0.5.1-stabilization, workbench/v051-stabilization/. Minimal stack and separate feature branches/PRs agreed; Story Engine follows with Mock Provider. No Story Engine code, paid services or redesign added. Historical v0.5 evidence below is preserved.
- Current CI update: owner resolved payment on 2026-12-27; run 52103388137 attempt 2/job 161118789658 succeeded on 4c2493b, independently verified. Billing is no longer active. Current-head remote CI success required before merge; main PR/push/manual triggers and concurrency updated. Keep local verify:full; no transfer of tests to Vercel.

## Historical v0.5 checkpoint (superseded by stabilization)

- Current (2026-12-27): roadmap updated through v2.0 and decomposed into v0.6.0–v0.6.9; v0.8.5 is a separate Professional UI/UX + Unslop sprint. v0.6.0 attachment is planning input; no Story Engine implementation started.
- v0.5 approved hosted test completed: one UI request/consent, idempotent replay without duplicates, actual single email receipt and browser photo privacy verified. Notification status failed despite delivery; exact cause unproven. Approved test records and enabled Preview removed; baseline 503, deleted URL 404, both environment audits still 8/8 and intake false. Evidence: docs/development/hosted-verification.md.
- Local checks pass (75 unit/PostgreSQL + 14 browser tests, typecheck/build, lint with one existing tooling warning). v0.6.0 architecture can begin; final v0.5 sign-off still records CI, runtime-log evidence and notification-outcome limitations.
- Application checks rerun attempt 2 failed before reported steps; current detailed cause unavailable, historical billing issue remains documented. GitHub Pages succeeded. Main, Production and workflows unchanged.

## Historical checkpoints (2026-12-20)

- Completed: v0.3 closed.
- Completed: v0.4 uses a separate `Заявки` sheet in the existing business-research spreadsheet.
- Completed: Canonical request columns and allowed statuses defined.
- Completed: Child photos are excluded from v0.4 storage.
- Completed: Google Apps Script receiver deployed and connected to the website.
- Resolved: Apps Script access changed to `Anyone` after the first live submission failed to reach the Sheet.
- Verified: Public health endpoint responds successfully.
- Verified: Direct text-only POST requests create correctly structured rows in `Заявки`.
- Verified: Synthetic rows `REQ-20260922-004530-D6D035` and `REQ-20260922-004601-1CE758` were created.
- Completed: Owner confirmed the final website submission appeared in both email and Google Sheets on 2026-12-19; baseline tagged v0.4.
- In progress: v0.5 Foundation & Migration, tracked in workbench/nextjs-foundation/. Temporary UI approved; Next.js/Supabase clients, explicit access migrations and existing Vercel project link prepared.
- Verified: Vercel project uses Next.js/Node 24 at root '.'. Public and server-key Supabase Auth health checks pass in Development/Preview; server key is now present.
- Verified: local lint/typecheck/build, 75 Vitest/PostgreSQL tests and 14 Playwright tests passed; temporary desktop/mobile screenshots inspected.
- Completed: temporary UI Preview is Ready; root/privacy/redirect/robots/disabled API HTTP checks passed. Link in nextjs-foundation session status.
- Completed: owner-approved two migrations applied after dry-run; CLI login/link works, migration history matches, all eight request-security checks pass in Development/Preview and public table access is denied.
- Completed: separately approved auto-RLS EXECUTE migration applied; Security Advisor has no WARN/ERROR, original event trigger stays enabled, all request-security checks still pass.
- Owner deferred: hosted Preview synthetic request/email test. Intake remains disabled; wait for explicit instruction to resume. Main/GitHub Pages unchanged.
- Blockers: hosted end-to-end test deferred by owner; GitHub Actions account billing lock requires owner action.

## NEXT STEP

Continue from workbench/v051-stabilization/session-status.md.
