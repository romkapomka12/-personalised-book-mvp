# Task packet — template (copy into active workbench)

- Task ID / issue / PR:
- Title:
- Owner approval reference (scope, date):
- Spec revision / frozen acceptance revision:
- Base SHA / branch:
- Candidate head SHA (initially pending):
- Risk R0/R1/R2/R3 and why:
- Task state (see README):
- Current Workbench status:
- Role assignments (session ID/model if known; owner is coordinator if manual):
- Allowed write paths:
- Explicit non-goals / forbidden paths:
- External permissions: none unless precise owner approval + recovery plan recorded
- AI budget: existing allowance only by default; extra cash cap, if separately approved:
- Time/attempt limits; fix rounds used 0/2:

## Requirements and acceptance criteria

| ID | Given / When / Then observable behavior | Verification method | Required? |
| --- | --- | --- | --- |
| AC-01 | | | yes |

## Independent QA plan (record before implementation)

| Scenario ID / AC | Preconditions / procedure | Expected result | Evidence type |
| --- | --- | --- | --- |

List negative cases, boundaries, regressions, safety invariants. Record plan revision; changes need explicit approval/reason and invalidate affected evidence. Do not put hidden holdout scenarios in public repo.

## Handoff receipts

| Role | Artifact / reference | Tested SHA | Verdict | Attempt | Time/usage if available |
| --- | --- | --- | --- | --- | --- |

## Release gate

- [ ] Current head diff limited to approved scope
- [ ] Required acceptance results, independent review and specialist results at same candidate SHA
- [ ] Local checks appropriate to scope: functional verify:full; docs diff/link/content review
- [ ] GitHub Application checks SUCCESS on current head
- [ ] Vercel Preview on current head; expected safe gates and privacy
- [ ] No unresolved blockers or unapproved external actions
- [ ] Owner decision recorded (agent does not merge)
- [ ] Post-Merge main CI / Production verification by actual resulting SHA

## NEXT STEP

One concrete next action, including unblock action if blocked.
