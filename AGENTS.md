# Yours in Story

Personalized illustrated gift books. Initial market: Ukraine.

## Working agreement

- Explain decisions in Ukrainian; use English identifiers in code.
- Read `workbench/README.md`, `workbench/ACTIVE`, then the active session status.
- Use feature branches and Conventional Commits. Keep `main` and GitHub Pages stable.
- Update the active plan/status and documentation after meaningful changes.
- v0.5 is Foundation & Migration; auth, AI, payments, uploads and PDF are future scope.
- Owner approved a temporary minimal editorial landing on 2026-12-20. No further design approval is needed for v0.5; final premium redesign is deferred.
- Do not merge or switch production hosting during this sprint.
- Use the existing Vercel `yours-in-story/yours-in-story-dev` and Supabase `uqdrvwcthcksoplqmdji` (Free, eu-central-1). Do not recreate projects, upgrade plans or deploy Production.
- Keep PR #1 Draft. GitHub Actions billing lock is handled by the owner; keep CI enabled and validate locally.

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
- Both foundation migrations were applied to the approved dev project on 2026-12-20; all eight request-security checks pass in Development/Preview. Intake is still disabled pending the synthetic end-to-end check.
- Owner approved and the CLI applied 20261219231519_restrict_auto_rls_execute.sql on 2026-12-20. Security Advisor has no WARN/ERROR findings; the existing auto-RLS trigger remains enabled.
- Owner explicitly deferred the hosted Preview synthetic request/email test on 2026-12-20. Do not run it or enable intake until the owner authorizes resuming it. Local mocked tests remain allowed.
- Preserve existing local environment values before pulls; .env.local and .vercel must stay ignored. Never log credential values.
- Do not inspect .env.local contents. Prefer runtime configuration via `vercel env run` for checks; the owner enters any missing secret directly in their environment.
- Before hosted schema/settings/function changes, show the exact change and wait for owner approval. Do not run db pull/repair/push or config push implicitly.
- Never commit secrets or customer data; never log request payloads.
- Use synthetic data in tests and Preview. No paid services without owner agreement.
- Run lint, typecheck, unit/integration tests, build and browser tests before PR.

## Commands

Use Node 24 LTS and npm. `npm ci`, `npm run dev`, `npm run lint`,
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
