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
5. **Spec-driven development** — `PRD.md` and `/docs/` guide product/domain implementation; `.opencode/` guides agent work. Do not over-specify.
6. **TDD** — Tests written before or alongside implementation.
7. **Loop engineering** — Plan → Implement → Test → Feedback → Refine cycles.
8. **No slop** — Small, reviewable changes. Reject duplicated abstractions, speculative complexity, unreviewed bulk generation.
9. **Deterministic tests** — Same input = same output. No Math.random(), no Date.now() in simulation code.
10. **No `claude.md`** — Only OpenCode harness traces allowed. AGENTS.md is permitted for agent guidance.

## Repository Structure
```
/.opencode/             # EVERYTHING AGENT-RELATED (instructions, team, skills, process)
/docs/                # Domain & architecture docs (domain model, ADRs, scoring)
/rapport/             # Project report (PDF, 2-3 pages)
/src/lib/simulation/  # DOMAIN LAYER — pure TypeScript, testable
/src/components/      # PRESENTATION LAYER — React + Canvas
/src/app/             # ADAPTER LAYER — Next.js pages
.github/workflows/    # CI pipeline
```

## Agent Team (Real Spawned Agents Only — see .opencode/agent-team.md)
| # | Agent | Scope | Status |
|---|-------|-------|--------|
| 1 | Lead | Overall coordination, architecture, repo integrity, merge decisions | Active |
| 2 | Domain Agent | `/src/lib/simulation/` — agronomic logic, deterministic simulation | Completed M2 |
| 3 | Frontend Agent | `/src/components/`, `/src/app/` — React, Canvas, UI | Completed |
| 4 | QA Agent | Tests, CI, determinism, quality validation | Completed |
| 5 | Doc Agent | `/docs/`, `/rapport/`, `PRD.md` — documentation & reports | Completed |

> **Note:** The Code Structure Agent has been **fired** (2026-12-02) because it failed to expose the real structural mistake: agent skills and process docs were split between root `skills/` and `docs/` instead of a single `.opencode/` folder. All agent knowledge is now centralized in `.opencode/`. Compliance and Release were documentation-only roles, never spawned; their procedures remain reusable skills under `.opencode/skills/` and are executed by the Lead. Only real, spawned agents belong in the active roster.

## Handoff Protocol (Active)
```
Implementer → Lead review (includes structure + compliance checks) → Merge
```

1. **Domain/Frontend Agent** implements feature → commits with descriptive message
2. **Lead** reviews code structure, layer boundaries, imports, PRD/ADR alignment, no slop, no `claude.md`
3. **QA Agent** writes/runs tests, validates CI → approves or requests changes
4. **Lead** makes merge decision → merges or requests changes
5. Next agent starts → reads updated docs + last commit as fresh context

## Context Management (Anti-Context-Rot)
- New session per milestone; rebuild context from docs + last commit
- Durable knowledge in markdown (`PRD.md`, `docs/*` for product/domain, `.opencode/*` for agent work)
- Partition contexts across agents — no agent edits another's scope without Lead approval
- Checkpoint via git commits at each milestone

## Forbidden
- `claude.md` or any other AI harness trace file
- Unreviewed bulk code generation
- Math.random() or Date.now() in simulation engine
- React/Canvas imports in `/src/lib/simulation/`
- Speculative complexity or duplicated abstractions
