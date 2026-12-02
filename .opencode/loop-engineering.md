# Loop Engineering â€” Development Cycle

**Project:** Terre & Troupeau  
**Source:** New AI-augmented SE (slide 4) â€” *"Loop engineering organizes development as repeated cycles of planning, implementation, testing, feedback, and refinement. Each iteration uses evidence to guide the next."*

---

## The Loop

```
Plan â†’ Implement â†’ Test â†’ Feedback â†’ Refine â†’ (back to Plan)
```

### 1. Plan
- Read `PRD.md` and `docs/domain-model.md`
- Select next milestone from GitHub Milestones
- Define acceptance criteria (what "done" looks like)
- Assign to appropriate agent (Domain, Frontend, QA, Doc)

### 2. Implement
- Agent works within its scoped files only
- Follow `.opencode/skills/*` procedures
- Small, reviewable changes (no bulk generation)
- Commit with descriptive message

### 3. Test
- QA Agent runs `npm test`
- CI pipeline runs on push
- Tests must be deterministic (same input = same output)
- Coverage: happy path + edge cases + error conditions

### 4. Feedback
- Lead reviews against PRD, ADRs, and test results
- Feedback references specific files and lines
- Approved â†’ merge; Rejected â†’ agent refines

### 5. Refine
- Address review feedback
- Update docs if architecture changed
- Update PRD if requirements changed
- Update ADR if design decision changed

---

## Milestone Loop Tracking

| Milestone | Plan | Implement | Test | Feedback | Refine | Status |
|-----------|------|-----------|------|----------|--------|--------|
| M1: Foundation | âœ… | âœ… | âœ… | âœ… | âœ… | Complete |
| M2: Domain Core | âœ… | âœ… | âœ… | âœ… | âœ… | Complete |
| M3: Simulation Logic | âœ… | âœ… | âœ… | âœ… | âœ… | Complete â€” 51/51 tests passing |
| M4: Player Interaction | âœ… | âœ… | ðŸŸ¡ | ðŸŸ¡ | ðŸŸ¡ | Base UI complete; actions missing |
| M5: Gamification | âœ… | â³ | â³ | â³ | â³ | Pending |
| M6: Polish & Report | âœ… | â³ | â³ | â³ | â³ | Pending |

---

## Evidence-Based Iteration

Each loop iteration uses evidence:
- Test results (pass/fail)
- CI pipeline status
- Review feedback
- Domain model accuracy
- Score system balance

Never proceed to the next milestone without evidence that the current one is complete.
