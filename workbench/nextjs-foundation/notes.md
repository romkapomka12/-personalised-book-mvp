# Decisions

- 2026-12-20: owner approved only the auto-RLS privilege fix and explicitly deferred the hosted synthetic Preview test. Generated migration with CLI (UTC version 20261219231519); because it sorts before legacy 12-digit 202612200002, used --include-all after dry-run confirmed only this file. Applied with --skip-vault. Do not rename applied versions. Advisor WARN/ERROR now empty, original event trigger enabled/attached, owner execution retained and browser execution denied. Removed superseded proposal. New local PostgreSQL test proves automatic RLS still works; 75 Vitest tests pass. No hosted test records/emails and no intake activation.

- 2026-12-20: owner approved both migrations; CLI login was found working, linked existing project, preflight/dry-run matched exact scope, then applied both with --skip-vault. Runtime security checks now pass in Development/Preview (8/8) and public table access is denied. CLI labels the main database branch "production"; this is the explicitly approved yours-in-story-dev project ref, not a Vercel Production deployment.
- 2026-12-20: security advisor found pre-existing public.rls_auto_enable() SECURITY DEFINER EXECUTE grants to anon/authenticated. Confirmed metadata only; no exploit tests or changes to that function. Prepared a separate proposal, not an active migration, pending approval. Intake stays disabled and no test data/email was created under the two-migration approval.

- 2026-12-20: owner returned false/false/false/false for the four read-only existence flags. The three intake tables and audit function are absent. Request scoped approval for the two already-reviewed/tested migrations; do not treat this diagnostic reply as permission to mutate hosted schema.

- 2026-12-20: owner added SUPABASE_SECRET_KEY. Both Vercel environments pass server-key Auth health, but audit RPC returns 404/PGRST202 and table sentinel probes return 404. Added only protocol status/code diagnostics; no provider error messages, customer rows or secrets. Requested read-only SQL existence flags before considering any hosted change.

- 2026-12-20: owner reports Supabase CLI login failure and only public Vercel variables visible. Ask for sanitized error and a new SUPABASE_SECRET_KEY rather than replacing either public variable. Never inspect .env.local or request credentials in chat.
- 2026-12-20: deployed temporary UI Preview with intake disabled. HTTP smoke checks passed; this is not evidence of hosted database writes or email receipt.

- Keep the legacy root HTML/CSS/JS intact while main serves GitHub Pages.
- Root Next.js application is developed only on the feature branch.
- Do not mark the sprint complete without approved UI, real Preview, database and email verification.
- Portable Node LTS avoids replacing a system-wide runtime used by other projects.
- Owner reviewed the initial mockups and requested changes; details pending. Do not implement the complete landing until revised mockup approval.
- Docker daemon is unavailable; actual migration tests run on PGlite embedded PostgreSQL. Hosted Supabase and true multi-connection deployment verification remain pending.
- Verification: clean npm ci, 57 Vitest/PostgreSQL checks and 12 Playwright desktop/mobile scenarios passed; build, lint and TypeScript passed.
- Local Git HTTPS cannot authenticate non-interactively. Connected GitHub can publish the branch/PR; do not request or expose tokens.
- Published draft PR #1. GitHub Actions run 50545238512 failed before runner startup: "The job was not started because your account is locked due to a billing issue." Local checks passed; remote CI is not verified. Do not repeatedly rerun until account state changes.
- Keep ESLint 9.39.5 to match the peer ranges of the plugins shipped by eslint-config-next 16.5.3. ESLint 10 ran locally but causes dependency peer overrides; revisit the lint stack once upstream plugins support it. npm marks ESLint 9 deprecated; this is a development-tool compatibility constraint, not a production dependency.
- 2026-12-20 owner approved a minimal temporary editorial UI, hosted dev DB and technical summaries. No further design approval is required for v0.5; separate approval is required before hosted schema/settings/function changes or migration history updates.
- Vercel CLI authenticated, existing project linked. Framework was Other/Node 26; changed existing project settings to Next.js/Node 24, root '.'; no Production deployment.
- Modern public variables verified through runtime, without exposing values. RATE_LIMIT_SECRET, FORMSPREE_ENDPOINT, REQUESTS_ENABLED=false and APP_ENV configured for Development/Preview. Runtime does not yet include SUPABASE_SECRET_KEY in either environment, despite an earlier owner readiness confirmation.
- Supabase CLI 3.7.0 installed as exact dev dependency. Existing migrations retained; local config.toml added. User performs supabase login; link and metadata inspection follow after confirmation. Do not run db pull/push/config push implicitly.
- Supabase plugin installed successfully for Codex with --target codex. MCP tools require agent restart and browser OAuth on first use; CLI can continue without restart.
- Runtime verifier consumes process.env via vercel env run. Obsolete helpers that parsed env files or mutated project env have been removed following the owner's no-env-file-inspection instruction. Backups remain ignored in .vercel.
