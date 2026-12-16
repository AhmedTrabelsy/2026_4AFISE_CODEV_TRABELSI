# Milestone 05 — Gamification

- **Status:** Done
- **Branch rule:** should have been `milestone/05-gamification` (historical work landed on `main`; documented as process deviation)
- **Scope:** game loop completion (economy, missions, win/lose, restart)

## Goal
Turn the simulation into a serious game with objectives, constraints, and explicit win/lose conditions.

## Deliverables
- Economy actions and treasury guards (plant/irrigation/purchases) in engine
- Purchases: irrigation equipment and livestock
- Missions/objectives + seed-bank progression
- Win/lose evaluation + endgame overlay + restart
- UI for objectives and game-over state

## Acceptance criteria
- [x] Player actions have economic cost/guards
- [x] Purchases affect farm state
- [x] Missions tracked and visible
- [x] Win/lose conditions evaluated and displayed
- [x] Restart works
- [x] Tests cover gamification rules

## Evidence (from git/docs)
- Commits: `2b7bb44` (purchases/treasury guards), `5edc688` (M5 gamification missions/endgame flow).
- Docs: `PRD.md` section 4.3, `docs/scoring-system.md`, `ROADMAP.md` M5.
- Tests: `src/lib/simulation/__tests__/engine.test.ts` includes M5 gamification cases (64 total tests reported in docs).

## Notes / retrospective
- Process issue: milestone work was not isolated on a dedicated milestone branch. Going forward: one branch per milestone.