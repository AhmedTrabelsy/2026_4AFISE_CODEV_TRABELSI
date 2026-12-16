# Skill: Code Structure

## Trigger
Invoke after Domain/Frontend Agent implements a feature and before QA Agent tests. Verifies file organization, layer boundaries, import rules, and centralized agent knowledge.

## Scope
Files: `/src/` and repository root layout.

## Input
- New or modified source files
- Related ADRs (ADR-003 Clean Architecture, ADR-009 Deep Modules, ADR-010 Orthogonality)
- Agent team scopes
- Current milestone scope (`milestones/NN-*.md`)

## Output
- Structure report: Approved / Changes Requested / Rejected
- Specific feedback referencing file paths, layer violations, import issues

## Verification Checklist

| Check | Description | Status |
|-------|-------------|--------|
| Layer boundaries | Domain layer has zero React/Canvas imports | [ ] |
| Import rules | No circular imports; dependencies point inward | [ ] |
| Naming conventions | Consistent file/function/variable names | [ ] |
| Deep module | Simulation exports minimal public API | [ ] |
| File organization | Files in correct directories per scope | [ ] |
| Agent knowledge centralized | Everything agent-related lives under `.opencode/` (no root `skills/` or scattered agent docs) | [ ] |
| Milestone traceability present | `milestones/` exists with one file per milestone; no mixed milestone work on one branch | [ ] |
| Agent scope | No agent edited another agent's domain files | [ ] |
| Type safety | TypeScript strict mode, no `any` where avoidable | [ ] |
| Export clarity | `index.ts` exports are clean and intentional | [ ] |

## Conventions
- Domain layer (`/src/lib/simulation/`): pure TypeScript, zero React/Canvas
- Presentation layer (`/src/components/`): React + Canvas only
- Adapter layer (`/src/app/`): Next.js pages, API routes, state lifting
- Agent layer (`/.opencode/`): instructions, team roster, process docs, skills
- Imports: absolute paths (`@/lib/simulation`) preferred over relative

## Example
```
Input:  New player action added to engine.ts
Output: Structure report - layer boundaries respected, deep module interface maintained
Verify:  All checkboxes passed, QA Agent notified
```
