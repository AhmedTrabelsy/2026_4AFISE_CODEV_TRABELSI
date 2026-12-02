# Agent Instructions — Terre & Troupeau

This file guides AI agents working on this repository. It is **not** `claude.md` — OpenCode is the designated co-development harness per the project énoncé.

## Project Identity
- **Name:** Terre & Troupeau — Regenerative Farm Steward
- **Subject:** Agriculture et élevage
- **Repo:** `2026_4AFISE_CODEV_TRABELSI`
- **Author:** Ahmed TRABELSI (solo)
- **Teacher access:** `manumoi` (read)

## Core Principles (from course documentation)

1. **Human–AI co-development** — AI is a collaborator, not a substitute. Human remains accountable for all decisions.
2. **Clean Architecture** — Dependencies point inward toward core business rules. Simulation layer (`/src/lib/simulation/`) has ZERO React/Canvas dependencies.
3. **Domain-Driven Development** — Software structured around agricultural domain concepts (fields, soil, crops, livestock, weather).
4. **SOLID principles** — Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.
5. **Spec-driven development** — PRD.md and docs/ guide implementation. Do not over-specify.
6. **TDD** — Tests written before or alongside implementation.
7. **Loop engineering** — Plan → Implement → Test → Feedback → Refine cycles.
8. **No slop** — Small, reviewable changes. Reject duplicated abstractions, speculative complexity, unreviewed bulk generation.
9. **Deterministic tests** — Same input = same output. No Math.random(), no Date.now() in simulation code.
10. **No `claude.md`** — Only OpenCode harness traces allowed. AGENTS.md is permitted for agent guidance.

## Repository Structure
```
/skills/              # Reusable agent skills (triggers, inputs, outputs, verification)
/docs/                # Durable project knowledge (PRD, domain model, ADRs, scoring, agent-team)
/rapport/             # Project report (PDF, 2-3 pages)
/src/lib/simulation/  # DOMAIN LAYER — pure TypeScript, testable
/src/components/      # PRESENTATION LAYER — React + Canvas
/src/app/             # ADAPTER LAYER — Next.js pages
.github/workflows/    # CI pipeline
```

## Agent Team (8 Agents — see docs/agent-team.md)
| # | Agent | Scope |
|---|-------|-------|
| 1 | Lead | Overall coordination, architecture, repo integrity, merge decisions |
| 2 | Domain Agent | `/src/lib/simulation/` — agronomic logic, deterministic simulation |
| 3 | Frontend Agent | `/src/components/`, `/src/app/` — React, Canvas, UI |
| 4 | QA Agent | Tests, CI, determinism, quality validation |
| 5 | Doc Agent | `/docs/`, `/rapport/`, `PRD.md` — documentation & reports |
| 6 | Compliance Agent | Good practices: PRD/ADR alignment, SOLID, no slop, no `claude.md` |
| 7 | Code Structure Agent | Layer boundaries, import rules, naming, deep module interfaces |
| 8 | Release Agent | Pre-push quality gate — final approval before push |

## Handoff Protocol (8-Agent Chain)
```
Implementer (Domain/Frontend) → Code Structure → QA → Compliance → Release → Lead → Merge
```

1. **Domain/Frontend Agent** implements feature → commits with descriptive message
2. **Code Structure Agent** reviews file organization, layer boundaries, imports → approves or requests changes
3. **QA Agent** writes/runs tests, validates CI → approves or requests changes
4. **Compliance Agent** checks documentation adherence, SOLID, no slop, no `claude.md` → approves or requests changes
5. **Release Agent** runs final pre-push checks (tests green, CI passing) → approves or blocks push
6. **Lead** reviews the full chain, makes merge decision → merges or requests changes
7. Next agent starts → reads updated docs + last commit as fresh context

## Context Management (Anti-Context-Rot)
- New session per milestone; rebuild context from docs + last commit
- Durable knowledge in markdown (PRD.md, docs/*, skills/*, AGENTS.md)
- Partition contexts across agents — no agent edits another's scope without Lead approval
- Checkpoint via git commits at each milestone

## Forbidden
- `claude.md` or any other AI harness trace file
- Unreviewed bulk code generation
- Math.random() or Date.now() in simulation engine
- React/Canvas imports in `/src/lib/simulation/`
- Speculative complexity or duplicated abstractions
