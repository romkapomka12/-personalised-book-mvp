# v0.5.1 — Release closure

## Verified release state — 2026-12-27

- PR #1 merged: `7c128a117ad876b157642d92a4dd709b30bacac2` (Foundation & Migration).
- PR #2 merged: `d9bdd7a5851ec18391505d92ada2a9474bdc1172` (stabilization).
- PR #3 merged: `7ca8d0554442f9b0df8a87df192cffcd6e142b75` (automatic Production deployment fix).
- PR #3 removed the `git.deploymentEnabled.main=false` override. This closure task changes neither `vercel.json` nor CI/settings.
- [Pre-merge CI 52152505881](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52152505881): SUCCESS at `e526bf8ca551049c6cd8370684b6f9d1cc48573b`.
- [Main CI 52152668244](https://github.com/romkapomka12/-personalised-book-mvp/actions/runs/52152668244): SUCCESS at the final release SHA `7ca8d0554442f9b0df8a87df192cffcd6e142b75`.
- Vercel automatically created Ready Production `dpl_CcD9uPtJtgykDTzTqcc3UWQcQhqY` from main at that exact SHA. Public URL: https://project-zuadn.vercel.app . Previous Production `dpl_4bGMH2vWqqRqjh7Zm21U7BoUmjaE` remains present. No manual deployment/deletion in this task.
- Owner confirmed Current alias, homepage 200 and API 503. Agent independently verified deployment Git source/Ready status and repeated the disabled API/public-page check. Intake remains disabled.
- Prior local verification: lint/typecheck/build, 103 unit/PostgreSQL tests, 14 browser tests; 12 local client artifacts without sensitive matches. Migration-specific PostgreSQL tests 18/18. Prior final stabilization head `1cfca59` also passed remote run 52110166162 and protected Preview checks.
- DEV Supabase migration history 4/4, Development/Preview access audits 8/8, Security Advisor no WARN/ERROR: verified in the [migration report](notification-migration-verification.md). No hosted database changes or new requests/email during release closure. DEV health objects remain protected.
- Application/package/lock version remains **0.5.1**. No paid AI API or Production Supabase project has been introduced. The existing Supabase project is DEV only; no real-customer intake is authorized.
- Vercel Production is now the main hosting destination. GitHub Pages is legacy, not the primary hosting; no Pages settings were changed or disabled.

## Git synchronization and tags

Local main was fast-forwarded without reset to `origin/main`, both `7ca8d0554442f9b0df8a87df192cffcd6e142b75`. Existing branches, archives, ignored environment files and owner attachments were preserved.

| Annotated tag | Approved commit |
| --- | --- |
| v0.4 — StoryHero Legacy | `27ed24f40342cca4ecd60a44ff2cf3f6c119fa75` |
| v0.5.0 — Foundation & Migration | `7c128a117ad876b157642d92a4dd709b30bacac2` |
| v0.5.1 — Stabilization & Release | `7ca8d0554442f9b0df8a87df192cffcd6e142b75` |

All three commits exist in the verified ancestry. Existing local v0.4 was retained; v0.5.0/v0.5.1 were created as annotated tags. Remote tags were absent initially; native push was blocked by missing Git credentials. The owner subsequently configured sign-in. Agent rechecked all three remote annotated tags and their dereferenced commit SHA values against the table above: exact match. Repeating the explicit three-tag push succeeded with `Everything up-to-date`; no tag was overwritten. **Publication verified.** [GitHub Tags](https://github.com/romkapomka12/-personalised-book-mvp/tags). No GitHub Releases created, no forced updates.

## Resolved incidents and remaining limitations

- Billing prevented earlier CI runners from starting; owner restored payment and current CI is green. Earlier failures remain in the stabilization history.
- Production stayed at old 4137684 because automatic main deployment was explicitly disabled in vercel.json. PR #3 removed that override; automatic main deployment is now verified.
- Historical notification `failed` despite actual inbox receipt led to accepted/failed/unknown classification and the approved fourth DEV migration. The precise old transport cause and full historical runtime-log audit remain unproven. No email retry was used to manufacture evidence.
- Legacy Pages returned 404 in earlier probes. This does not prevent the now-verified Vercel Production release; final Pages retirement is deferred to a separate owner decision.
- Release functionality and approved tag publication are complete. Documentation PR #4 still needs owner review/Merge; the agent does not merge it.

## Next sprint

Only inventory existing [Story Engine materials](../product/story-engine-inventory.md). Architecture review and a new technical task must precede v0.6 implementation. Environment separation and launch safeguards are [deferred backlog](../product/backlog.md); no develop branch or new services are created now.
