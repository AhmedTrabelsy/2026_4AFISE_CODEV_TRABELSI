# Skill: Milestone Traceability

## Trigger
Invoke when the teacher/evaluator asks for milestone traceability, when starting a new milestone, when closing a milestone, or when past work needs to be reconstructed into the required `milestones/` format.

## Scope
Files: `milestones/*.md`, `ROADMAP.md`, `README.md`, `AGENTS.md`, `.opencode/release-checklist.md`, and git/GitHub metadata (branches, commits, PRs, issues, milestones).  
Course references (local, not committed): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations\2026_Projet.pdf.txt` and related CM/TD PDFs.

## Input
- Milestone number/name and goal
- Current implementation state (code, docs, tests)
- Git evidence (`git log`, commit messages, branch names, merge commits)
- GitHub evidence (issues/PRs/milestones) when available
- Course brief requirements (milestones, traceability, one branch per milestone, report/video)

## Output
- `milestones/NN-<name>.md` file (one per milestone) containing:
  - status, branch rule/name, scope/goal
  - deliverables (actual files)
  - acceptance criteria checklist
  - evidence (commits, PRs/issues, docs/reports, test/build results)
  - notes/retrospective (including process deviations, honestly documented)
- Updated `milestones/README.md` index
- Updated `ROADMAP.md` / `PRD.md` status only when supported by evidence

## Verification
- [ ] `milestones/` exists and contains one file per milestone (`01-...`, `02-...`, etc.)
- [ ] Each milestone file maps to real evidence (no invented commits/history)
- [ ] Branch rule is explicit: **one branch per milestone / one milestone per branch**
- [ ] Any past process deviation is documented transparently (no history rewrite)
- [ ] Acceptance criteria and validation commands/results are recorded
- [ ] README/ROADMAP point to `milestones/`
- [ ] No `claude.md` or other AI harness traces added

## Conventions
- Name branches `milestone/NN-<short-name>` (or equivalent clearly synchronized name).
- Keep `main` stable; merge milestone branch only after validation/review.
- Prefer small, reviewable commits; reference milestone/issue in commit messages.
- Record validation evidence with actual commands (`npm run lint`, `npx tsc --noEmit`, `npm run test`, `npm run build`, `docker compose up --build`).
- If history is imperfect, reconstruct traceability from evidence; do not falsify.

## Example
```
Input:  Teacher asks for milestone folder and one-branch-per-milestone traceability
Output: milestones/01..06-*.md + milestones/README.md + ROADMAP/README updates
Verify: Each file contains real commit refs/evidence and milestone 06 has validation log
```
