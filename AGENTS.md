# Yours in Story

Personalized illustrated gift books. Initial market: Ukraine.

## Working agreement

- Explain decisions in Ukrainian; use English identifiers in code.
- Read `workbench/README.md`, `workbench/ACTIVE`, then the active session status.
- Use feature branches and Conventional Commits. Keep main stable; Vercel Production is primary hosting, GitHub Pages is legacy and must not be changed without owner approval.
- Update the active plan/status and documentation after meaningful changes.
- v0.5 is Foundation & Migration; v0.5.1 stabilizes notification outcomes, observability and release workflow. Studio v0.6.0 follows the separately approved sequential plan; Auth, payments, uploads and PDF remain future scope. Keep the minimal Next.js/Vercel/Supabase/GitHub stack; no VPS, Python backend, Redis or paid CI.
- Owner approved a temporary minimal editorial landing on 2026-12-20. No further design approval is needed for v0.5; final premium redesign is deferred.
- New work uses a separate branch and reviewed PR into main. Do not merge, switch hosting, publish tags or change Production settings without explicit owner approval.
- Use the existing Vercel `yours-in-story/yours-in-story-dev` and Supabase `uqdrvwcthcksoplqmdji` (Free, eu-central-1). Do not recreate projects, upgrade plans or deploy Production.
- Owner merged PR #1 at 7c128a117ad876b157642d92a4dd709b30bacac2, PR #2 at d9bdd7a5851ec18391505d92ada2a9474bdc1172 and PR #3 at 7ca8d0554442f9b0df8a87df192cffcd6e142b75. v0.5.1 functionality is complete; application version stays 0.5.1. GitHub billing blocker resolved; main CI run 52152668244 SUCCESS. Require current-head Application checks and Vercel Preview before owner review/Merge; retain local npm run verify:full for functional changes. This process does not imply configured branch protection.
- Application checks targets PRs into main, pushes to main and workflow_dispatch; concurrency cancels obsolete runs of the same PR/branch. Keep permissions contents: read and the full existing check set. Do not add repository write permissions, automatic merge or PR creation.
- PR #3 restored automatic main deployments; Ready Production at 7ca8d05 serves project-zuadn.vercel.app. Preserve previous Production 4137684. Owner-approved main merges automatically deploy Production; verify exact SHA afterward. Do not manually deploy Production or change hosted settings without separate approval.
- Start feat/*, fix/*, docs/* or chore/* from updated main; local checks, PR, current-head CI, Preview, owner review/Merge, then automatic Production verification. Staging/develop, separate Production Supabase/secrets, branch protection and release promotion are deferred backlog in docs/product/backlog.md; do not implement implicitly. No Production Supabase project exists yet; keep intake disabled.
- Owner approved Studio v0.6.0 implementation on 2026-12-28 after PR #4 merged at 96147e7. Active workstream v060-studio: four sequential PRs, starting with domain/content/providers only. Follow workbench/v060-studio/plan.md; owner merges each before the next starts. No paid AI, hosted changes or new dependencies. Future Character Engine and generation economics remain documentation only.
- Owner merged Studio PR #5 at 2d33ef0 and approved PR 2 (feat/studio-wizard-draft): isolated shells, server environment gate, three Wizard steps, volatile PhotoSession, opt-in DraftV1 and temporary result. Templates approved for demo. No Workspace/Reader or PR 3/4 implementation before subsequent owner approval. Production Studio is denied server-side; no hosted variables/settings changes.

## Engineering

- Next.js App Router, React, strict TypeScript, Tailwind, React Hook Form and Zod.
- Validate external input on the server and share schemas with the client.
- Keep database changes in SQL migrations. Keep provider code behind adapters.
- Store requests and consent atomically; enforce idempotency in PostgreSQL.
- Photos remain local object URLs; never serialize their contents or filenames.
- Keep privileged credentials server-only. Deny browser access to request tables.
- Public clients use NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Never substitute the public key for SUPABASE_SECRET_KEY.
- Supabase automatic table grants are disabled. Every migration must explicitly grant the server role and enforce RLS; no guest read/write policies on request/consent tables.
- Keep REQUESTS_ENABLED=false until hosted development migrations, grants and access checks pass.
- Both foundation migrations were applied to the approved dev project on 2026-12-20; all eight request-security checks pass in Development/Preview. The approved single-operation hosted test completed on 2026-12-27; shared intake remains disabled after verification.
- Owner approved and the CLI applied 20261219231519_restrict_auto_rls_execute.sql on 2026-12-20. Security Advisor has no WARN/ERROR findings; the existing auto-RLS trigger remains enabled.
- Owner explicitly approved and the agent completed one hosted UI submission plus identical replay on 2026-12-27. One request/consent and one actual email were verified; notification status was failed despite delivery (cause unproven; do not resend automatically). The identified request/consent and new test-enabled Preview were deleted; baseline API returns 503, removed URL 404, shared REQUESTS_ENABLED=false. This approval is consumed, not standing authorization for more enabled deployments/tests. Historical runtime-log limitations remain; CI billing is resolved. See docs/development/hosted-verification.md. Local mocked tests remain allowed.
- Preserve existing local environment values before pulls; .env.local and .vercel must stay ignored. Never log credential values.
- Do not inspect .env.local contents. Prefer runtime configuration via `vercel env run` for checks; the owner enters any missing secret directly in their environment.
- Before hosted schema/settings/function changes, show the exact change and wait for owner approval. Do not run db pull/repair/push or config push implicitly.
- DEV-only externally managed infrastructure exists in uqdrvwcthcksoplqmdji: pg_cron, schema yis_ops, table yis_ops.dev_health, function yis_ops.check_dev_health(), job yis-dev-health (17 */6 * * *, UTC). Do not delete, recreate or modify these objects, their permissions or schedule during migrations without explicit approval. Never propagate this scheduled job to Production. See docs/infrastructure/supabase-dev.md before planning migrations or schema reconciliation.
- Never commit secrets or customer data; never log request payloads.
- Notification accepted means provider HTTP acceptance, never delivered. Unknown transport/5xx outcomes or status-write failures must never trigger automatic email retry. Structured diagnostics use the allowlist in src/server/requests/diagnostics.ts only, without provider URLs/bodies or raw errors.
- Owner approved and agent applied 20261227112303_notification_outcomes.sql to DEV only on 2026-12-27 after exact dry-run and compatibility checks. Four local/remote migrations match; Development/Preview access audits pass 8/8; Security Advisor has no WARN/ERROR. accepted/unknown and legacy sent are supported; auto-RLS and DEV health objects preserved. Keep intake false. See docs/development/notification-migration-verification.md. The file's original proposal comment is historical; never edit applied migration bytes.
- Use synthetic data in tests and Preview. No paid services without owner agreement.
- Run lint, typecheck, unit/integration tests, build and browser tests before PR.

## Commands

Use Node 24 LTS and npm. `npm ci`, `npm run dev`, `npm run lint`,
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
Preferred pre-merge checks: `npm run verify` or `npm run verify:full` (Chromium required). Database integration tests use embedded PGlite, never a hosted DB. See docs/development/testing.md.

## Optional frontend review skill: unslop

- Repository scope only: `.agents/skills/unslop/`. Source: https://github.com/heydamir/unslop, by Damir Sokolovsky (@heydamir), CC BY 4.0.
- Installed upstream commit: `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`.
- Invoke explicitly: `$unslop перевір дизайн головної сторінки; спочатку лише аудит`. Use for requested frontend design reviews and visual improvements; review-only requests do not authorize edits.
- Implicit invocation is disabled in `agents/openai.yaml`. This skill is not required for backend, database, authentication, API, billing or infrastructure work. Existing privacy and approval rules still apply.
- Update on a separate tooling branch: review a pinned upstream SHA, README, SKILL.md, license and every script/dependency; stage the full skill outside the repository, compare before replacing, retain attribution and the explicit-only policy, refresh the provenance manifest, then recheck Codex discovery. Never run downloaded scripts as part of installation/update or add application dependencies implicitly.
- Provenance, script review and verification: [.agents/skills/unslop/UPSTREAM.md](.agents/skills/unslop/UPSTREAM.md).

## Software Factory v0.1 — role-based pilot

- Read [Software Factory v0.1](docs/development/software-factory/README.md) and [quick start](docs/development/software-factory/quick-start.md) for the next owner-approved functional task after both the preceding Studio PR and this documentation PR are merged. Roles are in .agents/roles/; use one explicit role per fresh context. If not assigned, clarify before acting as a delegated role. No assumption of automatic native agent discovery or permission enforcement.
- Orchestrator prepares the approved task packet and controls handoffs/checkpoints. Developer is the single code writer; independent QA derives scenarios before implementation, and QA/Reviewer inspect exact candidate SHA without Developer conversation. Use isolated test workspaces where possible. Security/Architecture is required for higher-risk tasks, Print-Tech only on approved print tasks.
- Preserve existing workbench protocol and four sequential Studio PRs; do not start Workspace or Reader early. Maximum two review-driven correction rounds; then BLOCKED/owner decision. Current-head CI, Preview, existing privacy/hosted restrictions and owner-only Merge remain mandatory. Workflow docs grant no new permissions or approvals for external effects, paid APIs, secrets, dependencies, CI or Production changes. Record evidence and cost/time; no fabricated test results.
