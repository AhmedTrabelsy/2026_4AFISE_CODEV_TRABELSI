# Pre-Push Release Checklist

**Project:** Terre & Troupeau  
**Owner:** Lead (manual gate — Release Agent was never spawned)
**Status:** Template v1.1

---

## Purpose

Final quality gate before any `git push` to GitHub. The Lead completes this checklist for every commit intended for push. No push occurs without all items checked.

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
- [ ] `.opencode/agent-team.md` current with team structure
- [ ] All agent knowledge is under `.opencode/` (no root `skills/`, no agent docs in `/docs/`)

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
- [ ] Lead structure + compliance review completed using `.opencode/skills/code-structure-skill.md` and `.opencode/skills/compliance-skill.md`
- [ ] QA Agent approved
- [ ] Lead final release approval using `.opencode/skills/release-skill.md`

---

## Release Decision

| Decision | Criteria | Action |
|----------|----------|--------|
| **Approved for Push** | All 7 categories checked | `git push -u origin main` |
| **Blocked** | Any category unchecked | Return to implementer with blocker details |

---

## Release Log

| Date | Commit | Milestone | Decision | Approved by |
|------|--------|-----------|----------|-------------|
| 2026-12-16 | `milestone/06-multi-user-save-onboarding` | M6 | Approved & merged | Lead + QA (67/67 tests + live API smoke) |
| 2026-12-16 | `milestone/07-repo-compliance-and-docker` | M7 | Approved & merged | Lead (`npm run verify` + strict build) |
| 2026-12-16 | `milestone/08-rapport-and-final-release` | M8 | Approved (awaiting video URI) | Lead (`rapport.pdf` + full suite green) |
