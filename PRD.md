# Product Requirements Document (PRD)

**Project:** Terre & Troupeau — Regenerative Farm Steward  
**Subject:** Agriculture et élevage  
**Author:** Ahmed TRABELSI (solo)  
**Status:** Draft v1.0  
**Co-development harness:** OpenCode

---

## 1. Purpose

Build a 2D serious game (simulation + management) that models real agricultural and livestock processes with high domain fidelity. The game is a webapp, dockerized, with a JavaScript/TypeScript frontend (Next.js). The primary goal is to demonstrate a rigorous human–AI co-development software engineering process, not merely to produce a functional application.

## 2. Target Users

- **Primary:** Students and educators interested in sustainable agriculture, regenerative farming, and farm management
- **Secondary:** General players interested in serious games and ecological simulation

## 3. Problem Statement

Most farm games reduce agriculture to a simple "plant → harvest → sell" loop with no meaningful trade-offs. Real farming requires balancing competing objectives: short-term profit vs. long-term soil health, intensive production vs. biodiversity, economic risk vs. ecological resilience. This game models those real tensions so players experience the complexity of actual farm stewardship.

## 4. Core Features

### 4.0 User Profile, Persistence & Onboarding (M6)

| Feature | Description |
|---------|-------------|
| **Multi-user profiles** | Multiple local users can create/select a named profile; each profile has an isolated save |
| **Server-side persistence** | Farm state is saved/loaded via Next.js API routes; saves stored server-side (JSON files under `data/`, Docker volume) |
| **Session** | Current profile identified by an httpOnly cookie session |
| **Autosave / Continue** | Game autosaves after key actions; returning users can Continue or start a New Game |
| **Title & story** | Start screen with short narrative context (inherit a struggling farm, 8 years to make it regenerative) |
| **Character selection** | Player chooses a persona (2-3 options) and farm identity; NPC advisers (agronomist, veterinarian) provide guidance flavor |
| **Initial settings** | Farm name, difficulty (Easy/Normal/Hard = starting treasury), tutorial toggle |
| **Guide / tutorial** | In-game guide overlay explaining goals, controls, scores, missions, win/lose; reopenable via "?" |

### 4.1 Simulation Engine (Headless)

| Feature | Description |
|---------|-------------|
| **Time & Seasons** | Advancing time with seasonal cycles (spring, summer, autumn, winter) affecting crop growth and livestock |
| **Fields** | Multiple parcels of land, each with independent soil state (nitrogen, organic matter, pH, compaction, moisture) |
| **Crops** | Crop types with real agronomic properties (growth duration, nutrient needs, yield, season compatibility) |
| **Crop Rotation** | Benefits from rotating crop families; penalties for monoculture |
| **Livestock** | Animals with rotational grazing; overgrazing risk; manure production as fertilizer |
| **Soil Chemistry** | Nitrogen cycle, organic matter accumulation/depletion, compaction from machinery, pH drift |
| **Water** | Irrigation needs, drought events, runoff, water retention based on soil organic matter |
| **Weather** | Seasonal weather events: frost, heatwave, heavy rain — each with crop/livestock impacts |
| **Biodiversity** | Pollinator populations, hedgerows, natural pest predators; monoculture penalties |
| **Economics** | Input costs (seeds, fertilizer, fuel, equipment), market price fluctuations, subsidies, labor constraints |
| **Carbon** | Soil carbon sequestration based on practices (cover crops, reduced tillage, organic matter) |

### 4.2 Player Interaction

| Feature | Description |
|---------|-------------|
| **Planting** | Select crop, select field, plant in season window |
| **Harvesting** | Harvest mature crops for yield and revenue |
| **Grazing** | Move livestock between paddocks (rotational grazing) |
| **Purchasing** | Buy seeds, fertilizer, equipment, animals |
| **Dashboard** | View four scores (Profit, Soil, Biodiversity, Carbon), field states, weather forecast, finances |
| **Decisions** | Each action affects multiple scores simultaneously — trade-offs are explicit |

### 4.3 Gamification

| Mechanism | Description |
|-----------|-------------|
| **Score System** | Four scores: Profit (0–100), Soil Health (0–100), Biodiversity (0–100), Carbon (0–100) |
| **Missions/Goals** | Objectives like "reach Soil Health 70", "maintain Profit > 40 for 3 seasons" |
| **Seed Bank** | Unlock heirloom varieties with unique traits (drought tolerance, fast growth, nitrogen fixation) |
| **Game Over** | Profit collapses below threshold OR Soil Health degrades beyond recovery |
| **Win Condition** | Survive N seasons with all four scores above threshold |

## 5. Non-Functional Requirements

| Requirement | Specification |
|-------------|---------------|
| **Platform** | Webapp, runs in browser |
| **Framework** | Next.js (React), frontend exclusively JavaScript/TypeScript |
| **Rendering** | 2D top-down, HTML5 Canvas |
| **Containerization** | Docker + Docker Compose |
| **Interactivity** | Player must significantly influence the simulation |
| **Domain fidelity** | Real entities, processes, constraints modeled faithfully |
| **Fantasy element** | Limited — heritage seed bank with real agronomic traits only |
| **Performance** | 60 FPS canvas rendering, simulation updates per in-game day |

## 6. Out of Scope

- Real-time multiplayer networking / online leaderboards
- 3D graphics
- Mobile native app (webapp only)
- Real-world IoT integration
- Complex financial modeling beyond the scope of a serious game
- External auth providers / passwords (local named profiles with server session are sufficient)

## 7. Success Criteria (Evaluation)

| Criterion | How Measured |
|-----------|--------------|
| Co-development quality | GitHub milestones, docs, decision records, clean repo structure |
| Domain fidelity | Accuracy of soil, crop, livestock, weather models |
| Simulation complexity | Number of interacting systems and trade-offs |
| Score adequacy | Four scores meaningfully reflect domain specifics |
| Report | 2-3 page PDF in `/rapport/` |
| Demo video | 90–120s, online, URI in report |

## 8. Constraints

- **No `claude.md`** or traces of other AI harnesses in the repo (OpenCode only)
- **Repo naming:** `2026_4AFISE_CODEV_TRABELSI`
- **Teacher access:** `manumoi` invited with read access
- **Deadlines:** Repo + invite before 14 Dec 23:59; final submission 28 Dec 2026 23:59
- **Workload:** ~30–40 hours minimum per student

## 9. Co-Development Artifacts (for traceability)

| Artifact | Location | Purpose |
|----------|----------|---------|
| PRD | `/PRD.md` | Product purpose, features, success criteria |
| Domain Model | `/docs/domain-model.md` | Entities, processes, constraints |
| Architecture Decisions | `/docs/architecture-decisions.md` | ADRs for tech stack and design |
| Scoring System | `/docs/scoring-system.md` | Four-score formula and trade-offs |
| Project Report | `/rapport/rapport.pdf` | 2-3 pages, game rules, controls, domain model, scoring, co-dev practices |
| Demo Video | Online (URI in report) | 90–120s with audio explanations |

## 10. Implementation Status & Milestone Tracking

This section is maintained by the Doc Agent and updated as the Domain Agent and Frontend Agent complete features. It keeps the PRD current with the actual state of `/src/`.

| Milestone | Focus | Status | Implemented (to date) |
|-----------|-------|--------|----------------------|
| **M1: Foundation** | Repo setup, Docker + Next.js scaffold, CI | ✅ Done | GitHub repo (`2026_4AFISE_CODEV_TRABELSI`), `Dockerfile`, `docker-compose.yml`, Next.js App Router, Tailwind, Vitest CI workflow, `.gitignore` |
| **M2: Domain Core** | Entity system, time/season engine | ✅ Done | Domain types (`types.ts`), immutable pure engine (`engine.ts`), day/season advancement, crop varieties, 3 fields initial farm |
| **M3: Simulation Logic** | Crop growth, livestock, soil, weather | ✅ Done | Nitrogen cycle, organic matter, water system, rotational grazing + overgrazing, weather events (frost/heatwave/heavy rain/drought), biodiversity, carbon sequestration; 51/51 Vitest tests passing |
| **M4: Player Interaction** | Canvas UI, controls, dashboard | ✅ Done | Redesigned farm dashboard: top bar (season/day/year, weather, treasury), 4-score gauges + field inspector, interactive top-down Canvas with selectable plots (crops, cover crops, hedgerows, livestock), and controls for next day, plant, harvest, irrigate, fertilize (chemical/organic), cover crop, hedgerow, move paddock, with toast feedback. Deferred to M5: purchasing/shop and seed-bank unlock UI |
| **M5: Gamification** | 4-score system, missions, seed bank | ✅ Done | Treasury guards, purchases (irrigation/livestock), missions, seed-bank progression, win/lose + endgame overlay/restart; 64/64 deterministic tests |
| **M6: Multi-user Save & Onboarding** | Multi-user profiles, saves, onboarding, guide | ✅ Done | Server-side profiles + cookie session + JSON saves (`isFarm` & `PATCH /api/profiles` synced), StartScreen, GuideOverlay, storage tests (67/67 total) |
| **M7: Repo Compliance & Docker** | Traceability, OpenCode config, Docker & CI hygiene | ✅ Done | `milestones/01..08`, `AGENTS.md`, `opencode.json`, `.dockerignore`, `.env.example`, `scripts/verify-repo.mjs`, strict build |
| **M8: Rapport & Final Release** | Report PDF, demo video URI, final verification | ✅ Done *(video URI pending)* | `rapport/rapport.tex` & `rapport/rapport.pdf` compiled; awaiting student demo video URL |

### Implementation Snapshot (current)

- **M1 Foundation:** GitHub repo, Docker, Next.js App Router, Tailwind, CI, PRD/docs/ADRs, `.opencode/` agent knowledge.
- **M2/M3/M5 Simulation:** pure immutable engine in `src/lib/simulation/` - `advanceDay`, `plantCrop`, `harvestField`, `graze`/`movePaddock`, `fertilize`, `irrigate`, `plantCoverCrop`, `removeCoverCrop`, `addHedgerow`, `calculateScores`, `getWeatherForSeason`, plus purchases/gamification (`purchaseEquipment`, `purchaseLivestock`, `evaluateMissionsAndStatus`).
- **Crop varieties (4):** wheat, maize, legume, rapeseed — season compatibility, growth days, nutrient/water demand, yield, price.
- **Fields:** 3 starting parcels with independent soil state (nitrogen, organic matter, pH, compaction, moisture, carbon).
- **Equipment:** tractor & seeder (owned), irrigation purchasable; livestock purchasable.
- **UI (M4+M5 done):** farm dashboard (top bar, 4-score gauges, field inspector, interactive Canvas), action dock, purchases, objectives/missions panel, season progress, endgame overlay + restart. Tailwind loaded through root layout (`src/app/layout.tsx`).
- **M6–M8 (Multi-user, Compliance, Rapport):** server-side profiles + cookie session + isolated JSON saves (`src/app/api/*`, `src/lib/server/*`), onboarding/NPCs/guide (`StartScreen`, `GuideOverlay`), `milestones/01..08`, `AGENTS.md`, `opencode.json`, `.dockerignore`, `scripts/verify-repo.mjs`, and compiled `rapport/rapport.pdf`.
- **Tests:** 67 deterministic Vitest tests (64 simulation engine tests + 3 server storage/isolation tests).
