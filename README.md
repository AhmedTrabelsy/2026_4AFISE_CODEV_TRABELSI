# 2026_4AFISE_CODEV_TRABELSI

**Terre & Troupeau — Regenerative Farm Steward**

A 2D serious game of simulation and management on the theme **"Agriculture et élevage"** (Agriculture and Livestock Farming).

Built as part of the **Human-AI Co-development** course project (ENSIM / Le Mans Université, 2026).

> Course reference (local): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations\2026_Projet.pdf.txt`

## Project status

- Milestone tracking: [`milestones/`](milestones/README.md) (one file & one branch per milestone)
- Roadmap summary: [`ROADMAP.md`](ROADMAP.md)
- Current state: **M1–M8 complete** (demo video recording & URI insertion before final submission)

## Getting started

### Prerequisites

- **Node.js 18+** (Node 20+ recommended)
- **npm** (comes with Node.js)
- **Docker / Docker Compose** (optional, for containerized run)

> No administrator privileges are required for local development. On a university PC, use the provided Node.js/npm installation.

### Development (without Docker)

```bash
npm install
npm run dev
```

Open http://localhost:3000

### Production build (without Docker)

```bash
npm run build
npm start
```

### With Docker (optional)

```bash
docker compose up --build
```

Open http://localhost:3000

Saves are persisted server-side in `./data/` (mounted as a Docker volume).

## Quality checks

```bash
npm run verify
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

## Repository structure

- `milestones/` — milestone-by-milestone traceability (one branch per milestone rule)
- `docs/` — domain model, ADRs, scoring system
- `rapport/` — report/video outlines and final report PDF
- `scripts/` — automated repository compliance & architecture verification
- `.opencode/` & `opencode.json` & `AGENTS.md` — OpenCode agent/process knowledge (no other AI harness traces)
- `src/lib/simulation/` — pure deterministic simulation engine
- `src/lib/server/` — server-side JSON profile & save persistence
- `src/components/game/` — UI/Canvas/HUD/controls/onboarding
- `src/app/` — Next.js app + API routes (profiles/session/save)

## Co-development workflow (required)

- **One branch per milestone / one milestone per branch** (branch synchronized with its milestone).
- One milestone file in `milestones/` per milestone, with scope, acceptance criteria, and validation evidence.
- Small reviewable commits, ADRs for important decisions, tests/CI validation.

## Evaluation criteria (course)

| Criterion | Weight |
|---|---|
| Co-development quality (human-AI cycle, milestones, repo structure, architecture decisions) | Priority |
| Serious game quality (domain fidelity, complexity, scoring system) | High |
| Report clarity and completeness (2-3 pages in `/rapport/`) | Medium |
| Demo video (90-120s, online, URI in report) | Medium |

## Author

**Ahmed TRABELSI** — Solo developer
