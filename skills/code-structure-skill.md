# Skill: Code Structure

## Trigger
Invoke after Domain/Frontend Agent implements a feature and before QA Agent tests. Verifies file organization, layer boundaries, and import rules.

## Scope
Files: `/src/` — all source code organization

## Input
- New or modified source files
- Related ADRs (ADR-003 Clean Architecture, ADR-008 Deep Modules, ADR-010 Orthogonality)
- Agent team scopes

## Output
- Structure report: Approved / Changes Requested / Rejected
- Specific feedback referencing file paths, layer violations, import issues

## Verification Checklist

| Check | Description | Status |
|-------|-------------|--------|
| Layer boundaries | Domain layer has zero React/Canvas imports | ☐ |
| Import rules | No circular imports; dependencies point inward | ☐ |
| Naming conventions | Consistent file/function/variable names | ☐ |
| Deep module | Simulation exports minimal public API | ☐ |
| File organization | Files in correct directories per scope | ☐ |
| Agent scope | No agent edited another agent's domain files | ☐ |
| Type safety | TypeScript strict mode, no `any` where avoidable | ☐ |
| Export clarity | `index.ts` exports are clean and intentional | ☐ |

## Conventions
- Domain layer (`/src/lib/simulation/`): pure TypeScript, zero React/Canvas
- Presentation layer (`/src/components/`): React + Canvas only
- Adapter layer (`/src/app/`): Next.js pages, state lifting
- Imports: absolute paths (`@/lib/simulation`) preferred over relative

## Example
```
Input:  New player action added to engine.ts
Output: Structure report — layer boundaries respected, deep module interface maintained
Verify:  All checkboxes passed, QA Agent notified
```
