# Agent/Subagent Team — Terre & Troupeau

**Project:** Terre & Troupeau — Regenerative Farm Steward  
**Co-development harness:** OpenCode  
**Subject:** Agriculture et élevage  
**Status:** Active v3.0 — real spawned agents only

---

## 1. Team Philosophy

Per the course best practices (Foundational Concepts, slide 24):

> *"Specialized agents can research, implement, review or test in parallel. Use narrow tasks and clear handoffs; avoid redundant work and conflicting edits."*

Each agent has **explicit responsibilities**, a **narrow context scope**, and **clear handoffs**. Only **actually spawned** agents are listed here.

---

## 2. Team Members (Real Agents Only)

| # | Agent | Role | Expertise | Scope (Files) | Status |
|---|-------|------|-----------|---------------|--------|
| 1 | **Lead** | Project coordinator | Human–AI co-development, Clean Architecture, ADRs, repo integrity | All docs, `/src/`, `README.md`, `PRD.md`, merge decisions | Active |
| 2 | **Domain Agent** | Simulation engine expert | Soil chemistry, crop growth, livestock grazing, weather, nitrogen cycle | `/src/lib/simulation/` | Completed M2 |
| 3 | **Frontend Agent** | UI/Rendering expert | Next.js, React, HTML5 Canvas, Tailwind, HUD, controls | `/src/components/`, `/src/app/` | Completed |
| 4 | **QA Agent** | Testing & CI expert | Vitest, GitHub Actions, validation, determinism | `/src/lib/simulation/__tests__/`, `.github/workflows/` | Completed |
| 5 | **Doc Agent** | Documentation & report expert | PRD, ADRs, scoring system, rapport PDF, video script | `/docs/`, `/rapport/`, `PRD.md` | Completed |

---

## 3. Fired Agents (Paper-Only — Never Spawned)

| Agent | Reason for firing | Date |
|-------|-------------------|------|
| **Code Structure Agent** | Documented but never spawned; failed to catch duplicate ADR-007 and dead `scoring.ts` in the current repo structure | 2026-12-02 |
| **Compliance Agent** | Same — documented but never spawned; never ran a real compliance check | 2026-12-02 |
| **Release Agent** | Same — documented but never spawned; never ran a pre-push gate | 2026-12-02 |

Their **checks are now performed manually by the Lead**. The skill files remain as reusable procedures (skills ≠ agents), but no fake agent appears in the active roster or handoff chain.

---

## 4. Handoff Protocol (Active)

```
Implementer (Domain/Frontend) → Lead structure + compliance review → QA → Lead merge
```

1. **Domain/Frontend Agent** implements feature → commits
2. **Lead** manually reviews file organization, layer boundaries, imports, PRD/ADR alignment, no slop, no `claude.md`
3. **QA Agent** writes/runs tests, validates CI → approves or requests changes
4. **Lead** makes merge decision → merges or requests changes

---

## 5. Context Management (Anti-Context-Rot)

| Strategy | Implementation |
|----------|----------------|
| **Partitioning / Isolation** | Each agent works only on its scoped files; no agent edits another agent's domain without Lead approval |
| **Checkpointing** | Each milestone = a git commit; agents resume from last commit + docs |
| **Context Refresh** | New sessions rebuild context from `PRD.md`, `docs/*`, `skills/*`, `AGENTS.md` — never from conversation history |
| **Durable Knowledge** | All decisions live in markdown docs, not agent config files (no `claude.md` per énoncé) |

---

## 6. Current Milestone Assignments

| Milestone | Lead Agent | Supporting Agents |
|-----------|------------|-------------------|
| M1: Foundation | Lead | Doc Agent (README, PRD) |
| M2: Domain Core | Lead | Domain Agent, QA Agent |
| M3: Simulation Logic | Lead | Domain Agent, QA Agent |
| M4: Player Interaction | Lead | Frontend Agent, QA Agent |
| M5: Gamification | Lead | Domain Agent, Doc Agent (scoring doc), QA Agent |
| M6: Polish & Report | Lead | Doc Agent (rapport PDF), QA Agent (final validation) |

---

## 7. Co-Development Traceability

- All agent work is visible in git commits
- Milestones tracked as GitHub Milestones
- Architecture decisions documented in `docs/architecture-decisions.md`
- No `claude.md` or other AI harness traces in the repo (OpenCode only)
- Lead performs manual structure/compliance/release checks (fake agents removed)

---

**Signed:** Ahmed TRABELSI (Lead, Human) + OpenCode Agent Team (5 real agents)
