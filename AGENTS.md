# AGENTS.md (root)

This project uses **OpenCode** as the Human-AI co-development harness.

## Source of truth

- Agent instructions and team/process knowledge: `.opencode/AGENTS.md`, `.opencode/agent-team.md`, `.opencode/skills/`, `.opencode/reports/`
- Product/domain documentation: `PRD.md`, `docs/`
- Milestone traceability (teacher-required): `milestones/` (one file per milestone)
- Course reference materials (local): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations` (not committed; contains `2026_Projet.pdf.txt` and course CM/TD PDFs)

## Rules (from the course / project brief)

- No `claude.md` and no traces of other AI harnesses in the repo (OpenCode only).
- Human-AI co-development must be explicit and traceable (milestones, docs, ADRs, commits, validation evidence).
- **One branch per milestone / one milestone per branch** (branch synchronized with its milestone). No mixing multiple milestones/features in one branch.
- Keep changes small, reviewable, and testable. No unreviewed bulk/slop.
- Domain simulation (`src/lib/simulation/`) stays pure TypeScript (no React/Canvas/DOM imports), deterministic (no `Math.random()` / `Date.now()` in simulation logic).

## Workflow

1. Create/select the milestone file in `milestones/`.
2. Work on a dedicated branch named for that milestone (e.g. `milestone/06-multi-user-save-onboarding`).
3. Implement + validate (lint/typecheck/tests/build/docker as relevant).
4. Update milestone doc with evidence (commands/results), decisions, and commit/PR refs.
5. Merge only after validation/review; keep `main` stable.

## Quick commands

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run test
npm run build
docker compose up --build
```
