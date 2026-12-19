# Decisions

- Keep the legacy root HTML/CSS/JS intact while main serves GitHub Pages.
- Root Next.js application is developed only on the feature branch.
- Do not mark the sprint complete without approved UI, real Preview, database and email verification.
- Portable Node LTS avoids replacing a system-wide runtime used by other projects.
- Owner reviewed the initial mockups and requested changes; details pending. Do not implement the complete landing until revised mockup approval.
- Docker daemon is unavailable; actual migration tests run on PGlite embedded PostgreSQL. Hosted Supabase and true multi-connection deployment verification remain pending.
- Verification: clean npm ci, 57 Vitest/PostgreSQL checks and 12 Playwright desktop/mobile scenarios passed; build, lint and TypeScript passed.
- Local Git HTTPS cannot authenticate non-interactively. Connected GitHub can publish the branch/PR; do not request or expose tokens.
