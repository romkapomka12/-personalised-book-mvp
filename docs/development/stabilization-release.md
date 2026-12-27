# v0.5.1 — Stabilization & Release

> Release closure supersedes pending-review/deployment statements below: owner merged PR #2 and #3; main 7ca8d0554442f9b0df8a87df192cffcd6e142b75 has successful CI and automatic Ready Vercel Production. Existing old Production preserved. Intake false. [Final release record and tag publication status](release-closure.md). Earlier sections retain incident history.


2026-12-27: PR #1 merged by owner at `7c128a117ad876b157642d92a4dd709b30bacac2` (11:16:41 UTC). Tested foundation head: `4efd7c64de1cf728b246e0a48a0a141b80bbaa34`. New branch `fix/v0.5.1-stabilization` starts at origin/main. Missing local commits 6489fa0/a607770/1d5f184 were cherry-picked in dependency order (new local identities 957e5d0/c492158/5b222ab); no reset, force push, old-branch deletion or duplicated app code.

## Final DEV migration checkpoint

2026-12-27: owner separately approved and agent applied only `20261227112303_notification_outcomes.sql` after project/history/data/rights checks and an exact dry-run. **Four local/remote versions match**, Development/Preview audits **8/8**, Security Advisor **no WARN/ERROR**. accepted/unknown/legacy sent supported; original RLS/policies/function ACL and DEV health infrastructure preserved. Intake false; no requests or email sent. [Detailed evidence and recovery plan](notification-migration-verification.md).

PR #2 will be marked Ready for Review after successful current-head CI and protected Preview verification. Final SHA and URLs are recorded in the PR/final report. Owner performs review/Merge and checks main CI/automatic Production; agent waits for the next task before syncing main or creating the Story Engine branch. The earlier Draft/pending-migration descriptions below are historical checkpoints.

## Results and limits

Current CI status (2026-12-27): **billing blocker resolved** by the owner. GitHub API confirms [run 52103388137](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52103388137), attempt 2, SUCCESS on `4c2493b9f4405f13c8395afdcd1e70aeaaa74668`; successful job `161118789658` includes npm ci, lint, typecheck, unit/integration, build and Playwright. The earlier failures below are historical. Required process: green Application checks on the current PR head, plus local verify:full; no CI alternative or migration of tests to Vercel.

Workflow update: pull_request base main, push main, workflow_dispatch; concurrency groups by workflow plus PR number/ref with cancel-in-progress. Contents permission stays read-only and the entire job/check set is preserved. A fresh run after publication must pass before merge; current evidence belongs in PR #2 checks and the final report. Manual dispatch and push-main triggers can only be exercised after this configuration reaches main; no merge performed by this task.

Verified after publication: [run 52107677940](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52107677940), job `161123141098`, **SUCCESS** on updated-workflow commit `c0716d79504cba5d05b35ecb52f84096f5bf6332`; all checks passed. Local verify:full repeated successfully (103 tests, 14 browser tests, lint/typecheck/build/client audit). [Its Preview](https://yours-in-story-ddcwxzb8i-yours-in-story.vercel.app) Ready, root 200/API 503/noindex, eight referenced JS files without detected sensitive values. Final checkpoint-only commits do not change application/workflow; nevertheless their own current-head CI must also be green before merge and is linked from PR #2/final report.

The previous one-operation [hosted test](hosted-verification.md) proved actual inbox receipt. No additional emails, requests, hosted data deletion or settings changes in v0.5.1. Historical transport cause is unproven; the broader misclassification is fixed locally. [Outcome contract](../architecture/notification-outcomes.md), [local testing](testing.md).

`package.json` and lockfile version are 0.5.1. No new dependencies. The only vendored skill adjustment removes an unused import, with attribution/hash provenance preserved; no design review, helper execution or redesign.

## Read-only infrastructure checkpoint

- Vercel project remains `yours-in-story/yours-in-story-dev`, Next.js/Node 24, root repository; production branch main. No settings changed.
- Existing **Production** `dpl_4bGMH2vWqqRqjh7Zm21U7BoUmjaE` is Ready at old `4137684899c7125071739a37ae5b42387cdd301d`, created before the current PR merge. There is no new Production at merge SHA in the inspected list. [Immutable URL](https://yours-in-story-djjkmrmx0-yours-in-story.vercel.app), alias [project-zuadn.vercel.app](https://project-zuadn.vercel.app). We did not create, promote, delete or reconfigure it. Existing target is not evidence that the new main commit has deployed.
- Project Production has no application env entries. Existing Production snapshot lists no Supabase URL/publishable/secret key; therefore no configured DEV database connection was found. Do not add one without approval. Protected root 200, API 503, noindex; eight root-referenced JS files scanned without detected server credentials/markers. This is bounded artifact evidence, not proof about every possible historical deployment.
- Foundation **Preview** [22kt9pkvg](https://yours-in-story-22kt9pkvg-yours-in-story.vercel.app) at 4efd7c6 remains available/protected: root 200, API 503, noindex, eight root-referenced JS files without detected server secrets. New stabilization Preview will be documented after PR publication/build.
- Stabilization [Draft PR #2](https://github.com/romkapomka12/-personalised-book-mvp/pull/2) published with application commit `c80348927e91cdb522ff63ed844254322f76fe49`; [Preview](https://yours-in-story-hrf0td792-yours-in-story.vercel.app) is Ready, root 200/API 503/noindex, eight referenced JS files without detected server secrets. Original local history is preserved in archive/v051-local-tested. Publication used the connector after native push authentication failed; remote application tree matches tested local tree `4cfc2fdc422790bfe168f50378f47e003169d7f5` exactly.
- Historical: PR #2 run `52102870568` failed with no job steps before the owner's billing fix. Superseded by the verified successful run above; not an active blocker. Final checkpoint-only commits retain the same tested application; the PR/final report records the current release candidate SHA.
- Development/Preview configured names: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, RATE_LIMIT_SECRET, FORMSPREE_ENDPOINT, REQUESTS_ENABLED, APP_ENV. Shared flags false. No values/secrets printed or env files inspected.
- Supabase `uqdrvwcthcksoplqmdji`: four approved migration versions now hosted, including `20261227112303`. Runtime Auth/access audits pass 8/8 in both environments, browser access denied. CLI history independently matches all four versions; yis_ops/cron unchanged. See final migration evidence above.
- Historical: run 50553030771 attempt 2 failed before steps during the billing incident. Owner resolved payment and CI now succeeds; no paid alternative CI, global Actions changes or workflow deletion/disablement. GitHub Pages configuration is unchanged.

## After the next owner-approved merge

Owner confirmed Vercel Production Branch main, Current deployment `4137684` and domain `project-zuadn.vercel.app`. Preserve that deployment; do not delete it. After the next merge, obtain the exact main merge SHA and read Vercel's deployment list/details: verify an automatically created Production has that Git source SHA, successful build and the expected domain. Then verify root availability, disabled API 503 and safe configuration without exposing values or adding DEV credentials to Production.

If no automatic Production appears, investigate read-only: Git integration/status on that merge, production-branch matching, deployment errors, ignored-build rules and webhook/integration delivery evidence where accessible. Record the actual cause or precise missing evidence. Do not promote/redeploy manually, modify settings, add secrets, delete Current or enable intake to compensate. A future automatic deployment is **not verified yet** because PR #2 has not been merged. GitHub Actions serves CI, Vercel deployments, Supabase data and VS Code local development.

## Tag proposal — do not execute yet

| Tag | Exact proposed target | Gate |
| --- | --- | --- |
| v0.4 | `27ed24f40342cca4ecd60a44ff2cf3f6c119fa75` | Existing local annotated tag already resolves here; annotation object is `95b3a5c1b78c146f6316dddc7801c055f205eb71`. Verify remote tag absence/presence before any separate publication approval; do not recreate |
| v0.5.0 | `7c128a117ad876b157642d92a4dd709b30bacac2` | Owner's merged foundation; application matches tested 4efd7c6. Historical log limits retained; CI billing resolved. Separate tag approval |
| v0.5.1 | Application candidate `c80348927e91cdb522ff63ed844254322f76fe49`; final checkpoint-inclusive PR head stated in PR/final report | Candidate only until review and explicit release approval; if targeting a later merge commit, obtain and verify its actual SHA instead of predicting it |

No tags created/published by this sprint. A future merge SHA cannot be supplied as a verified fact before that merge exists. Review exact candidate SHA and tree; never move an existing release tag implicitly.

## Remaining release gates

Final external availability probe: `https://romkapomka12.github.io/-personalised-book-mvp/` returned **HTTP 404** on 2026-12-27. This is the canonical historical Pages URL from the repository workbench, not a newly invented address. Pages configuration/files were not changed in this sprint; the cause is not established. Preserve the owner's no-Pages-changes restriction and report this as an additional release/availability blocker for owner investigation. Old successful deploy runs are not evidence of current availability. Vercel Production target remains the same old deployment; no production promotion occurred.

`npm run verify:full` passed: lint with no warnings, typecheck, 103 unit/PostgreSQL tests, production build, 12 client artifacts with zero sensitive matches, 14 desktop/mobile Playwright tests. The latest tested application has no new dependencies; package/lock/root versions all 0.5.1. `git diff 4efd7c6 origin/main` is empty, confirming the merged foundation tree matches the hosted-tested tree. `git ls-remote --tags origin` returned no remote tags at this checkpoint.

Local verification, successful current-head remote CI and reviewable PR are the current scope. Billing is closed as a blocker. The approved DEV migration and access verification are complete; any intake activation still needs separate authorization. Production intake stays disabled. Historical runtime-log audit cannot be reconstructed by local tests. Story Engine follows in its own branch with Mock Provider after stabilization review; no AI spend needed. A code merge with intake disabled does not authorize schema deployment, release tags or customer intake.
