# Domain Validation Report — M1 Foundation

**Agent:** Domain Agent (subagent)  
**Date:** 2026-12-02  
**Milestone:** M1 — Foundation  
**Repo:** `2026_4AFISE_CODEV_TRABELSI`  
**Branch:** `main`  
**Commit under validation:** `f6272cd` — "Rename .agents to .opencode for OpenCode detection"

---

## 1. Scope Checked

This validation independently reviewed the **M1 domain deliverables** assigned to the Domain Agent and the product/domain documentation they were produced against.

| Artifact | Path | Status reviewed |
|---|---|---|
| Product Requirements Document | `PRD.md` | ✅ Reviewed (§1–§10, incl. Milestone table, M1 Details, Co-development artifacts) |
| Domain Model | `docs/domain-model.md` | ✅ Reviewed (all 8 entities, 7 processes, constraints, player actions, invariants) |
| Scoring System | `docs/scoring-system.md` | ✅ Reviewed (4-score formulas, trade-off matrix, game over / win, missions, seed bank) |
| Architecture Decisions | `docs/architecture-decisions.md` | ✅ Reviewed (ADR-001…ADR-010 + change log) |
| Domain source (pure layer) | `src/lib/simulation/types.ts`, `engine.ts`, `crop-varieties.ts`, `index.ts` | ✅ Reviewed |
| Domain tests | `src/lib/simulation/__tests__/engine.test.ts` | ✅ Reviewed (cross-checked against QA evidence) |
| QA validation reports | `.opencode/reports/qa-m1-validation.md`, `.opencode/reports/qa-m2-m3.md` | ✅ Reviewed (cross-reference) |
| Process / agent docs | `.opencode/AGENTS.md`, `agent-team.md`, `release-checklist.md`, `loop-engineering.md`, `graph-engineering.md`, `skills/*` | ✅ Spot-checked for scope compliance |
| Adjacent M1 deliverables (context) | `.github/workflows/ci.yml`, `Dockerfile`, `docker-compose.yml`, `package.json`, `vitest.config.ts`, `rapport/*`, `README.md` | ⚠️ Spot-checked where they intersect M1 domain claims |

Out of scope for this report (owned by other agents / later milestones): gameplay implementation of M4–M6 features, mission/seed-bank logic (M5), final rapport PDF, demo video.

## 2. Method & Evidence Basis

- Static, line-by-line consistency review of docs ↔ domain source ↔ PRD ↔ ADRs at HEAD `f6272cd`.
- Cross-referenced with the QA Agent's own M1 validation report (`.opencode/reports/qa-m1-validation.md`) and M2/M3 report (`qa-m2-m3.md`) to avoid duplicating / contradicting their findings.
- Test-count verification by source scan: `engine.test.ts` contains exactly **51 `it(...)` blocks** across 10 describe blocks (M1 core, nitrogen, OM, water, weather, grazing, biodiversity, carbon, player actions, integrated score effects) — consistent with QA's "51/51 passing" claim and the QA environment-workaround notes.
- Determinism / purity spot-checks on `engine.ts` (no `Math.random()`, no `Date.now()`, pure functions returning new `Farm` objects, clamping present).

## 3. Findings

### F1 — High (Doc↔Code): `WeatherEvent` shape and farm-level weather storage undocumented in domain model
- **Area:** `docs/domain-model.md` §2.7 vs `src/lib/simulation/types.ts` / `engine.ts`
- **Description:** The domain model documents `WeatherEvent.affectedFields: Field[]`, but the implemented entity is `{ type, severity, durationDays, startDay }` with events held on the `Farm` (`farm.weatherEvents`) and applied to all fields. The PRD §4.1 mentions field/weather impacts, but the precise implemented model differs from the doc.
- **Impact:** Domain doc is stale relative to the M2 simulation implementation; a future "field-targeted weather" design decision would contradict the doc.
- **Disposition:** **Fix recommended** (Doc Agent + Domain Agent).

### F2 — High (Doc↔Code): `Farm.seedBank` type mismatch
- **Area:** `docs/domain-model.md` §2.1 vs `src/lib/simulation/types.ts` §Farm
- **Description:** Doc lists `seedBank: SeedVariety[]`; implementation uses `seedBank: string[]` (unlocked variety IDs). Conceptually the doc is right, the code type is the practical representation.
- **Impact:** Minor type-level doc drift.
- **Disposition:** **Fix recommended** (Doc Agent).

### F3 — Medium (Doc↔Code): Scoring formulas not implemented as written
- **Area:** `docs/scoring-system.md` §2.3–§2.4 vs `engine.calculateScores`
- **Description:** Doc defines biodiversity score as `average(fields.biodiversityIndex) * diversityMultiplier` and carbon as `average(fields.soil.carbon) * sequestrationMultiplier`; implementation applies plain averages. Profit formula is written with `initialTreasury` / `targetProfit`, while the engine hardcodes `5000` / `10000`.
- **Impact:** Acceptance criteria / balancing references in the scoring doc do not match the current engine; multipliers' intended values are undefined.
- **Disposition:** **Fix recommended** (Doc Agent + Domain Agent) — either define/implement multipliers or correct the doc.

### F4 — Medium (PRD): Milestone detail sections overlap / misattribute scope
- **Area:** `PRD.md` §10
- **Description:** The "M1 Details (complete)" section aggregates content from later phases: engine functions (`advanceDay`, `plantCrop`, `harvestField`, `calculateScores`, `getWeatherForSeason` — now more exist: `graze`, `movePaddock`, `fertilize`, `irrigate`, `plantCoverCrop`, `removeCoverCrop`, `addHedgerow`), "51 deterministic Vitest tests", "Canvas view", and M4 "Missing controls" notes. Milestone table rows M2/M3/M4 carry their own statuses.
- **Impact:** PRD internal consistency suffers; milestone-boundary accounting is blurred.
- **Disposition:** **Fix recommended** (Doc Agent).

### F5 — Medium (Doc): ADR-009 / ADR-005 freshness
- **Area:** `docs/architecture-decisions.md`
- **Description:** ADR-009 states the engine "exports only ~6 functions (see `index.ts`)" while `index.ts` actually exports 10 functions; ADR-005 references state ownership in `controls.tsx` whereas state lives in `src/app/page.tsx` (`Home`).
- **Impact:** ADRs no longer precisely describe the implemented architecture.
- **Disposition:** **Fix recommended** (Doc Agent).

### F6 — Medium (Doc↔Code): Domain doc player actions / constraints vs M1 engine state
- **Area:** `docs/domain-model.md` §4–§5 vs `engine.ts`
- **Description:** The domain model declares player operations (`rest()` energy constraint, `fertilize` with fertilizer availability, `plant` with seeds availability) that are not present in the M1 engine; engine preconditions are only partially enforced (e.g., `plantCrop` deducts the 100 EUR seed cost without checking treasury ≥ cost; `irrigate` deducts 30 EUR without treasury check; fertilize checks treasury).
- **Impact:** Accepted scope delta (these belong to later gamification/interaction milestones) but the doc reads as current M1 behavior in places.
- **Disposition:** **No domain defect**; **fix recommended** for doc clarity / later implementation alignment.

### F7 — Medium (Doc internal): pH band inconsistency
- **Area:** `docs/domain-model.md` (§SoilState range 3.0–10.0, §Constraints "pH outside 5.5–7.5") and `docs/scoring-system.md` (optimal ~6.5)
- **Description:** Three different pH references (3.0–10.0 domain range, 5.5–7.5 constraint band, 6.5 scoring optimum).
- **Impact:** Confusing / contradictory constraints for implementers and reviewers.
- **Disposition:** **Fix recommended** (Doc Agent).

### F8 — Medium (QA cross-scope, release gate): M1 CI deliverable currently red
- **Area:** `.github/workflows/ci.yml` + repo root
- **Description:** QA Agent's M1 validation (`qa-m1-validation.md`) identified: **no `package-lock.json` in repo → CI step `npm ci` will FAIL** (BLOCKER for M1 release); CI has no TypeScript typecheck gate; lint step uses `|| true` (advisory only).
- **Impact:** Milestone M1 release approval is **blocked** on CI configuration grounds (independent of domain correctness).
- **Disposition:** **Blocker reported to Lead** (QA-owned; needs implementer action).

### F9 — Minor (Hygiene): Working tree dirty + encoding / status drift
- **Area:** repo root, `.opencode/*`
- **Description:** Untracked `rapport/m1-foundation-output.docx` + transient Word lock file `rapport/.~lock.m1-foundation-output.docx#`; QA flagged UTF-8 mojibake in several markdown files; ADR header says "Draft v1.0" while ADRs are Accepted; `.opencode/release-checklist.md` release log empty.
- **Disposition:** Minor — hygiene / Doc-Agent follow-ups.

## 4. Checks That Passed (Positive Validation)

1. **Domain purity & architecture:** simulation layer contains zero React/Canvas imports; pure functions; immutable updates — Clean Architecture boundary respected at HEAD.
2. **Determinism:** no `Math.random()` / `Date.now()` in simulation; pure functions; deterministic test design confirmed.
3. **Numerics:** clamping present for soil values (0–100), pH (3–10), growth stage, health, moisture, biodiversity, carbon; season/day wrap logic (30 days/season, year rollover) implemented and covered by tests.
4. **Domain content consistency (code↔PRD):** 4 crop varieties (wheat, maize, legume, rapeseed) with matching growth days / season compatibility / yields / prices; 3 initial fields with independent soil states; equipment ownership (tractor, seeder owned; irrigation not) — all consistent with PRD §10 M1 details and `createInitialFarm`.
5. **Test integrity:** 51 deterministic tests covering farm creation, season advance, planting, harvesting, nitrogen cycle, OM, water, weather, grazing, biodiversity, carbon, player actions, score effects — consistent with PRD claims; QA re-run confirmed 51/51 pass, build + typecheck pass.
6. **No AI-harness traces / structure:** no `claude.md`, no root `skills/` split, all agent knowledge under `.opencode/` (post f6272cd rename).
7. **No critical domain-logic defects** found in the M1 domain scope (engine behaves deterministically; no crashes/regressions surfaced by QA).

## 5. Verdict

**Verdict: Approved with fixes** (for the Domain Agent's M1 domain deliverables and domain↔docs consistency).

Rationale:
- The **domain core itself is sound** at HEAD `f6272cd`: types/engine logic, determinism, clamping, and test suite are coherent and passing (per QA gates).
- **No critical domain-logic blocker** was found in the M1 simulation scope.
- However, the **M1 documentation deliverables contain stale / inconsistent references** (findings F1–F7) that should be corrected before final M1 sign-off, and the **overall M1 release approval is additionally blocked** by QA findings (F8: missing `package-lock.json` breaking CI `npm ci`; plus optional typecheck/lint CI hardening).

## 6. Remaining Blockers / Required Fixes Before Final M1 Approval

**Blockers (reported to Lead / implementer):**

1. **CI/release blocker (QA-owned, cross-scope):** Generate and commit `package-lock.json` so the M1 CI workflow's `npm ci` step passes; consider adding a TypeScript typecheck gate and replacing the advisory `npm run lint || true` with a real lint gate. Until fixed, M1 final approval is **BLOCKED** on release grounds (see `qa-m1-validation.md`).
2. **Documentation sync blockers (Doc Agent + Domain Agent, in progress):** Apply fixes F1–F7 above (WeatherEvent model, seedBank type, scoring formulas/multipliers, PRD milestone-detail overlap, ADR freshness, pH consistency, doc-vs-implementation action/precondition alignment).

**Recommended fixes within current validation (no code change required from Domain Agent at this stage):**

3. Commit `rapport/m1-foundation-output.docx` (deliverable) and remove `rapport/.~lock.m1-foundation-output.docx#`; re-save mojibake-affected markdown files as UTF-8; update ADR header status to Accepted.

## 7. Conclusion

The M1 Foundation domain deliverables reviewed by the Domain Agent are **functionally validated**: simulation layer purity, determinism, numerics, and test coverage are consistent and green (per QA: 51/51, build OK, typecheck OK). The remaining M1 approval obstacles are **process/documentation hygiene and release-gate items** rather than domain-logic defects.

**Final recommendation to the Lead:** proceed with M1 domain validation outcome — **Approved with fixes** — subject to resolution of the outstanding CI/release blockers (F8) and the documentation-sync items (F1–F7) before final merge / final M1 approval.

---

**Domain Agent sign-off:** Validation performed 2026-12-02 on `main@f6272cd`.  
**Cross-reference:** QA Agent M1 validation — `.opencode/reports/qa-m1-validation.md`; QA M2/M3 — `.opencode/reports/qa-m2-m3.md`.
