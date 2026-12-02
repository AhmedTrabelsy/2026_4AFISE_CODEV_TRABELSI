# Skill: Code Review

## Trigger
Invoke when any agent-generated code is ready for merge into main.

## Scope
All files changed in a pending commit/PR.

## Input
- Diff of changes
- Related PRD requirements
- Related ADRs
- Related tests

## Output
- Approved / Changes Requested / Rejected
- Specific feedback referencing PRD, ADRs, or test failures
- Checklist of verification items

## Verification
- [ ] Code matches PRD requirements
- [ ] Code follows ADR conventions (Clean Architecture, layer boundaries)
- [ ] Tests exist and pass for new functionality
- [ ] No `claude.md` or other AI harness traces
- [ ] No unreviewed bulk generation (small, reviewable changes)
- [ ] Deterministic behavior (no Math.random, no Date.now in simulation)
- [ ] Types are correct (TypeScript strict)

## Conventions
- Review as the human Lead, not as an automated check
- Reference specific lines and files in feedback
- Do not approve code you cannot explain
- Reject code with duplicated abstractions or speculative complexity (avoid slop)
