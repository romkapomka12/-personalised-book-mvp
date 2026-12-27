# Decisions

- Keep the existing 8s notification timeout; fix outcome classification instead of assuming timeout was the cause. HTTP 2xx means provider acceptance, not delivery. Explicit 4xx (except 408) are rejections; 5xx/408 and transport failures are unknown. No automatic retry; database claim remains authoritative.
- Add accepted/unknown states while retaining legacy sent. A failed status update returns unknown and logs a separate sanitized event; it does not trigger mail again. Owner separately approved and agent applied this migration to DEV on 2026-12-27; four versions match, both runtime audits 8/8 and Advisor clean. Intake false.
- Historical: during the billing incident the workflow was left enabled while the owner considered disabling. On 2026-12-27 the owner fixed payment; agent verified the successful retry (52103388137 attempt 2, job 161118789658). Billing is closed. Keep GitHub Actions as CI and require current-head success; do not modify global Actions/billing or shift tests to Vercel.
- User explicitly requested main-targeted PR/push/manual triggers and concurrency cancellation with read-only permissions. Full job steps remain unchanged. Manual dispatch/default-branch and automatic Production checks after merge are future verification, not grounds to merge or manually deploy now.

- 2026-12-27 final release task: only approved DEV migration applied; see docs/development/notification-migration-verification.md. Owner handles Merge/main CI/automatic Production, agent marks Ready only after final current-head CI/Preview. Wait for next instruction; no tags or v0.6 work.

- Release closure: owner merged stabilization and deployment fix. Automatic main Production is expected after approved merges; manual deploy remains prohibited. No release-version bump for documentation.
- Local Git push still lacks credentials despite owner expectation of VS Code authorization. No token was read or requested; ask owner to sign in in their terminal. Exact annotated tags are prepared without replacement; publication must be verified remotely.
- Existing full v0.6.0 owner brief is an external attachment, not a completed architecture package. Inventory documents the difference; no new contracts/fixtures/AI calls added.

- Follow-up: owner configured Git sign-in; all three remote annotated tags exactly match approved dereferenced SHA values. Explicit three-tag push succeeded Everything up-to-date. Historical credential blocker is resolved; no forced tag update or Release creation.
