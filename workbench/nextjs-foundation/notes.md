# Decisions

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
