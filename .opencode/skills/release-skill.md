# Skill: Release (Pre-push Quality Gate)

## Trigger
Invoke after the Lead's compliance review and QA approval. Final gate before any push to GitHub.

## Scope
All files changed in the pending commit/PR.

## Input
- Approved changes from the Lead's compliance review
- QA test results
- CI pipeline status
- Release checklist (`.opencode/release-checklist.md`)

## Output
- Release decision: Approved for Push / Blocked
- Pre-push verification report
- Blocker details if rejected

## Pre-Push Verification Checklist

| Check | Description | Status |
|-------|-------------|--------|
| Tests pass | `npm test` (vitest) - all green | [ ] |
| Build passes | `npm run build` - no errors | [ ] |
| CI green | GitHub Actions workflow passing | [ ] |
| Commit message | Descriptive, milestone-referenced | [ ] |
| No `claude.md` | Confirmed absent | [ ] |
| Agent knowledge centralized | Everything agent-related is under `.opencode/` | [ ] |
| Milestone evidence | Relevant `milestones/*.md` updated with validation evidence / commands | [ ] |
| Traceability | One-branch-per-milestone respected; commit/PR refs recorded | [ ] |
| Security check | No secrets, risky inputs reviewed, prompt-injection considered for external content | [ ] |
| Packaging | `docker compose up --build` succeeds when runtime/deliverable changed | [ ] |
| Docs updated | PRD, ADRs, README/ROADMAP current with changes | [ ] |
| Agent chain complete | Lead structure+compliance review and required QA validation completed (per active roster) | [ ] |

## Conventions
- The Lead authorizes the push after this checklist passes
- If any check fails, the work returns to the implementer
- Release decisions are documented in git commit messages
- This is the final quality gate - no bypass

## Example
```
Input:  M2 Domain Core complete, Lead review and QA approved
Output: Release decision - Approved for Push
Verify:  All checklist items passed, git push authorized
```
