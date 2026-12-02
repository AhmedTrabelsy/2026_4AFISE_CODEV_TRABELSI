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

## Agent Team (see docs/agent-team.md)
| Agent | Scope |
|-------|-------|
| Lead | Overall coordination, architecture, repo integrity |
| Domain Agent | `/src/lib/simulation/` |
| Frontend Agent | `/src/components/`, `/src/app/` |
| QA Agent | Tests, CI, quality validation |
| Doc Agent | `/docs/`, `/rapport/`, `PRD.md` |

## Handoff Protocol
1. Agent completes task → commits with descriptive message
2. Agent notifies Lead → summarizes changes
3. Lead reviews against PRD/ADRs → merges or requests changes
4. QA Agent validates → runs tests, CI
5. Next agent starts → reads updated docs + last commit as fresh context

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
