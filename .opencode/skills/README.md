# Agent Skills - Terre & Troupeau

Reusable procedures and domain guidance for AI agents working on this project.

> **Skills are not agents.** A skill is a repeatable procedure; an agent is a spawned role with a scope and a handoff. Skills live here so the Lead or any real agent can execute them without inventing a paper teammate.

Per the course best practices (Foundational Concepts, slide 22-23):

> *"Skills: Reusable procedures and domain guidance. Package specialized instructions, conventions, and workflows for repeatable agent use. Good skills define triggers, inputs, outputs and verification."*

And (New AI-augmented SE, slide 11):

> *"Use/develop agent skills to help with the software engineering lifecycle. Reusable agent skills can encode procedures, conventions, and checks for requirements, design, coding, testing, and deployment. Skills should remain reviewable and adapted to the project."*

Course reference materials (local, not committed): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations` (project brief + CM/TD PDFs/text).

## Available Skills

| Skill | Purpose | Trigger |
|-------|---------|---------|
| `milestone-traceability-skill` | Create/update required `milestones/` files and enforce 1-branch-per-milestone traceability | Teacher asks for milestones, milestone starts/ends, or history must be reconstructed |
| `context-engineering-skill` | Curate prompt/context, avoid context rot, checkpoint and hand off cleanly | Session start, milestone switch, noisy context, or subagent delegation |
| `simulation-engine-skill` | Implement/extend simulation domain logic | New domain entity, process, or rule needed |
| `frontend-component-skill` | Build React/Canvas UI components | New player interaction or display needed |
| `test-writing-skill` | Write deterministic Vitest tests (TDD-friendly) | New simulation function or feature added |
| `adr-writing-skill` | Document architecture decisions | New architectural choice or trade-off |
| `code-review-skill` | Review agent-generated code | Any code ready for merge |
| `code-structure-skill` | Enforce file organization, layer boundaries, and `.opencode/` centralization | After implementer, before QA |
| `compliance-skill` | Enforce good practices & documentation adherence | After QA, before final release check |
| `security-prompt-injection-skill` | Check prompt-injection, secrets, permissions, and risky input handling | External input/tooling/API/dependency/CI changes or security review |
| `release-skill` | Pre-push quality gate - final approval | After Lead compliance review, before push |

## Skill Format

Each skill file contains:
- **Trigger** - When to invoke this skill
- **Input** - What information the skill needs (incl. spec/acceptance criteria and milestone scope when applicable)
- **Output** - What the skill produces
- **Verification** - How to confirm the output is correct (commands/evidence; deterministic where applicable)
- **Conventions** - Coding standards to follow

Cross-cutting requirements (apply where relevant): spec-driven acceptance criteria, TDD/deterministic tests, Clean Architecture/SOLID/DDD, security/prompt-injection & secret hygiene, no slop/small reviewable diffs, milestone/branch traceability, and no `claude.md`/other harness traces.
