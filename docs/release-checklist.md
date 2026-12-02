# Pre-Push Release Checklist

**Project:** Terre & Troupeau  
**Owner:** Release Agent  
**Status:** Template v1.0

---

## Purpose

Final quality gate before any `git push` to GitHub. The Release Agent completes this checklist for every commit intended for push. No push occurs without all items checked.

---

## Checklist

### 1. Tests
- [ ] `npm test` (vitest) — all tests pass
- [ ] Tests are deterministic (same input = same output)
- [ ] Test coverage includes happy path + edge cases + error conditions

### 2. Build
- [ ] `npm run build` — no TypeScript or build errors
- [ ] Next.js production build succeeds

### 3. CI
- [ ] GitHub Actions workflow passing on latest commit
- [ ] No CI failures or flaky tests

### 4. Documentation
- [ ] `PRD.md` reflects current implementation status
- [ ] `docs/architecture-decisions.md` has ADRs for all significant choices
- [ ] `docs/domain-model.md` matches actual domain entities/processes
- [ ] `docs/scoring-system.md` matches actual score formulas
- [ ] `docs/agent-team.md` current with team structure

### 5. Code Quality
- [ ] No `claude.md` or other AI harness traces
- [ ] No unreviewed bulk code generation
- [ ] No duplicated abstractions or speculative complexity
- [ ] Clean Architecture: domain layer has zero React/Canvas imports
- [ ] Deterministic: no `Math.random()` or `Date.now()` in simulation

### 6. Git
- [ ] Commit message is descriptive and references milestone
- [ ] All changes committed (no unstaged work)
- [ ] Branch is up to date with main

### 7. Agent Chain
- [ ] Lead structure + compliance review completed (Code Structure / Compliance agents fired — not real)
- [ ] QA Agent approved
- [ ] Lead final approval (Release Agent fired — not real)

---

## Release Decision

| Decision | Criteria | Action |
|----------|----------|--------|
| **Approved for Push** | All 7 categories checked | `git push -u origin main` |
| **Blocked** | Any category unchecked | Return to implementer with blocker details |

---

## Release Log

| Date | Commit | Milestone | Decision | Release Agent |
|------|--------|-----------|----------|---------------|
| | | | | |
