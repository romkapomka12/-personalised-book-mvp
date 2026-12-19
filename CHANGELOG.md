# Changelog

- 2026-12-20: applied both owner-approved foundation migrations to hosted dev after dry-run; migration history matches and all eight request-security checks pass in Development/Preview. Intake remains disabled. Prepared an unapplied proposal for pre-existing auto-RLS function EXECUTE warnings.

## 0.5.0 — Unreleased

- Next.js, strict TypeScript, Tailwind, shared validation, guest request API.
- SQL: requests/consents transaction, idempotency, persistent rate limit, denied browser access.
- Server-side Formspree adapter with independent delivery state.
- Local React photo preview, privacy page and legacy URL redirect.
- Owner-approved minimal temporary landing; premium redesign deferred.
- Public Supabase browser/SSR clients, typed migration interfaces and safe environment validation.
- Explicit server grants, restrictive browser deny policies and server-only permission audit.
- Supabase CLI 3.7.0, local TOML configuration, Vercel link to existing Next.js/Node 24 project.
- Vitest/PostgreSQL/Playwright checks and GitHub Actions.
- Hosted schema verification, runtime server key and Preview end-to-end test remain pending; no hosted schema/config changes applied by this work segment.

## 0.4.0 — Baseline confirmed 2026-12-19

- Static StoryHero, Formspree email and Apps Script/Google Sheets tracking.
- Owner confirmed website submission in both email and Google Sheets.
- Photos remain local. Historic commit: 27ed24f; tag: v0.4.
