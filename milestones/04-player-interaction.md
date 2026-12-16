# Milestone 04 — Player Interaction

- **Status:** Done
- **Branch rule:** should have been `milestone/04-player-interaction` (historical work landed on `main`; documented as process deviation)
- **Scope:** playable UI (Canvas + HUD + controls) wired to simulation engine

## Goal
Make the simulation playable through a clear 2D interface where player actions impact the farm state and scores.

## Deliverables
- Canvas farm rendering and field selection (`src/components/game/canvas-game.tsx`)
- HUD / top bar / inspector (`src/components/game/hud.tsx`, `top-bar.tsx`)
- Controls wired to engine actions (`src/components/game/controls.tsx`)
- Main game page integration (`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`)

## Player actions (M4)
- Next day / season progression
- Plant / harvest
- Irrigate / fertilize (synthetic/organic)
- Cover crop / hedgerow
- Move livestock paddock

## Acceptance criteria
- [x] User can select a field and perform actions
- [x] UI reflects updated farm state/scores
- [x] Canvas renders farm/parcels/crops/livestock
- [x] No simulation rules duplicated in UI (UI calls engine)

## Evidence (from git/docs)
- Commits: `29f862f` (M4 playable farm dashboard), `01779be` (controls cleanup).
- Docs: `PRD.md` section 4.2 / status table, `ROADMAP.md` M4.

## Notes / retrospective
- Process issue: M4 changes were pushed on `main` rather than a dedicated milestone branch/PR. Corrected by milestone rule going forward.