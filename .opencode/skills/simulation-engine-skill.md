# Skill: Simulation Engine

## Trigger
Invoke when a new domain entity, process, or rule needs to be added to the simulation engine (e.g., new crop variety, weather event type, soil process, livestock behavior).

## Scope
Files: `/src/lib/simulation/` (types.ts, engine.ts, crop-varieties.ts, index.ts)

## Input
- Domain entity/process description (from `docs/domain-model.md`)
- Required behavior and constraints
- Expected side effects on other entities

## Output
- Updated TypeScript types in `types.ts` (if new entity)
- Updated engine functions in `engine.ts`
- Updated crop varieties in `crop-varieties.ts` (if new crop)
- Exported from `index.ts`
- Deterministic behavior (same input = same output)

## Verification
- [ ] Vitest tests pass for new functionality
- [ ] No React/Canvas dependencies in simulation layer (Clean Architecture)
- [ ] Types are exported and consistent
- [ ] Function is pure (no side effects outside returned Farm object)
- [ ] Edge cases handled (null crop, empty fields, zero treasury)

## Conventions
- Pure functions: take Farm, return new Farm (immutable updates)
- No Math.random() — deterministic only
- All numbers clamped to valid ranges (0-100 for percentages, etc.)
- Errors thrown with descriptive messages for invalid operations
- JSDoc comments on all exported functions

## Example
```
Input:  "Add nitrogen fixation for legume crops"
Output: engine.ts updated, types.ts unchanged, test added
Verify:  npm test passes, legume crop increases soil nitrogen over time
```


## Project-specific checks
- [ ] Uses real Farm/domain types from src/lib/simulation/types.ts (no stale fields)
- [ ] New player-facing rule reflected in scores/missions/docs when relevant
- [ ] Record balancing/decision in ADR or milestone note when non-obvious

