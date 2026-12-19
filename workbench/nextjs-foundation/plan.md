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
- [x] Add CI, unit/database/browser checks (74 Vitest/PostgreSQL + 14 Playwright passed locally; remote CI billing blocked).
- [x] Authenticate Vercel CLI and link existing project; fix framework/Node settings.
- [x] Complete owner Supabase CLI login/link; apply both approved migrations after dry-run; verify all eight request security checks in Development/Preview and matching migration history.
- [ ] Resolve pre-existing auto-RLS function EXECUTE warnings after separate approval (proposal prepared).
- [ ] Verify synthetic database write and notification on Vercel Preview.
- [ ] Prepare PR with screenshots and validation evidence; do not merge.
