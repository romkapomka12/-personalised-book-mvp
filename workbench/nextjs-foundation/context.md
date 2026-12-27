# Context

- Externally managed DEV-only health monitoring was reported by the owner on 2026-12-26: pg_cron, yis_ops, yis_ops.dev_health, yis_ops.check_dev_health(), job yis-dev-health (17 */6 * * *, UTC). Installed via SQL Editor, outside application migrations. Do not delete/recreate/modify without explicit approval; do not propagate the job to Production. Canonical inventory: docs/infrastructure/supabase-dev.md.

- Approved sprint: v0.5 Foundation & Migration.
- Brand: Yours in Story. Ukrainian UI; Ukrainian/English book language.
- Owner approved a minimal temporary editorial landing on 2026-12-20. Final branded redesign is deferred; no further design approval needed for v0.5.
- Guest text-only requests; no auth, uploads, AI, payments or PDF.
- Supabase is authoritative; Formspree is a temporary notification provider.
- Existing public repository stays unchanged in visibility/name; feature branch only.
- Finish with PR and verified Vercel Preview, without production cutover.
- Owner confirmed v0.4 website -> email + Google Sheets end-to-end success on 2026-12-19.
- Existing Vercel yours-in-story/yours-in-story-dev is locally linked; Next.js, root '.', Node 24.x. Supabase uqdrvwcthcksoplqmdji is the hosted Free dev project in eu-central-1.
- Owner chose hosted dev DB, is comfortable with code, and requires separate approval before hosted schema/settings/function mutations. Do not inspect env files; use runtime configuration.
