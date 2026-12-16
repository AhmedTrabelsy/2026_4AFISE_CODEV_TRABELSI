# Skill: Compliance (Good Practices)

## Trigger
Invoke after implementation and QA, before the final merge/push decision. Verifies that the work adheres to course documentation, PRD/ADRs, and repository standards.

## Scope
Files: `PRD.md`, `docs/*`, `.opencode/*`, `milestones/*`, plus a cross-cutting review of all changed files.

## Input
- Completed feature branch or commit
- Related PRD requirements and acceptance criteria
- Related ADRs
- QA test results / command evidence

## Output
- Compliance report: Approved / Changes Requested / Rejected
- Specific feedback referencing PRD, ADRs, or documentation violations
- Checklist of verification items

## Verification Checklist

| Check | Description | Status |
|-------|-------------|--------|
| PRD alignment | Feature matches PRD requirements / acceptance criteria | [ ] |
| ADR compliance | Architecture decisions followed | [ ] |
| SOLID principles | SRP, OCP, LSP, ISP, DIP respected | [ ] |
| Clean Architecture | Dependencies point inward; domain layer independent | [ ] |
| Domain-Driven | Code structured around domain concepts | [ ] |
| No slop | No duplicated abstractions, speculative complexity, unreviewed bulk | [ ] |
| No `claude.md` | Only OpenCode harness traces allowed | [ ] |
| Agent knowledge centralized | Agent instructions, team, process, and skills live under `.opencode/` | [ ] |
| Milestone traceability | `milestones/` exists, one file per milestone, one-branch-per-milestone respected | [ ] |
| Security basics | No secrets committed; untrusted input validated; prompt-injection risk considered | [ ] |
| Spec acceptance evidence | PRD/domain acceptance criteria mapped to implementation/tests | [ ] |
| Deterministic | No Math.random(), no Date.now() in simulation | [ ] |
| Deep module | Simple interface, hidden complexity | [ ] |
| Orthogonality | Changes in one concern don't affect others | [ ] |
| Context rot avoided | Durable docs updated, not conversation history | [ ] |

## Conventions
- Reference specific lines and files in feedback
- Do not approve code you cannot explain
- Reject code with documentation gaps
- This is a systematic check performed by the Lead or a delegated reviewer; it does not replace human accountability

## Example
```
Input:  New crop variety added to simulation
Output: Compliance report - ADR-009 followed, no claude.md, SOLID respected
Verify: All checkboxes passed, QA and Lead notified
```
