# Milestone 02 — Domain Core

- **Status:** Done
- **Branch rule:** should have been `milestone/02-domain-core` (historical work was committed on `main`; documented as process deviation)
- **Scope:** domain model types, immutable simulation engine foundation, time/season cycle, crop varieties, initial farm

## Goal
Implement the deterministic domain core (pure TypeScript) that models the farm system independently from UI.

## Deliverables
- Domain types (`src/lib/simulation/types.ts`)
- Engine core (`src/lib/simulation/engine.ts`): `createInitialFarm`, `advanceDay`, `plantCrop`, `harvestField`, `calculateScores`, weather helper
- Crop varieties (`src/lib/simulation/crop-varieties.ts`)
- Public simulation API (`src/lib/simulation/index.ts`)
- Initial deterministic tests (`src/lib/simulation/__tests__/engine.test.ts`)

## Acceptance criteria
- [x] Pure domain layer (no React/Canvas/DOM imports)
- [x] Immutable state transitions (`Farm -> Farm`)
- [x] Season/day/year progression works
- [x] Crop planting/harvest rules enforced
- [x] Deterministic tests cover core behavior

## Evidence (from git/docs)
- Main implementation commit: `4e4ef32` (M2/M3 core landed together in history).
- Spec alignment: `PRD.md` sections 4.1/4.2, `docs/domain-model.md`, `docs/architecture-decisions.md` (ADR-003, ADR-007, ADR-009).
- QA report: `.opencode/reports/qa-m2-m3.md`.

## Notes / retrospective
- Process issue: M2 and M3 were bundled in one commit/flow on `main`; milestone separation is reconstructed here for teacher traceability.
- Rule going forward: one milestone = one dedicated branch.
