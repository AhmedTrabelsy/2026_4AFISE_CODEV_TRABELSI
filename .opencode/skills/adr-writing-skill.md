# Skill: Architecture Decision Record (ADR)

## Trigger
Invoke when a new architectural choice is made or an existing one changes (e.g., new tech stack element, new layer, new pattern).

## Scope
Files: `/docs/architecture-decisions.md`

## Input
- Decision title and status (Accepted/Proposed/Deprecated)
- Date and author(s)
- Problem/context
- Alternatives considered (with pros/cons)
- Chosen solution and rationale
- Consequences (positive and negative)

## Output
- New ADR section in `docs/architecture-decisions.md`
- Format: ADR-NNN: Title
- Cross-references to related ADRs

## Verification
- [ ] ADR follows the standard format (Status, Date, Decision, Rationale, Alternatives, Consequences)
- [ ] Alternatives are realistically compared
- [ ] Consequences include trade-offs, not just benefits
- [ ] Linked to PRD requirements where relevant

## Conventions
- Numbered sequentially (ADR-001, ADR-002, etc.)
- Status: Accepted / Proposed / Deprecated / Superseded
- Date in YYYY-MM-DD format
- No deletion of old ADRs — mark as Superseded instead


## Project-specific checks
- [ ] Link ADR to milestone/issue/PR when available
- [ ] Update ADR status when a decision is superseded (do not delete history)
- [ ] Capture Human-AI co-development rationale when relevant (tooling/workflow decisions)
