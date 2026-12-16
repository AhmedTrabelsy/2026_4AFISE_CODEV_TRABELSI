# Milestone 03 — Simulation Logic

- **Status:** Done
- **Branch rule:** should have been `milestone/03-simulation-logic` (historical work was committed on `main`; documented as process deviation)
- **Scope:** agronomic/ecological simulation rules and score dynamics

## Goal
Make the simulation credible and interactive-ready by modeling real farm trade-offs (soil, water, weather, livestock, biodiversity, carbon).

## Deliverables
- Nitrogen cycle / organic matter / moisture dynamics (`src/lib/simulation/engine.ts`)
- Weather events and seasonal effects
- Rotational grazing / overgrazing impacts
- Biodiversity and carbon dynamics
- Score calculation for Profit / Soil Health / Biodiversity / Carbon
- Expanded deterministic Vitest suite (`src/lib/simulation/__tests__/engine.test.ts`)

## Acceptance criteria
- [x] Crop/weather/soil/water/livestock interactions implemented
- [x] 4 scores computed from farm state
- [x] Deterministic behavior (same input => same output)
- [x] Tests pass (QA report recorded 51/51 at M2/M3 validation)

## Evidence (from git/docs)
- Main implementation commit: `4e4ef32`.
- Validation report: `.opencode/reports/qa-m2-m3.md`.
- Domain/scoring refs: `docs/domain-model.md`, `docs/scoring-system.md`.

## Notes / retrospective
- Process issue: bundled with M2 in history; separated here as its own milestone record for evaluation traceability.
- No `Math.random()` / `Date.now()` used in simulation engine (determinism rule respected).