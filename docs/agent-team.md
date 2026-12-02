# Agent/Subagent Team — Terre & Troupeau

**Project:** Terre & Troupeau — Regenerative Farm Steward  
**Co-development harness:** OpenCode  
**Subject:** Agriculture et élevage  
**Status:** Active v1.0

---

## 1. Team Philosophy

Per the course best practices (Foundational Concepts, slide 24):

> *"Specialized agents can research, implement, review or test in parallel. Use narrow tasks and clear handoffs; avoid redundant work and conflicting edits."*

Each agent has **explicit responsibilities**, a **narrow context scope**, and **clear handoffs**. This prevents context rot and redundant work.

---

## 2. Team Members

| Agent | Role | Expertise | Scope (Files) | Handoff To |
|-------|------|-----------|---------------|------------|
| **Lead** | Project coordinator, architecture, repo integrity | Human–AI co-development, Clean Architecture, ADRs | All docs, `/src/`, `README.md`, `PRD.md` | All agents (reviews & merges) |
| **Domain Agent** | Simulation engine expert | Soil chemistry, crop growth, livestock grazing, weather, nitrogen cycle | `/src/lib/simulation/` | QA Agent (test validation) |
| **Frontend Agent** | UI/Rendering expert | Next.js, React, HTML5 Canvas, Tailwind, HUD, controls | `/src/components/`, `/src/app/` | Lead (integration) |
| **QA Agent** | Testing & CI expert | Vitest, GitHub Actions, validation, determinism | `/src/lib/simulation/__tests__/`, `.github/workflows/` | Lead (quality gate) |
| **Doc Agent** | Documentation & report expert | PRD, ADRs, scoring system, rapport PDF, video script | `/docs/`, `/rapport/`, `PRD.md` | Lead (final review) |

---

## 3. Context Management (Anti-Context-Rot)

| Strategy | Implementation |
|----------|----------------|
| **Partitioning / Isolation** | Each agent works only on its scoped files; no agent edits another agent's domain without Lead approval |
| **Checkpointing** | Each milestone = a git commit; agents resume from last commit + docs |
| **Context Refresh** | New sessions rebuild context from `PRD.md`, `docs/*`, and the last commit — never from conversation history |
| **Durable Knowledge** | All decisions live in markdown docs, not agent config files (no `claude.md` per énoncé) |

---

## 4. Handoff Protocol

1. **Agent completes task** → commits changes with descriptive message
2. **Agent notifies Lead** → summarizes what changed, what needs review
3. **Lead reviews** → checks against PRD, domain model, ADRs; merges or requests changes
4. **QA Agent validates** → runs tests, CI; reports pass/fail
5. **Next agent starts** → reads updated docs + last commit as fresh context

---

## 5. Current Milestone Assignments

| Milestone | Lead Agent | Supporting Agents |
|-----------|------------|-------------------|
| M1: Foundation | Lead | Doc Agent (README, PRD) |
| M2: Domain Core | Domain Agent | QA Agent (tests), Lead (review) |
| M3: Simulation Logic | Domain Agent | QA Agent, Frontend Agent (prep) |
| M4: Player Interaction | Frontend Agent | Domain Agent (API), QA Agent |
| M5: Gamification | Domain Agent | Doc Agent (scoring doc), QA Agent |
| M6: Polish & Report | Lead | All agents (final review), Doc Agent (rapport PDF) |

---

## 6. Co-Development Traceability

- All agent work is visible in git commits
- Milestones tracked as GitHub Milestones
- Architecture decisions documented in `docs/architecture-decisions.md`
- No `claude.md` or other AI harness traces in the repo (OpenCode only)

---

**Signed:** Ahmed TRABELSI (Lead, Human) + OpenCode Agent Team
