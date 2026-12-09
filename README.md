# 2026_4AFISE_CODEV_TRABELSI

**Terre & Troupeau ” Regenerative Farm Steward**

A 2D serious game of simulation and management on the theme **"Agriculture et élevage"** (Agriculture and Livestock Farming).

Built as part of the **Human“AI Co-development** course project (ENSIM / Le Mans Université, 2026).

## Getting Started

> **M6 (in progress):** multi-user profiles, server-side save/load, and onboarding (story/character/guide) are being implemented. See GitHub issues #23-#25 and `ROADMAP.md`.

### Prerequisites

- **Node.js 18+** (Node 20+ recommended)
- **npm** (comes with Node.js)
- **Docker / Docker Compose** (optional, only for containerized run)

> No administrator privileges are required for local development. On a university PC, use the normal Node.js/npm installation already provided and run the commands below in a user terminal.

### Development (without Docker, recommended on university PCs)

`ash
npm install
npm run dev
`

Open http://localhost:3000

### Production build (without Docker)

`ash
npm run build
npm start
`

### With Docker (optional)

`ash
docker compose up --build
`

Open http://localhost:3000

> If Docker is not available or requires admin rights on your machine, use the non-Docker steps above.

## Prerequisites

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
