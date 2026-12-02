# 2026_4AFISE_CODEV_TRABELSI

**Terre & Troupeau ” Regenerative Farm Steward**

A 2D serious game of simulation and management on the theme **"Agriculture et élevage"** (Agriculture and Livestock Farming).

Built as part of the **Human“AI Co-development** course project (ENSIM / Le Mans Université, 2026).

## 🎯 Project Subject

**Agriculture et élevage** ” Manage a farm through real agronomic processes: crop rotation, soil chemistry, livestock rotational grazing, water management, biodiversity, climate events, and economics. The player must balance four competing scores:

| Score | What it measures |
|-------|-----------------|
| **Profit** | Economic viability (revenue âˆ’ costs) |
| **Soil Health** | Long-term land productivity (nitrogen, organic matter, compaction, pH) |
| **Biodiversity** | Ecosystem resilience (pollinators, hedgerows, monoculture penalties) |
| **Carbon** | Soil carbon sequestration / climate impact |

## ðŸ› ï¸ Tech Stack

- **Framework:** Next.js (React) ” frontend exclusively in JavaScript/TypeScript
- **Rendering:** HTML5 Canvas (2D top-down view)
- **Styling:** Tailwind CSS
- **Containerization:** Docker
- **Language:** TypeScript

## 📁 Repository Structure

```
/.opencode/                 # EVERYTHING AGENT-RELATED (instructions, team, skills, process)
/docs/                    # Domain & architecture docs (domain model, ADRs, scoring)
/rapport/                 # Project report (PDF, 2-3 pages)
/src/                     # Application source code
  /app/                   # Next.js App Router
  /components/            # React components (game canvas, HUD, controls)
  /lib/                   # Simulation engine (soil, crops, livestock, weather, economy)
.github/workflows/        # CI pipeline
Dockerfile
docker-compose.yml
```

## 🔄 Co-Development Approach (Human“AI)

This project follows a **human“AI co-development cycle**:

- **Spec-driven development:** PRD and domain model written before implementation
- **Iterative milestones:** GitHub Milestones structure the work (M1“M6)
- **Architecture decisions documented:** Every significant choice recorded in `/docs/architecture-decisions.md`
- **Agent knowledge centralized:** Everything about agents lives in `/.opencode/` (instructions, team, skills, process)
- **Tests first:** TDD approach where practical
- **No unreviewed bulk generation:** Small, reviewable changes only

> **Note:** Per the project énoncé, no traces of other AI coding harnesses (e.g. `claude.md`) are present in this repository. OpenCode is the designated co-development harness.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose

### Development (without Docker)

```bash
npm install
npm run dev
```

Open http://localhost:3000

### With Docker

```bash
docker compose up --build
```

Open http://localhost:3000

## ðŸ“Š Evaluation Criteria (per énoncé)

| Criterion | Weight |
|-----------|--------|
| Co-development quality (human“AI cycle, milestones, repo structure, architecture decisions) | Priority |
| Serious game quality (domain fidelity, complexity, scoring system) | High |
| Report clarity and completeness (2-3 pages in `/rapport/`) | Medium |
| Demo video (90-120s, online, URI in report) | Medium |

## 📅 Milestones

| Milestone | Focus | Target |
|-----------|-------|--------|
| **M1: Foundation** | Repo setup, Docker + Next.js scaffold, CI | Week 1 |
| **M2: Domain Core** | Entity system, time/season engine | Week 2 |
| **M3: Simulation Logic** | Crop growth, livestock, soil, weather | Week 3 |
| **M4: Player Interaction** | Canvas UI, controls, dashboard | Week 4 |
| **M5: Gamification** | 4-score system, missions, seed bank | Week 5 |
| **M6: Polish & Report** | Docker finalization, rapport PDF, video | Week 6 |

## 👤 Author

**Ahmed TRABELSI** ” Solo developer

## 📧 Teacher Access

GitHub user `manumoi` has been invited with read access to this repository.
