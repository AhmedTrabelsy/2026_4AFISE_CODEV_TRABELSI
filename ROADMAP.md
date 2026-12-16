# 2026 Roadmap - Terre & Troupeau

This roadmap tracks the planned milestones for **Terre & Troupeau - Regenerative Farm Steward** (ENSIM 4A FISE, Human-AI Co-development project).

> Source of truth for status: `milestones/` (one file per milestone) + this roadmap + GitHub issues/PRs + git history.  
> Repo: `2026_4AFISE_CODEV_TRABELSI` | Student: Ahmed TRABELSI | Teacher: `manumoi`  
> Course reference (local): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations\2026_Projet.pdf.txt`

## Milestone overview

| Milestone | Scope | Target | Status | Key deliverables |
|---|---|---:|---|---|
| **M1 - Foundation** | Repo setup, Next.js/TS scaffold, Docker, CI, core docs | Week 1 | ✅ Done | Next.js app, Dockerfile/compose, CI workflow, PRD + domain docs, agent docs |
| **M2 - Domain Core** | Entity model, time/season engine | Week 2 | ✅ Done | `types.ts`, immutable engine, day/season cycle, crop varieties, initial farm |
| **M3 - Simulation Logic** | Agronomic simulation rules | Week 3 | ✅ Done | N/OM/water/carbon/biodiversity, weather, grazing, scoring, deterministic tests |
| **M4 - Player Interaction** | Playable UI (Canvas + controls + HUD) | Week 4 | ✅ Done | Canvas farm view, HUD, controls wired to engine actions |
| **M5 - Gamification** | Economy playability + missions + win/lose | Week 5 | ✅ Done | Purchases/treasury guards, missions, seed unlocks, endgame overlay/restart |
| **M6 - Multi-user Save & Onboarding** | Multi-user profiles, saves, onboarding, guide | Week 6 | ✅ Done | Profiles+saves (`isFarm` & `PATCH /api/profiles` fixed), session cookie, StartScreen, GuideOverlay, storage tests |
| **M7 - Repo Compliance & Docker** | Traceability, OpenCode config, Docker & CI hygiene | Week 6 | ✅ Done | `milestones/`, `AGENTS.md`, `opencode.json`, `.dockerignore`, `.env.example`, `scripts/verify-repo.mjs`, strict build |
| **M8 - Rapport & Final Release** | Report PDF, demo video URI, final verification | Week 6 | ✅ Done *(video URI pending)* | `rapport/rapport.pdf` (2–3 pages), `rapport/rapport.tex`, final release checklist |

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

### M6 - Multi-user Save & Onboarding (Done)
**Goal:** multi-user persistence and player onboarding on dedicated milestone branch `milestone/06-multi-user-save-onboarding`.
- [x] Multi-user profiles + server-side save/load (API routes, cookie session, JSON `data/` persistence)
- [x] Save validation (`isFarm()`) aligned with `Farm` model + profile metadata sync (`PATCH /api/profiles`)
- [x] Onboarding: title/story, NPC advisers, character/difficulty setup, in-game guide overlay
- [x] Autosave/Continue + change-user flow
- [x] Storage/isolation tests + live HTTP API smoke check

### M7 - Repo Compliance & Docker (Done)
**Goal:** enforce course repo structure, OpenCode harness config, Docker hygiene, and milestone traceability on `milestone/07-repo-compliance-and-docker`.
- [x] `AGENTS.md`, `opencode.json`, `.env.example`, `.dockerignore`
- [x] `scripts/verify-repo.mjs` (`npm run verify`) integrated into CI
- [x] `milestones/01..07-*.md` + one-branch-per-milestone enforcement (ADR-008/011)
- [x] Strict Next.js build (typecheck + lint active during `next build`)

### M8 - Rapport & Final Release (Done — video URI pending)
**Goal:** submission-ready report PDF, demo video, and final release validation on `milestone/08-rapport-and-final-release`.
- [x] `rapport/rapport.pdf` (2-3 pages) compiled and verified
- [ ] Demo video (90-120s, audio) recorded/hosted online + URI pasted in `rapport/rapport.tex` & recompiled
- [ ] `docker compose up --build` verified on Docker host (Dockerfile + `.dockerignore` + compose volume ready)
- [x] Final verification & release checklist updated (`npm run verify`, `lint`, `tsc`, `test`, `build`)

## Process / traceability (teacher review)

- **Milestone files (required):** `milestones/01-...` to `milestones/08-...` (one file per milestone) with scope, acceptance criteria, and validation evidence.
- **Branch rule (corrected):** **one branch per milestone / one milestone per branch**. Branch name must be synchronized with the milestone (e.g. `milestone/06-...`, `milestone/07-...`, `milestone/08-...`). No mixed milestone/feature work in one branch.
- **Main branch:** `main` stays stable; merge milestone branch only after validation/review (`--no-ff`).
- **Pull requests / commits:** small, reviewable commits referencing milestone/issue.

### Process correction (retroactive)
Early history includes milestone work committed directly on `main` and M6 initial work on `feat/m6-multi-user-save-onboarding` (mixed #23/#24) merged to `main`. This is documented as a process mistake and corrected from Milestone 06 onward (see `milestones/README.md` and ADR-008).

## Validation evidence (latest local)
- Compliance/Purity: `npm run verify` (`REPO_VERIFY_OK`)
- Lint: `npm run lint` (0 warnings/errors)
- TypeScript: `npx tsc --noEmit` OK
- Tests: `vitest` **67/67 passed** (`engine.test.ts`: 64, `storage.test.ts`: 3)
- Production build: `next build` OK (strict lint & typecheck enabled)
