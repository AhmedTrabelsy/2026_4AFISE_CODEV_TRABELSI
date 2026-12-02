# Skill: Release (Pre-push Quality Gate)

## Trigger
Invoke after Compliance Agent approves. Final gatekeeper before any push to GitHub.

## Scope
All files changed in the pending commit/PR

## Input
- Approved changes from Compliance Agent
- QA test results
- CI pipeline status
- Release checklist (`docs/release-checklist.md`)

## Output
- Release decision: Approved for Push / Blocked
- Pre-push verification report
- Blocker details if rejected

## Pre-Push Verification Checklist

| Check | Description | Status |
|-------|-------------|--------|
| Tests pass | `npm test` (vitest) — all green | ☐ |
| Build passes | `npm run build` — no errors | ☐ |
| CI green | GitHub Actions workflow passing | ☐ |
| Commit message | Descriptive, milestone-referenced | ☐ |
| No `claude.md` | Confirmed absent | ☐ |
| Docs updated | PRD, ADRs current with changes | ☐ |
| Milestone tracked | GitHub Milestone updated | ☐ |
| Agent chain complete | All 5 preceding agents approved | ☐ |

## Conventions
- Only the Release Agent can authorize a push
- If any check fails, the work returns to the implementer
- Release decisions are documented in git commit messages
- This is the final quality gate — no bypass

## Example
```
Input:  M2 Domain Core complete, all agents approved
Output: Release decision — Approved for Push
Verify:  All 8 checklist items passed, git push authorized
```
