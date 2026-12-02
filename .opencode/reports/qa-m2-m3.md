# QA Report — M2/M3 Simulation Core

**Agent:** QA Agent  
**Date:** 2026-12-02  
**Scope:** `src/lib/simulation/__tests__/engine.test.ts`  
**Command:** `npm test` (Vitest)

## Result

**51 / 51 tests passing.**

## Initial QA findings

The QA run found 2 genuine engine gaps:

| # | Failing test | Root cause | Fix |
|---|--------------|------------|-----|
| 1 | Crop consumes nitrogen each day (higher demand crop ends with less nitrogen) | Mineralization (`OM × 0.4`) added more nitrogen than any crop could consume, so both wheat and maize hit the 100 cap | Reduced mineralization to `OM × 0.05` so crop nitrogen demand is visible |
| 2 | Moisture decreases naturally each day | Organic-matter retention bonus (`OM × 0.5`) exceeded the base daily loss (`2`), cancelling all evaporation | Changed retention to `OM × 0.02` absolute moisture points |

A third regression appeared after the water fix: heavy rain on already-saturated soil ended at `98.78` instead of `100`. The engine order was corrected so natural moisture loss runs before weather gains; heavy rain can then saturate the field to the 100 clamp.

## Verification

```
Test Files  1 passed (1)
Tests       51 passed (51)
```

All tests are deterministic: no `Math.random()`, no `Date.now()`, no I/O.
