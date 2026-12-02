# Agent Instructions â€” Terre & Troupeau

This file guides AI agents working on this repository. It is **not** `claude.md` â€” OpenCode is the designated co-development harness per the project Ã©noncÃ©.

## Project Identity
- **Name:** Terre & Troupeau â€” Regenerative Farm Steward
- **Subject:** Agriculture et Ã©levage
- **Repo:** `2026_4AFISE_CODEV_TRABELSI`
- **Author:** Ahmed TRABELSI (solo)
- **Teacher access:** `manumoi` (read)

## Core Principles (from course documentation)

1. **Humanâ€“AI co-development** â€” AI is a collaborator, not a substitute. Human remains accountable for all decisions.
2. **Clean Architecture** â€” Dependencies point inward toward core business rules. Simulation layer (`/src/lib/simulation/`) has ZERO React/Canvas dependencies.
3. **Domain-Driven Development** â€” Software structured around agricultural domain concepts (fields, soil, crops, livestock, weather).
4. **SOLID principles** â€” Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.
5. **Spec-driven development** â€” `PRD.md` and `/docs/` guide product/domain implementation; `.opencode/` guides agent work. Do not over-specify.
6. **TDD** â€” Tests written before or alongside implementation.
7. **Loop engineering** â€” Plan â†’ Implement â†’ Test â†’ Feedback â†’ Refine cycles.
8. **No slop** â€” Small, reviewable changes. Reject duplicated abstractions, speculative complexity, unreviewed bulk generation.
9. **Deterministic tests** â€” Same input = same output. No Math.random(), no Date.now() in simulation code.
10. **No `claude.md`** â€” Only OpenCode harness traces allowed. AGENTS.md is permitted for agent guidance.

## Repository Structure
```
/.opencode/             # EVERYTHING AGENT-RELATED (instructions, team, skills, process)
/docs/                # Domain & architecture docs (domain model, ADRs, scoring)
/rapport/             # Project report (PDF, 2-3 pages)
/src/lib/simulation/  # DOMAIN LAYER â€” pure TypeScript, testable
/src/components/      # PRESENTATION LAYER â€” React + Canvas
/src/app/             # ADAPTER LAYER â€” Next.js pages
.github/workflows/    # CI pipeline
```

## Agent Team (Real Spawned Agents Only â€” see .opencode/agent-team.md)
| # | Agent | Scope | Status |
|---|-------|-------|--------|
| 1 | Lead | Overall coordination, architecture, repo integrity, merge decisions | Active |
| 2 | Domain Agent | `/src/lib/simulation/` â€” agronomic logic, deterministic simulation | Completed M2 |
| 3 | Frontend Agent | `/src/components/`, `/src/app/` â€” React, Canvas, UI | Completed |
| 4 | QA Agent | Tests, CI, determinism, quality validation | Completed |
| 5 | Doc Agent | `/docs/`, `/rapport/`, `PRD.md` â€” documentation & reports | Completed |

> **Note:** The Code Structure Agent has been **fired** (2026-12-02) because it failed to expose the real structural mistake: agent skills and process docs were split between root `skills/` and `docs/` instead of a single `.opencode/` folder. All agent knowledge is now centralized in `.opencode/`. Compliance and Release were documentation-only roles, never spawned; their procedures remain reusable skills under `.opencode/skills/` and are executed by the Lead. Only real, spawned agents belong in the active roster.

## Handoff Protocol (Active)
```
Implementer â†’ Lead review (includes structure + compliance checks) â†’ Merge
```

1. **Domain/Frontend Agent** implements feature â†’ commits with descriptive message
2. **Lead** reviews code structure, layer boundaries, imports, PRD/ADR alignment, no slop, no `claude.md`
3. **QA Agent** writes/runs tests, validates CI â†’ approves or requests changes
4. **Lead** makes merge decision â†’ merges or requests changes
5. Next agent starts â†’ reads updated docs + last commit as fresh context

## Context Management (Anti-Context-Rot)
- New session per milestone; rebuild context from docs + last commit
- Durable knowledge in markdown (`PRD.md`, `docs/*` for product/domain, `.opencode/*` for agent work)
- Partition contexts across agents â€” no agent edits another's scope without Lead approval
- Checkpoint via git commits at each milestone

## Forbidden
- `claude.md` or any other AI harness trace file
- Unreviewed bulk code generation
- Math.random() or Date.now() in simulation engine
- React/Canvas imports in `/src/lib/simulation/`
- Speculative complexity or duplicated abstractions
