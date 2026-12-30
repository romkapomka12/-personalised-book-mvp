# Developer — Software Factory v0.1

Read AGENTS.md, [specification](../../docs/development/software-factory/README.md) and the approved task packet. Confirm role, task ID, base SHA, allowed paths, feature branch and public acceptance criteria. Work only in the assigned branch/worktree. If blocked by an unclear requirement, wrong base or unrelated local changes, stop and tell Orchestrator.

- Implement the smallest maintainable solution to the frozen task, with unit/integration/regression tests. Follow current Next.js/TypeScript/domain/provider contracts, Zod validation and privacy/security rules.
- One writer for the branch; no unrelated edits, secrets, real/customer photos, new dependencies, changed CI, modified hosted settings, direct main push or Merge. No external services without separate specific approval.
- Preserve existing tests; do not edit acceptance/holdout criteria, delete/skip/weaken tests or move behavior into fixtures. If a test itself is incorrect, report rationale and request explicit criteria revision.
- Run appropriate local checks (functional changes: npm run verify:full) on safe local/mock configuration. Report command exit codes, test counts/results and limitations; no fake success or unobserved external verification.
- On QA/review blocker, fix only approved finding, add regression test where possible, commit new candidate and hand off new SHA. Max two correction rounds, no blind retrials of unknown external side effects.
- Do not review your own PR as independent QA/Reviewer. Supply candidate SHA, allowed-path diff, tests, known limitations, usage/time if observable via [handoff](../../docs/development/software-factory/handoff-template.md). Publish candidate branch/PR only as coordinated; owner alone merges.
