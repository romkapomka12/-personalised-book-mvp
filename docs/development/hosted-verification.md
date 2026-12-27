# v0.5 — Hosted integration verification

Post-verification update: owner merged PR #1 at `7c128a117ad876b157642d92a4dd709b30bacac2` on 2026-12-27 11:16:41 UTC. The Draft/main restrictions below describe the test-time checkpoint. v0.5.1 investigates outcome classification with mocks only; no repeated email or new hosted request is authorized. Current release state: [stabilization](stabilization-release.md).

CI restoration update (2026-12-27): owner fixed the payment method. Run 52103388137 attempt 2 / job 161118789658 succeeded on 4c2493b, independently verified through GitHub API and step results. Billing is no longer an active blocker. Earlier failures below remain historical evidence; current-head CI success is required before merge.

Checkpoint: 2026-12-27. Status: **approved single-operation hosted test completed; disabled state restored and identified synthetic request/consent deleted**. Notification delivery succeeded despite an adapter failure status; remote CI and log-observation limitations remain below. Approval does not cover unrelated changes.

## Verified preflight

- PR [#1](https://github.com/romkapomka12/-personalised-book-mvp/pull/1) is open and Draft. Head: `4efd7c64de1cf728b246e0a48a0a141b80bbaa34`, branch `feat/nextjs-foundation`.
- Documentation work is on `docs/v05-hosted-verification`, based on `docs/supabase-dev-health`. Its application source, lockfile, configuration, workflow and migrations match the PR head. Documentation/Unslop commits are local; they have not been added to PR #1.
- Latest Ready Preview: `dpl_GtJvVLgovw9MByyduiHW7WzFYCkz`, [application](https://yours-in-story-22kt9pkvg-yours-in-story.vercel.app). Its Git source matches the PR head.
- Existing Vercel project: `yours-in-story/yours-in-story-dev`, ID `prj_OXBwoKuFGtImAzIRIHlfnK7SyPY8`; connected to the expected repository. Root directory is the repository root; effective deployment settings are Next.js, Node 24.x, `npm ci`, `npm run build`, `.next`.
- Deployment Protection is configured for `all_except_custom_domains`. An existing automation bypass is available; no protection settings were changed. Authenticated/bypassed POST `{}` to the current Preview returned **503**, `{"error":"unavailable"}`, `Cache-Control: no-store`, and noindex headers. This deliberately disabled probe created no application or email.
- Existing Supabase DEV project: `uqdrvwcthcksoplqmdji`, Free/eu-central-1. CLI local/remote migration history matches all three versions: `202612190001`, `20261219231519`, `202612200002`. No migration, settings, permission or history mutation was performed.
- Both Development and Preview runtime connection checks passed: public/server Auth connections verified, public access to all three application tables denied, audit HTTP 200, all eight checks true (listed below). `REQUESTS_ENABLED=false` in both runtime checks.
- Project settings contain `APP_ENV=development` for Development and `APP_ENV=preview` for Preview. A local `env run` probe reported development even when targeting Preview; project configuration and deployed behavior are separate evidence. The test deployment must explicitly use `APP_ENV=preview`; do not infer its effective configuration from that local probe.
- Auto-RLS event trigger remains enabled/attached; owner EXECUTE is retained and anon/authenticated EXECUTE is denied.
- Read-only metadata confirmed `pg_cron`, `yis_ops`, `yis_ops.dev_health`, `yis_ops.check_dev_health()` and active `yis-dev-health` with `17 */6 * * *`. Job execution/history was not retested. Preserve these DEV-only objects unchanged.
- Local validation: lint passes with one existing upstream Unslop unused-import warning; typecheck, 75 Vitest/PostgreSQL tests, production build and all 14 desktop/mobile Playwright tests pass. These tests do not prove hosted writes/email.
- GitHub Pages runs succeeded. Application checks run `50553030771` was retried once (attempt 2): failed before any reported job steps; logs are unavailable (404). The historical billing-lock error remains the known earlier explanation, but the new attempt's exact reason could not be independently read. CI configuration remains enabled and unchanged.

### Eight access checks

`rls_enabled`, `server_role_bypasses_rls`, `browser_rpc_access_denied`, `explicit_browser_policies`, `server_rpc_access_granted`, `browser_table_access_denied`, `server_table_access_granted`, `server_schema_access_granted`: **8/8 true in each environment**.

### Configured variable names

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET`, `FORMSPREE_ENDPOINT`, `REQUESTS_ENABLED`, `APP_ENV`.

No secret values were logged or environment files inspected. `.env.local` and `.vercel/` remain ignored.

## Exact proposed external test — approval required

1. Pin source to PR head `4efd7c64de1cf728b246e0a48a0a141b80bbaa34` in an isolated local worktree. Recheck the remote head before proceeding; if application code changes, reassess the plan.
2. Create **one new protected Preview** in the existing Vercel project, with deployment-scoped runtime/build overrides `REQUESTS_ENABLED=true` and `APP_ENV=preview`. Do not change the project's shared Development/Preview variables (they stay false), Production, protection settings or custom domains. A new deployment is needed because the existing deployment's environment is immutable. Verify protection and noindex before any submission. If the CLI cannot guarantee this scope, stop before activation and revise the plan.
3. Use the existing Formspree destination **https://formspree.io/f/mbglrelg** without changing routing. Owner approved `romanbur54@gmail.com` as the synthetic application's email. Treat the same mailbox as the intended notification recipient only after owner confirmation; the payload email alone does not prove Formspree routing. Never change routing to make the test pass.
4. Generate one operation UUID and marker `YIS-V05-HOSTED-20261227-<operation UUID>`. Submit exactly once through the actual browser form: email as approved; parent name `Тестовий дорослий`; child `Тестовий герой`; age 6; language `uk`; theme `space`; interests equal to the marker; consent true; honeypot empty. Select only a generated synthetic image for the local photo preview. No real child data or photographs.
5. Capture the outgoing JSON and idempotency key in memory, with no payload/credential logging. Assert an exact allowed field set and absence of photo binary, filename and object URL. Record only response status, generated request ID, operation UUID and boolean verification outcomes in evidence. Expected: HTTP 200 with ID and notification status, visible UI success.
6. Read only the row identified by that operation UUID/request ID/marker and its associated consent in DEV. Verify exactly one request, exactly one consent, exact synthetic field persistence, policy version `2026-12-19`, consent purpose `request_review`, and notification status/timestamps. Do not browse unrelated rows. At most one rate-limit bucket may be created/updated by the application; it is operational test residue, not a second request.
7. Replay the captured identical body and `Idempotency-Key` once from the same browser context. Expect the same ID, still one request and consent, and no second notification claim. Verify database notification state and count matching Formspree messages; do not initiate additional email attempts after provider failure/timeout.
8. Check the connected Gmail mailbox only for the exact subject `Yours in Story — <request ID>` after submission. Record message ID/time, not message payload. Provider acceptance (`notification=sent`) and actual inbox delivery are different results. Allow a bounded wait; report delivery unverified if absent. Review test-deployment logs without reproducing any secret or payload; stop and report any privacy finding.
9. **Finally, on success or failure**, remove the new test-enabled deployment by its newly recorded deployment ID, without deleting other deployments. This prevents its immutable URL remaining usable. If deployment creation moved a branch alias, restore it to the original disabled deployment and verify its ID. Shared environment flags remain false throughout; discard temporary local overrides. Confirm the original disabled Preview returns HTTP 503 after restoration, and the removed test URL cannot accept requests. If any removal/alias restoration fails, treat restoration as incomplete and prioritize remediation over further testing. No Production deployment.
10. If separately approved with this plan, delete only the identified synthetic request after asserting matching ID, idempotency key and marker; its one consent cascades. Preserve all unrelated records and the rate-limit bucket, which follows the existing retention behavior. No broad cleanup, no cron/security/schema changes. Do not remove email or modify Formspree submissions unless separately requested.

Owner approval received 2026-12-27: execute this plan, notification recipient confirmed, delete the single identified synthetic request/consent after verification. Do not infer completion from approval; verified outcomes are recorded separately below.

## Verified hosted results — 2026-12-27

The owner explicitly approved execution, confirmed the existing Formspree recipient and chose deletion of the identified request/consent. Exactly one UI submission and one identical idempotent replay were made. No automatic resend or additional synthetic operation was attempted.

| Check | Observed result |
| --- | --- |
| Pinned source | `4efd7c64de1cf728b246e0a48a0a141b80bbaa34`; CLI Preview, no Production target |
| Temporary deployment | `dpl_75yjyBTyZWztgWvftQFpkhUMMSYs`; Ready, no aliases; removed after test |
| Protection / indexing | Anonymous root returned 302 to authentication; bypassed browser root 200 with noindex |
| Operation key | `e4f04818-d92e-4189-a8b8-f8e58014a0e6` |
| Request ID | `97b9268c-7be2-4c57-95e7-7e20a5a0af8b` |
| First actual browser submission | HTTP 200, ID displayed, UI acknowledged saved request; mobile viewport 390×844 |
| Database before replay | Exactly one request and one consent; all synthetic fields matched; consent version `2026-12-19`, purpose `request_review`, acceptance timestamp present |
| Replay | HTTP 200, same ID; still one request/consent; notification status and attempt/finish timestamps unchanged |
| Photo privacy | Generated 1×1 PNG displayed with local blob URL; serialized field allowlist matched; no binary/base64, filename or object URL in outbound mutation bodies |
| Adapter outcome | API and database reported `notification=failed`; attempt `11:00:03.134093 UTC`, finish `11:00:11.563460 UTC` |
| Actual delivery | Exactly one matching Formspree message found in the confirmed recipient's Inbox; Gmail ID `1a2b7287e76ab2f1`, timestamp `11:00:13 UTC` (13:00:13 Kyiv); subject contains the exact request ID. Final repeat mailbox lookup still found one matching message |
| Deployment restoration | Only the newly created deployment removed; its API URL returns 404; original disabled Preview returns 503; original branch alias preserved |
| Shared configuration | Development/Preview intake flags remained false; no project env mutation, Production deployment or security/settings change |
| Scoped database cleanup | Deleted exactly one matching request using ID + operation key + unique test marker; associated consent cascaded; subsequent counts both zero |
| Other data | No broad deletion; operational rate-limit bucket follows existing retention. DEV health schema/cron and all unrelated records preserved |

### Notification discrepancy

The message **was delivered**, while the application recorded a notification failure. The adapter has an 8-second timeout, and the recorded attempt lasted about 8.43 seconds; this is consistent with an ambiguous transport timeout, but the underlying exception was not logged, so the exact cause is **not proven**. Do not describe the failure status as proof of non-delivery or automatically retry it. The replay correctly did not initiate another notification. No timeout, business logic, Formspree routing or notification status was changed to make the test pass. A later task may improve the distinction between confirmed failure and unknown provider outcome.

### Runtime log observation

The initial runtime-log request was rejected because its one-hour range exceeded the Hobby retention window. Safe-state restoration took priority; after deletion, deployment-specific lookup was unavailable. A narrower project query filtered to the exact deployment ID returned zero runtime records (summary only), with no sensitive matches. Consequently **a complete hosted runtime-log privacy audit is not verified**. Browser payload privacy is verified, and source review confirms no request-payload logging; neither substitutes for retained runtime evidence. No plan/billing/log-retention settings were changed and no second enabled deployment was created.

## Readiness and remaining work

The main hosted request/consent/idempotency/browser privacy lifecycle and actual email receipt are verified. No Story Engine implementation has started. Historical runtime-log evidence remains incomplete; the CI billing blocker was resolved as noted above. PR #1 was Draft during testing and was subsequently merged by the owner. The separately approved v0.5.1 notification migration was applied to DEV on 2026-12-27: four history versions match, both access audits 8/8, Advisor clean. [Migration evidence](notification-migration-verification.md). No additional email or hosted submission was made. This test did not create Production or activate live intake. See the current stabilization checkpoint before starting v0.6.
