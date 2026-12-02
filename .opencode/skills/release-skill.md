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
| Tests pass | `npm test` (vitest) ” all green | â˜ |
| Build passes | `npm run build` ” no errors | â˜ |
| CI green | GitHub Actions workflow passing | â˜ |
| Commit message | Descriptive, milestone-referenced | â˜ |
| No `claude.md` | Confirmed absent | â˜ |
| Agent knowledge centralized | Everything agent-related is under `.opencode/` | â˜ |
| Docs updated | PRD, ADRs current with changes | â˜ |
| Milestone tracked | GitHub Milestone updated | â˜ |
| Agent chain complete | Lead review complete and QA approved | â˜ |

## Conventions
- The Lead authorizes the push after this checklist passes
- If any check fails, the work returns to the implementer
- Release decisions are documented in git commit messages
- This is the final quality gate ” no bypass

## Example
```
Input:  M2 Domain Core complete, Lead review and QA approved
Output: Release decision ” Approved for Push
Verify:  All checklist items passed, git push authorized
```
