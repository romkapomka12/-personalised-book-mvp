# Changelog

- 2026-12-20: applied both owner-approved foundation migrations and the separately approved auto-RLS EXECUTE fix to hosted dev after dry-runs. Migration history matches; all eight request-security checks pass in Development/Preview and Security Advisor has no WARN/ERROR. Intake remains disabled; owner deferred the hosted request/email test.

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
- Hosted schema, runtime server key and access checks verified. Preview end-to-end request/email test remains deferred by owner; Production is not activated.

## 0.4.0 — Baseline confirmed 2026-12-19

- Static StoryHero, Formspree email and Apps Script/Google Sheets tracking.
- Owner confirmed website submission in both email and Google Sheets.
- Photos remain local. Historic commit: 27ed24f; tag: v0.4.
