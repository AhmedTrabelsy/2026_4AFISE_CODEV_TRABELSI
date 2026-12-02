# Graph Engineering — Task Dependency Network

**Project:** Terre & Troupeau  
**Source:** New AI-augmented SE (slide 5) — *"Graph engineering represents work as a network of tasks, dependencies, decisions, and agent interactions. This structure can enable parallel work and explicit coordination between steps."*

---

## Task Dependency Graph

```
M1: Foundation
  └─→ M2: Domain Core
        ├─→ M3: Simulation Logic
        │     ├─→ M4: Player Interaction
        │     │     └─→ M5: Gamification
        │     │           └─→ M6: Polish & Report
        │     └─→ QA Tests (parallel with M4)
        └─→ Frontend Scaffold (parallel with M2)
```

## Agent Interaction Graph

```
Lead Agent
  ├─→ Domain Agent  (simulation engine)
  ├─→ Frontend Agent (UI/Canvas)
  ├─→ QA Agent       (tests, CI)
  └─→ Doc Agent      (PRD, ADRs, rapport)

Domain Agent  ────┐
Frontend Agent ──┼─→ Lead Agent (review & merge)
QA Agent        ──┘
Doc Agent       ────┘
```

## Parallel Work Opportunities

| Can Run in Parallel | Reason |
|---------------------|--------|
| Domain Agent + Frontend Agent | Different file scopes (simulation vs components) |
| QA Agent + Domain Agent | Tests written for functions as they're implemented |
| Doc Agent + any agent | Docs updated independently after feature complete |

## Coordination Points (Handoffs)

| From | To | What | When |
|------|-----|------|------|
| Domain Agent | QA Agent | New simulation function ready for testing | After implementation |
| QA Agent | Lead | Test results (pass/fail) | After test run |
| Frontend Agent | Lead | UI changes ready for review | After implementation |
| Lead | All agents | Merge approved / changes requested | After review |
| Doc Agent | Lead | PRD/ADR updates | After architecture changes |

## Decision Points

| Decision | Who | When | Evidence Needed |
|----------|-----|------|-----------------|
| Tech stack | Lead | M1 | PRD requirements |
| Architecture pattern | Lead | M1 | Clean Architecture ADR |
| Score formulas | Domain Agent | M5 | Domain model validation |
| Milestone readiness | Lead | Each milestone | Tests + review + CI |
