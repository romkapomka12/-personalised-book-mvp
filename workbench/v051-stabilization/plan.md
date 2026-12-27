# v0.5.1 — Stabilization & Release

Status: IN_PROGRESS

- [x] Fetch origin, confirm PR #1 merge 7c128a1 and tested head 4efd7c6.
- [x] Branch from origin/main; preserve old branches and cherry-pick missing tooling/DEV-health/verification documentation without duplicate code.
- [x] Review notification transport, claim, persistence and race behavior; distinguish accepted/failed/unknown without retry.
- [x] Prepare local-only migration for new states, legacy compatibility and explicit access boundary. Do not apply hosted.
- [x] Add allowlisted structured diagnostics, mock provider cases, database regression tests and guarded local verification commands.
- [x] Run npm run verify:full: lint zero warnings, typecheck, 103 tests, build, client audit and 14 browser tests pass.
- [x] Read-only inspect GitHub Actions, Vercel Production/Preview and Supabase; no intake activation/email/data deletion. Old Production/Preview API 503; public bundle probes no sensitive matches; hosted audit 8/8, new migration remains local-only.
- [x] Update release documentation, provenance and proposed tag targets; final candidate SHA recorded after commit in PR/final report. No tags created.
- [ ] Publish separate stabilization branch/PR after checks; do not merge or publish tags.
