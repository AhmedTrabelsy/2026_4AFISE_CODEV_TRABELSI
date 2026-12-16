# Milestone 01 — Foundation

- **Status:** Done
- **Branch rule:** should have been `milestone/01-foundation` (historical work was committed on `main`; documented as process deviation)
- **Scope:** repo scaffold, Next.js/TS app, Docker, CI, initial docs, agent/process setup

## Goal
Create a clean, runnable, reviewable baseline for the serious game and the Human-AI co-development process.

## Deliverables
- Next.js + TypeScript + Tailwind scaffold (`src/app/*`, `package.json`, `tsconfig.json`, `tailwind.config.js`)
- Docker setup (`Dockerfile`, `docker-compose.yml`)
- CI workflow (`.github/workflows/ci.yml`)
- Product/domain docs (`PRD.md`, `docs/domain-model.md`, `docs/architecture-decisions.md`, `docs/scoring-system.md`)
- Agent/process docs (`.opencode/*`, agent skills, reports)
- Report placeholders (`rapport/rapport-outline.md`, `rapport/video-script-outline.md`)

## Acceptance criteria
- [x] App scaffold builds/runs locally
- [x] Docker config present
- [x] CI configured (lint/typecheck/test/build)
- [x] PRD + domain model + ADRs present
- [x] No `claude.md` / no other AI harness traces
- [x] Milestone evidence documented

## Evidence (from git/docs)
- Commits (main history): `5aafcd2` (M1 scaffold), `9f6fde6` (agent team/ADRs/rapport outlines), `024c85f`, `0eaa43a`, `ad54800`, `f6272cd`, `368e6ac` (M1 approval/fixes/evidence), `f8cc6f3`.
- Validation reports: `.opencode/reports/qa-m1-validation.md`, `.opencode/reports/domain-m1-validation.md`, `.opencode/reports/frontend-m1-validation.md`, `.opencode/reports/m1-final-approval.md`.

## Notes / retrospective
- Process issue: commits landed on `main` instead of a dedicated milestone branch. Corrected by rule going forward (1 branch = 1 milestone).
- Reference used for requirements: `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations\2026_Projet.pdf.txt`.
