# Agent/Subagent Team — Terre & Troupeau

**Project:** Terre & Troupeau — Regenerative Farm Steward  
**Co-development harness:** OpenCode  
**Subject:** Agriculture et élevage  
**Status:** Active v3.1 — agent knowledge centralized in `.opencode/`

---

## 1. Team Philosophy

Per the course best practices (Foundational Concepts, slide 24):

> *"Specialized agents can research, implement, review or test in parallel. Use narrow tasks and clear handoffs; avoid redundant work and conflicting edits."*

Each agent has **explicit responsibilities**, a **narrow context scope**, and **clear handoffs**. Only **actually spawned** agents are listed in the active roster.

**Folder rule:** everything about agents lives in **`.opencode/`** — instructions, roster, process docs, and reusable skills. Product/domain documentation stays in `/docs/` and `PRD.md`.

---

## 2. Team Members (Real Agents Only)

| # | Agent | Role | Expertise | Scope (Files) | Status |
|---|-------|------|-----------|---------------|--------|
| 1 | **Lead** | Project coordinator | Human–AI co-development, Clean Architecture, ADRs, repo integrity | All docs, `/src/`, `README.md`, `PRD.md`, merge decisions | Active |
| 2 | **Domain Agent** | Simulation engine expert | Soil chemistry, crop growth, livestock grazing, weather, nitrogen cycle | `/src/lib/simulation/` | Completed M2/M3 |
| 3 | **Frontend Agent** | UI/Rendering expert | Next.js, React, HTML5 Canvas, Tailwind, HUD, controls | `/src/components/`, `/src/app/` | Completed M4 base |
| 4 | **QA Agent** | Testing & CI expert | Vitest, GitHub Actions, validation, determinism | `/src/lib/simulation/__tests__/`, `.github/workflows/` | Completed — 51/51 tests passing |
| 5 | **Doc Agent** | Documentation & report expert | PRD, ADRs, scoring system, rapport PDF, video script | `/docs/`, `/rapport/`, `PRD.md` | Completed docs/outlines |

---

## 3. Retired / Paper-Only Roles

| Role | Reason | Date |
|------|--------|------|
| **Code Structure Agent** | **Fired.** Failed to expose the real structural mistake: agent skills and process docs were split between root `skills/` and `docs/` instead of a single `.opencode/` folder. | 2026-12-02 |
| **Compliance Agent** | Documented but never spawned as a real subagent. Its procedure remains a reusable skill. | 2026-12-02 |
| **Release Agent** | Documented but never spawned as a real subagent. Its procedure remains a reusable skill. | 2026-12-02 |

The Lead now performs structure/compliance/release checks manually, using the skills in `.opencode/skills/`. **Skills are reusable procedures; they are not agents.**

---

## 4. Handoff Protocol (Active)

```
Implementer (Domain/Frontend) → Lead structure + compliance review → QA → Lead merge
```

1. **Domain/Frontend Agent** implements a feature → commits
2. **Lead** reviews file organization, `.opencode/` centralization, layer boundaries, imports, PRD/ADR alignment, no slop, no `claude.md`
3. **QA Agent** writes/runs tests, validates CI → approves or requests changes
4. **Lead** makes the merge/push decision → merges or requests changes
5. Next agent starts → rebuilds context from `PRD.md`, `/docs/`, `.opencode/`, and the last commit

---

## 5. Context Management (Anti-Context-Rot)

| Strategy | Implementation |
|----------|----------------|
| **Partitioning / Isolation** | Each agent works only on its scoped files; no agent edits another agent's domain without Lead approval |
| **Checkpointing** | Each milestone = a git commit; agents resume from last commit + docs |
| **Context Refresh** | New sessions rebuild context from `PRD.md`, `/docs/*`, `.opencode/*` — never from conversation history |
| **Durable Knowledge** | Product/domain knowledge in `/docs/`; agent knowledge in `.opencode/`; no `claude.md` per énoncé |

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
- Agent knowledge centralized in `.opencode/`
- No `claude.md` or other AI harness traces in the repo (OpenCode only)
- Lead performs manual structure/compliance/release checks (paper-only roles removed)

---

**Signed:** Ahmed TRABELSI (Lead, Human) + OpenCode Agent Team (5 spawned agents)
