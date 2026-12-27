# v0.5.1 — Stabilization & Release

Status: DONE

- [x] Fetch origin, confirm PR #1 merge 7c128a1 and tested head 4efd7c6.
- [x] Branch from origin/main; preserve old branches and cherry-pick missing tooling/DEV-health/verification documentation without duplicate code.
- [x] Review notification transport, claim, persistence and race behavior; distinguish accepted/failed/unknown without retry.
- [x] Prepare local-only migration for new states, legacy compatibility and explicit access boundary. Do not apply hosted.
- [x] Add allowlisted structured diagnostics, mock provider cases, database regression tests and guarded local verification commands.
- [x] Run npm run verify:full: lint zero warnings, typecheck, 103 tests, build, client audit and 14 browser tests pass.
- [x] Read-only inspect GitHub Actions, Vercel Production/Preview and Supabase; no intake activation/email/data deletion. Old Production/Preview API 503; public bundle probes no sensitive matches; hosted audit 8/8, new migration remains local-only.
- [x] Update release documentation, provenance and proposed tag targets; final candidate SHA recorded after commit in PR/final report. No tags created.
- [x] Publish separate stabilization branch and Draft PR #2 after checks; no merge/tags. Connector tree verified byte-for-byte; original local commits preserved in archive/v051-local-tested.
- [x] Verify PR application Preview Ready (c803489), root 200, API 503, noindex, eight referenced JS files without detected sensitive data.
- [x] Confirm billing restoration: run 52103388137 attempt 2/job 161118789658 successful on 4c2493b; preserve historical failures, remove active billing blocker.
- [x] Update CI for PR base main, push main, workflow_dispatch and obsolete-run cancellation; preserve read-only permissions/full check set. Require current-head GitHub CI and retain verify:full.
- [x] Verify updated-workflow CI: run 52107677940/job 161123141098 SUCCESS on c0716d7, every existing verification step successful; local verify:full also passed. Final checkpoint-only head must independently remain green in PR #2 before merge.
- [x] Owner approved only 20261227112303 in DEV; exact dry-run, data/rights checks and recovery plan completed. Applied; four histories match, Development/Preview 8/8, Advisor clean, auto-RLS/health preserved. Intake false, no requests/email.
- [x] Final head 1cfca59 CI/Preview passed; PR #2 marked Ready, then owner merged at d9bdd7a.
- [x] Owner merged PR #3 deployment fix at 7ca8d05; main CI 52152668244 SUCCESS and automatic Production verified. Explicit approval for three exact tags received.
- [x] Verify automatic Production at 7ca8d05 and preserve old 4137684; homepage 200/API 503, no manual deployment.
- [x] Fast-forward main to origin/main; preserve local branches/documents and application version.
- [x] Prepare approved annotated tags and verify ancestry/targets.
- [x] Verify all three approved remote annotated tags and dereferenced commit targets after owner Git sign-in; explicit push succeeded Everything up-to-date.
- [x] Document closure, incidents, deferred environment safeguards and existing Story Engine inventory without new architecture.
- [x] Publish documentation PR #4; owner review/Merge only. Final current-head CI/Preview linked from PR/final handoff.
