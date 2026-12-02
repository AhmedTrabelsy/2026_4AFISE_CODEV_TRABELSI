# Agent/Subagent Team — Terre & Troupeau

**Project:** Terre & Troupeau — Regenerative Farm Steward  
**Co-development harness:** OpenCode  
**Subject:** Agriculture et élevage  
**Status:** Active v2.0 (reinforced team)

---

## 1. Team Philosophy

Per the course best practices (Foundational Concepts, slide 24):

> *"Specialized agents can research, implement, review or test in parallel. Use narrow tasks and clear handoffs; avoid redundant work and conflicting edits."*

Each agent has **explicit responsibilities**, a **narrow context scope**, and **clear handoffs**. This prevents context rot and redundant work.

---

## 2. Team Members (8 Agents)

| # | Agent | Role | Expertise | Scope (Files) | Handoff To |
|---|-------|------|-----------|---------------|------------|
| 1 | **Lead** | Project coordinator, architecture, repo integrity | Human–AI co-development, Clean Architecture, ADRs | All docs, `/src/`, `README.md`, `PRD.md`, merge decisions | All agents (reviews & merges) |
| 2 | **Domain Agent** | Simulation engine expert | Soil chemistry, crop growth, livestock grazing, weather, nitrogen cycle | `/src/lib/simulation/` | Code Structure Agent |
| 3 | **Frontend Agent** | UI/Rendering expert | Next.js, React, HTML5 Canvas, Tailwind, HUD, controls | `/src/components/`, `/src/app/` | Code Structure Agent |
| 4 | **QA Agent** | Testing & CI expert | Vitest, GitHub Actions, validation, determinism | `/src/lib/simulation/__tests__/`, `.github/workflows/` | Compliance Agent |
| 5 | **Doc Agent** | Documentation & report expert | PRD, ADRs, scoring system, rapport PDF, video script | `/docs/`, `/rapport/`, `PRD.md` | Compliance Agent |
| 6 | **Compliance Agent** | Good Practices enforcer | Documentation adherence, SOLID, Clean Architecture, no slop | `PRD.md`, `docs/*`, `skills/*`, `AGENTS.md` | Release Agent |
| 7 | **Code Structure Agent** | Architecture enforcer | Layer boundaries, import rules, naming conventions, deep modules | `/src/` file organization | QA Agent |
| 8 | **Release Agent** | Pre-push Quality Gate | Final approval before push, CI verification | All files (gatekeeper) | Lead (push approval) |

---

## 3. Handoff Protocol (8-Agent Chain)

```
Implementer (Domain/Frontend) → Code Structure → QA → Compliance → Release → Lead → Merge
```

1. **Domain/Frontend Agent** implements feature → commits
2. **Code Structure Agent** reviews file organization, layer boundaries, imports → approves or requests changes
3. **QA Agent** writes/runs tests, validates CI → approves or requests changes
4. **Compliance Agent** checks documentation adherence, SOLID, no slop, no `claude.md` → approves or requests changes
5. **Release Agent** runs final pre-push checks (tests green, CI passing) → approves or blocks push
6. **Lead** reviews the full chain, makes merge decision → merges or requests changes

---

## 4. Context Management (Anti-Context-Rot)

| Strategy | Implementation |
|----------|----------------|
| **Partitioning / Isolation** | Each agent works only on its scoped files; no agent edits another agent's domain without Lead approval |
| **Checkpointing** | Each milestone = a git commit; agents resume from last commit + docs |
| **Context Refresh** | New sessions rebuild context from `PRD.md`, `docs/*`, `skills/*`, `AGENTS.md` — never from conversation history |
| **Durable Knowledge** | All decisions live in markdown docs, not agent config files (no `claude.md` per énoncé) |

---

## 5. Current Milestone Assignments

| Milestone | Lead Agent | Supporting Agents |
|-----------|------------|-------------------|
| M1: Foundation | Lead | Doc Agent (README, PRD), Code Structure (repo layout) |
| M2: Domain Core | Domain Agent | Code Structure, QA, Compliance, Release |
| M3: Simulation Logic | Domain Agent | Code Structure, QA, Compliance, Release |
| M4: Player Interaction | Frontend Agent | Code Structure, QA, Compliance, Release |
| M5: Gamification | Domain Agent | Doc Agent (scoring doc), QA, Compliance, Release |
| M6: Polish & Report | Lead | All agents (final review), Doc Agent (rapport PDF), Release (final push) |

---

## 6. Co-Development Traceability

- All agent work is visible in git commits
- Milestones tracked as GitHub Milestones
- Architecture decisions documented in `docs/architecture-decisions.md`
- No `claude.md` or other AI harness traces in the repo (OpenCode only)
- Release Agent maintains pre-push checklist in `docs/release-checklist.md`

---

**Signed:** Ahmed TRABELSI (Lead, Human) + OpenCode Agent Team (8 agents)
