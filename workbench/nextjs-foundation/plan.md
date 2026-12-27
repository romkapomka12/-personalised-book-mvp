# v0.5 — Foundation & Migration

Status: IN_PROGRESS

- [x] Owner confirmed v0.4 end-to-end delivery; tag baseline and create feature branch.
- [x] Configure Node LTS, npm, VS Code and technical documentation.
- [x] Owner approved a minimal temporary interface; final branded design deferred.
- [x] Initialize Next.js, strict TypeScript and Tailwind.
- [x] Implement approved temporary landing and privacy page with local-only photo preview; inspect desktop/mobile screenshots.
- [x] Add shared validation and request API.
- [x] Add transactional request/consent migrations, idempotency, persistent rate limit.
- [x] Add server-side Formspree adapter and notification status tracking.
- [x] Add CI, unit/database/browser checks (75 Vitest/PostgreSQL + 14 Playwright passed locally; remote CI billing blocked).
- [x] Authenticate Vercel CLI and link existing project; fix framework/Node settings.
- [x] Complete owner Supabase CLI login/link; apply both approved migrations after dry-run; verify all eight request security checks in Development/Preview and matching migration history.
- [x] Resolve pre-existing auto-RLS function EXECUTE warnings after separate approval; third migration applied, Advisor WARN/ERROR empty and auto-RLS behavior tested locally.
- [x] Document owner-reported external DEV health-check infrastructure and migration safeguards (2026-12-26); no hosted changes or independent retest.
- [x] Resume read-only hosted preflight on 2026-12-27: current PR/Preview match, three migration versions match, Development/Preview audit 8/8, disabled Preview HTTP 503, DEV health metadata preserved; rerun local checks.
- [x] Prepare exact deployment-scoped test and restoration plan: docs/development/hosted-verification.md.
- [x] Obtain explicit approval of the external test plan, notification destination and scoped cleanup choice (delete identified request/consent, 2026-12-27).
- [x] Verify exactly one hosted synthetic request/consent, idempotent replay, notification and inbox delivery; inspect browser privacy and restore disabled state, removing the newly enabled deployment (2026-12-27). API/database notification status failed despite actual receipt; no duplicate attempts.
- [x] Delete only the approved identified synthetic request and associated consent; verify zero remaining rows.
- [ ] Resolve remote Application checks failure before final CI sign-off; owner handles account billing, no workflow/billing changes here.
- [ ] Record remaining hosted runtime-log evidence limitation and follow up notification timeout/unknown-outcome semantics before unconditional release sign-off (no additional hosted test authorized).
- [x] Prepare Draft PR with screenshots and validation evidence; do not merge. Hosted end-to-end evidence and remote CI remain outstanding.
