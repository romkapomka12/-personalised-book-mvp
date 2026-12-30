# Backlog

## Editorial follow-up — non-blocking for Studio PR 2

Status: Deferred editorial pass. Current PR #5 templates approved for the demo.

- More natural dialogue punctuation and unambiguous speaker attribution.
- More emotional endings and balance of contributions across multiple heroes.
- Future modes: “Main hero and friends” and “Shared adventure”. These modes are not part of current Wizard/domain contracts and require separate product approval.

## Development / Staging / Production Environment Separation

Status: **Backlog / Deferred** by owner decision.

Priority: **Before real customer data, commercial launch and live payments.** This is a future plan, not the current deployment configuration.

| Environment | Planned configuration |
| --- | --- |
| Development | Local development, feature branches, temporary Vercel Previews, Mock AI Provider, local test data |
| Staging | Persistent develop branch and protected Vercel Preview, separate environment variables, existing Supabase development database, synthetic data, future test payment integrations |
| Production | main, Vercel Production, separate Supabase Production database and secrets, future real customer data, controlled payment activation |

Related deferred tasks:

- Branch protection rules and required status checks.
- CI coverage for develop and main.
- Deployment protection and release promotion workflow.
- Database isolation and rollback procedure.
- Future custom domain.
- Review hosting/provider plans and commercial terms before launch.
- Final GitHub Pages shutdown after a separate owner decision.

No implementation is authorized by this backlog: do not create develop, change ci.yml/vercel.json/repository or Vercel settings, add Supabase projects, change secrets or enable intake.

## Current development process

main is stable and automatically deploys to Vercel Production after owner-approved Merge. Branches start from updated main: feat/* for features, fix/* for corrections, docs/* for documentation, chore/* for infrastructure.

Implement the agreed scope, run applicable local checks (`npm run verify:full` for functional changes), open a PR into main, require successful current-head GitHub Actions and Vercel Preview, obtain owner review/Merge, then verify automatic Production. No automatic Merge or release promotion is configured by this document.
