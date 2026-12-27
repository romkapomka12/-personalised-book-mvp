# v0.5.1 — DEV migration verification, 2026-12-27

Owner explicitly approved only `20261227112303_notification_outcomes.sql` in `yours-in-story-dev` (`uqdrvwcthcksoplqmdji`). No Production, intake, email or additional migration authorization is implied.

## Preflight and application

- Linked project ref and CLI target matched the approved DEV project. CLI labels its default database branch `production`; this is still the DEV Supabase project, not Vercel Production.
- History contained three matching versions and exactly one pending migration. `db push --remote=uqdrvwcthcksoplqmdji --skip-vault --dry-run --yes` proposed only the approved file, without roles or seeds.
- Existing requests table was empty; incompatible notification statuses: zero. Existing CHECK, finish RPC definition/ACL, policies, auto-RLS metadata and health metadata were saved locally under ignored `.vercel/` for recovery review. No customer data or environment files were copied.
- Development runtime access audit passed 8/8 before application. The read-only SQL role cannot execute the service-only audit RPC; verification correctly used the existing server runtime instead of granting that SQL role access.
- Applied once with `db push --remote=uqdrvwcthcksoplqmdji --skip-vault --yes`. No vault, seed or role changes. The migration file remains byte-identical; its initial “LOCAL PROPOSAL ONLY” comment records its original review stage, not current deployment status.
- File SHA256: `0875a4afab4ace997a4c5276e75239dc999002f077bcc58420a7a5efaa0b1fbe`.

## Verified after application

| Local and remote migration versions | Result |
| --- | --- |
| `202612190001` | Match |
| `20261219231519` | Match |
| `202612200002` | Match |
| `20261227112303` | Match |

- Hosted CHECK permits pending/sending/sent/accepted/failed/unknown; finish RPC accepts sent/accepted/failed/unknown, rejects NULL/invalid states and raises a conflict unless the row is sending. SECURITY INVOKER, empty search_path, service_role EXECUTE and denied browser EXECUTE are preserved.
- Development **8/8**, Preview **8/8** via `vercel env run ... npm run verify:connection`; public access to all three request tables denied, public/server Auth connection verified, no missing configuration names. Both report `REQUESTS_ENABLED=false`. CLI history comparison is separate from the runtime audit.
- Security Advisor: **no WARN/ERROR findings** (`--type security --level warn --fail-on warn`, exit 0).
- Ten metadata fields matched before/after: auto-RLS definition/ACL, attached event triggers, finish ACL, browser policies, health columns/job/function existence, pg_cron version and request status counts. Existing `ensure_rls` event trigger remains enabled; browser EXECUTE on auto-RLS remains denied. No hosted probe table was created.
- `pg_cron` 1.6.4, `yis-dev-health` active at `17 */6 * * *` UTC. `yis_ops.dev_health`: checked_at `2026-12-27T12:17:00.180568+00:00`, tables_found=3, rls_enabled=3, checks=6. Latest scheduled run succeeded, ending `2026-12-27T12:17:00.185191+00:00`. Read-only observation only; no manual invocation, schema/permission/schedule edits or Production propagation.
- Local `npm run test:db`: **18/18 pass**, including accepted/unknown, legacy sent, state conflicts and auto-RLS behavior. Hosted support is verified from deployed definitions; no hosted status-transition test records were created. Actual email delivery was not retested.

## Recovery plan

The file wraps DDL in BEGIN/COMMIT; a failed application rolls back its transaction. After success, use a separately approved forward correction if necessary. Do not reverse migration history or run an automatic downgrade. Narrowing the CHECK requires separate approval, disabled intake and proof there are no accepted/unknown rows; restore the saved prior CHECK/function with the service-only access boundary. Never delete data to force compatibility. No rollback was needed or executed.

## Release handoff

Publish this checkpoint on `fix/v0.5.1-stabilization`, require successful Application checks for its exact final head and verify its protected Preview before marking PR #2 Ready for Review. Final SHA, run URL and immutable Preview URL are recorded in PR #2 and the final report, avoiding a self-referential documentation commit. The owner performs final review/Merge, checks CI on main and automatic Production deployment. Tags require subsequent release confirmation; local main synchronization and the Story Engine branch follow a new instruction. No v0.6 implementation in this task.
