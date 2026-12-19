# Yours in Story

Personalized illustrated gift books. Initial market: Ukraine.

## Working agreement

- Explain decisions in Ukrainian; use English identifiers in code.
- Read `workbench/README.md`, `workbench/ACTIVE`, then the active session status.
- Use feature branches and Conventional Commits. Keep `main` and GitHub Pages stable.
- Update the active plan/status and documentation after meaningful changes.
- v0.5 is Foundation & Migration; auth, AI, payments, uploads and PDF are future scope.
- The owner must approve the desktop/mobile design before the complete landing UI is implemented.
- Do not merge or switch production hosting during this sprint.

## Engineering

- Next.js App Router, React, strict TypeScript, Tailwind, React Hook Form and Zod.
- Validate external input on the server and share schemas with the client.
- Keep database changes in SQL migrations. Keep provider code behind adapters.
- Store requests and consent atomically; enforce idempotency in PostgreSQL.
- Photos remain local object URLs; never serialize their contents or filenames.
- Keep privileged credentials server-only. Deny browser access to request tables.
- Never commit secrets or customer data; never log request payloads.
- Use synthetic data in tests and Preview. No paid services without owner agreement.
- Run lint, typecheck, unit/integration tests, build and browser tests before PR.

## Commands

Use Node 24 LTS and npm. `npm ci`, `npm run dev`, `npm run lint`,
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
