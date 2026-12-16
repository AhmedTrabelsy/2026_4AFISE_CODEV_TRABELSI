# Milestone 07 — Repo Compliance, Traceability & Docker Packaging

- **Status:** Done
- **Branch:** `milestone/07-repo-compliance-and-docker` (synchronized with Milestone 07; merged into `main`)

## Goal
Align the repository structure, OpenCode harness configuration, milestone traceability, CI compliance checks, and Docker packaging with the course brief and teacher review feedback.

## Scope & Deliverables
- [x] Root OpenCode & environment configuration: `AGENTS.md`, `opencode.json`, `.env.example`
- [x] Docker hygiene: created `.dockerignore`, removed `.dockerignore` from `.gitignore`, updated `Dockerfile` (`npm ci`, `/app/data/profiles` & `/app/data/saves`)
- [x] Automated compliance & architecture check: `scripts/verify-repo.mjs` + `npm run verify` wired into `.github/workflows/ci.yml`
- [x] Strict build enforcement: removed `ignoreDuringBuilds` / `ignoreBuildErrors` in `next.config.js`
- [x] Milestone traceability reconstruction & index: `milestones/README.md` and `milestones/01..07-*.md`
- [x] Documentation alignment: updated `README.md`, `ROADMAP.md`, `docs/architecture-decisions.md` (ADR-008 corrected + ADR-011 added), and `.opencode/skills/*`
- [x] Cleaned up stale local branches (`dev`, `feat/m6-multi-user-save-onboarding`) and excluded temporary helper script

## Acceptance Criteria
- [x] Required root config files present (`AGENTS.md`, `opencode.json`, `.dockerignore`, `.env.example`, `.gitignore`)
- [x] Zero `claude.md` or other forbidden AI harness traces
- [x] Domain layer (`src/lib/simulation/`) verified pure & deterministic by `npm run verify`
- [x] `milestones/` has one file per milestone synchronized with milestone branches
- [x] `npm run verify`, `npm run lint`, `npx tsc --noEmit`, `npm run test`, and `npm run build` all pass

## Evidence & Validation Log
- `npm run verify`: PASS (`REPO_VERIFY_OK`)
- `npm run lint`: PASS (`No ESLint warnings or errors`)
- `npx tsc --noEmit`: PASS (exit 0)
- `npm run test`: PASS (2 files, 67 tests)
- `npm run build`: PASS (strict Next.js typecheck + ESLint enabled and green)
