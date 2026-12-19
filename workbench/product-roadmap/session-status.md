# Session Status

- Workstream: product-roadmap
- Status: IN_PROGRESS
- Last Updated: 2026-12-20

## Progress

- Completed: v0.3 closed.
- Completed: v0.4 uses a separate `Заявки` sheet in the existing business-research spreadsheet.
- Completed: Canonical request columns and allowed statuses defined.
- Completed: Child photos are excluded from v0.4 storage.
- Completed: Google Apps Script receiver deployed and connected to the website.
- Resolved: Apps Script access changed to `Anyone` after the first live submission failed to reach the Sheet.
- Verified: Public health endpoint responds successfully.
- Verified: Direct text-only POST requests create correctly structured rows in `Заявки`.
- Verified: Synthetic rows `REQ-20260922-004530-D6D035` and `REQ-20260922-004601-1CE758` were created.
- Completed: Owner confirmed the final website submission appeared in both email and Google Sheets on 2026-12-19; baseline tagged v0.4.
- In progress: v0.5 Foundation & Migration, tracked in workbench/nextjs-foundation/. Temporary UI approved; Next.js/Supabase clients, explicit access migrations and existing Vercel project link prepared.
- Verified: Vercel project uses Next.js/Node 24 at root '.'. Public and server-key Supabase Auth health checks pass in Development/Preview; server key is now present.
- Verified: local lint/typecheck/build, 74 Vitest/PostgreSQL tests and 14 Playwright tests passed; temporary desktop/mobile screenshots inspected.
- Completed: temporary UI Preview is Ready; root/privacy/redirect/robots/disabled API HTTP checks passed. Link in nextjs-foundation session status.
- Completed: owner-approved two migrations applied after dry-run; CLI login/link works, migration history matches, all eight request-security checks pass in Development/Preview and public table access is denied.
- Pending: separately approve the prepared pre-existing auto-RLS function EXECUTE fix and Preview synthetic request/email test. Intake remains disabled. Main/GitHub Pages unchanged.
- Blockers: two advisor WARNs for pre-existing rls_auto_enable() privileges await scoped approval; GitHub Actions account billing lock requires owner action.

## NEXT STEP

Continue from workbench/nextjs-foundation/session-status.md.
