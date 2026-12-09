# 2026 Roadmap - Terre & Troupeau

This roadmap tracks the planned milestones for **Terre & Troupeau - Regenerative Farm Steward** (ENSIM 4A FISE, Human-AI Co-development project).

> Source of truth for status: this file + GitHub Milestones/PRs.  
> Repo: `2026_4AFISE_CODEV_TRABELSI` | Student: Ahmed TRABELSI | Teacher: `manumoi`

## Milestone overview

| Milestone | Scope | Target | Status | Key deliverables |
|---|---|---:|---|---|
| **M1 - Foundation** | Repo setup, Next.js/TS scaffold, Docker, CI, core docs | Week 1 | ✅ Done | Next.js app, Dockerfile/compose, CI workflow, PRD + domain docs, agent docs |
| **M2 - Domain Core** | Entity model, time/season engine | Week 2 | ✅ Done | `types.ts`, immutable engine, day/season cycle, crop varieties, initial farm |
| **M3 - Simulation Logic** | Agronomic simulation rules | Week 3 | ✅ Done | N/OM/water/carbon/biodiversity, weather, grazing, scoring, deterministic tests |
| **M4 - Player Interaction** | Playable UI (Canvas + controls + HUD) | Week 4 | ✅ Done | Canvas farm view, HUD, controls wired to engine actions |
| **M5 - Gamification** | Economy playability + missions + win/lose | Week 5 | Done | Purchases/treasury guards, missions, seed unlocks, endgame overlay/restart |
| **M6 - Polish & Report** | Multi-user save, onboarding, polish, Docker, report/video | Week 6 | In progress | Profiles+saves (server API + session), title/story/character/setup/guide, Docker data volume, QA, rapport PDF, demo video |

## Detailed milestones

### M1 - Foundation (Done)
**Goal:** a clean, runnable, documented project skeleton.
- [x] GitHub repository created and structured
- [x] Next.js + TypeScript + Tailwind scaffold
- [x] Docker / Docker Compose
- [x] CI (lint, typecheck, test, build)
- [x] PRD + domain model + ADRs + agent/process docs
- [x] M1 validation/fixes

**Related commits (main):** `5aafcd2`, `9f6fde6`, `024c85f`, `ad54800`, `0eaa43a`, `f6272cd`, `368e6ac`, `f8cc6f3`

### M2 - Domain Core (Done)
**Goal:** deterministic domain foundation.
- [x] Domain types/entities (`Farm/Field/Soil/Crop/Animal/...`)
- [x] Immutable simulation engine
- [x] Day/season/year progression
- [x] Crop varieties and initial farm

**Related commits (main):** `4e4ef32` (M2/M3 core landed together)

### M3 - Simulation Logic (Done)
**Goal:** realistic interacting farm systems.
- [x] Nitrogen cycle, organic matter, water/moisture
- [x] Weather events and seasonal effects
- [x] Rotational grazing / overgrazing
- [x] Biodiversity and carbon dynamics
- [x] 4-score calculation (Profit/Soil/Biodiversity/Carbon)
- [x] Deterministic Vitest test suite

**Related commits (main):** `4e4ef32`

### M4 - Player Interaction (Done)
**Goal:** the simulation is playable through the UI.
- [x] HTML5 Canvas farm rendering
- [x] HUD (scores, treasury, date/season, weather)
- [x] Player actions wired to engine: next day, plant, harvest, fertilize, irrigate, cover crop, hedgerow, move paddock
- [x] Field selection + feedback/toasts

**Related commits (main):** `29f862f`, `01779be`

### M5 - Gamification (Done)
**Goal:** a complete game loop with stakes and progression.
- [x] Treasury guards for actions
- [x] Purchases (irrigation equipment, livestock)
- [x] Missions/objectives
- [x] Seed-bank progression/unlocks
- [x] Win/lose conditions + end-game overlay + restart
- [x] Docker `public/` placeholder fix

**Related commits (main):** `2b7bb44`, `5edc688`

### M6 - Polish & Report (In progress)
**Goal:** a finished, multi-user, submission-ready delivery.
- [ ] Multi-user profiles + server-side save/load (API routes, cookie session, JSON `data/` persistence) — issue #23
- [ ] Onboarding: title/story, character selection, initial settings, in-game guide — issue #24
- [ ] Autosave/Continue + change-user flow
- [ ] Docker data volume + `docker compose up --build` verified end-to-end
- [ ] CI green on final state
- [ ] `rapport/rapport.pdf` (2-3 pages) completed
- [ ] Demo video (90-120s) + URI in report
- [ ] Final release checklist evidence — issue #25

## Process / traceability (teacher review)

- **Branches:** `main` (stable) + `dev` (integration). Feature/milestone work is done on short-lived branches, then merged and deleted (one branch at a time).
- **Pull requests:** one PR per milestone, linked to the matching GitHub Milestone.
- **GitHub Milestones:** M1-M6 created in GitHub with descriptions and due/target tracking.
- **Issues:** issues tracked per milestone (including encountered/fixed issues) for traceability.
- **Commits:** commit messages reference milestone work; see the tables above and PR/issue descriptions for the exact commit list.

## Validation evidence (latest local)
- TypeScript: `tsc --noEmit` OK
- Tests: `vitest` **64/64 passed** (pool=forks, UNC-safe)
- Production build: `next build` OK
- M6 features (#23-#25): in implementation
