# Agent Skills — Terre & Troupeau

Reusable procedures and domain guidance for AI agents working on this project.

> **Skills are not agents.** A skill is a repeatable procedure; an agent is a spawned role with a scope and a handoff. Skills live here so the Lead or any real agent can execute them without inventing a paper teammate.

Per the course best practices (Foundational Concepts, slide 22-23):

> *"Skills: Reusable procedures and domain guidance. Package specialized instructions, conventions, and workflows for repeatable agent use. Good skills define triggers, inputs, outputs and verification."*

And (New AI-augmented SE, slide 11):

> *"Use/develop agent skills to help with the software engineering lifecycle. Reusable agent skills can encode procedures, conventions, and checks for requirements, design, coding, testing, and deployment. Skills should remain reviewable and adapted to the project."*

## Available Skills

| Skill | Purpose | Trigger |
|-------|---------|---------|
| `simulation-engine-skill` | Implement/extend simulation domain logic | New domain entity, process, or rule needed |
| `frontend-component-skill` | Build React/Canvas UI components | New player interaction or display needed |
| `test-writing-skill` | Write deterministic Vitest tests | New simulation function or feature added |
| `adr-writing-skill` | Document architecture decisions | New architectural choice or trade-off |
| `code-review-skill` | Review agent-generated code | Any code ready for merge |
| `compliance-skill` | Enforce good practices & documentation adherence | After QA, before final release check |
| `code-structure-skill` | Enforce file organization, layer boundaries, and `.opencode/` centralization | After implementer, before QA |
| `release-skill` | Pre-push quality gate — final approval | After Lead compliance review, before push |

## Skill Format

Each skill file contains:
- **Trigger** — When to invoke this skill
- **Input** — What information the skill needs
- **Output** — What the skill produces
- **Verification** — How to confirm the output is correct
- **Conventions** — Coding standards to follow
