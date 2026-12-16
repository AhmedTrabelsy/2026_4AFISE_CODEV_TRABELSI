# Milestone 08 — Project Report & Final Release

- **Status:** Done (pending human demo video recording & URI insertion)
- **Branch:** `milestone/08-rapport-and-final-release` (synchronized with Milestone 08; merged into `main`)

## Goal
Produce the required 2–3 page French project report (`rapport/rapport.pdf`), finalize documentation and release checklist evidence, and run the complete verification suite.

## Scope & Deliverables
- [x] LaTeX report source & compiled 2–3 page PDF: `rapport/rapport.tex` → `rapport/rapport.pdf`
  - Includes demo video URI block at the top of Page 1 (`rapport/video-script-outline.md` ready for recording)
  - Covers rules, controls & interactions, domain model, 4-score system & trade-offs, and OpenCode Human–AI co-development practices
- [x] Repo verification updated to enforce `08-*.md` and `rapport/rapport.pdf` (`scripts/verify-repo.mjs`)
- [x] Updated `PRD.md`, `ROADMAP.md`, `README.md`, `milestones/README.md`, `.opencode/release-checklist.md`
- [ ] **Remaining manual student step:** record the 90–120s demo video with audio, host it online, paste the URL into `rapport/rapport.tex` and recompile `rapport/rapport.pdf` (plus run `docker compose up --build` on a Docker-enabled machine)

## Acceptance Criteria
- [x] `rapport/rapport.pdf` exists and is 2–3 pages
- [x] `npm run verify` passes
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run test`, and `npm run build` pass
- [ ] Demo video URI added before final 28 Dec 2026 submission

## Evidence & Validation Log
- `pdflatex` compilation: PASS (`rapport/rapport.pdf` compiled cleanly, 2–3 pages)
- `npm run verify`: PASS
- `npm run lint`: PASS
- `npx tsc --noEmit`: PASS
- `npm run test`: PASS (67/67)
- `npm run build`: PASS
