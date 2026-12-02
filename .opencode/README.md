# .opencode â€” Agent Knowledge Base

Everything about AI agents on this project lives in this folder.

```
.opencode/
â”œâ”€â”€ README.md                  # This file â€” index
â”œâ”€â”€ AGENTS.md                  # Agent instructions (entry point)
â”œâ”€â”€ agent-team.md              # Real agents, scopes, handoff protocol
â”œâ”€â”€ loop-engineering.md        # Plan â†’ Implement â†’ Test â†’ Feedback â†’ Refine
â”œâ”€â”€ graph-engineering.md       # Task dependency network + parallel work
â”œâ”€â”€ release-checklist.md       # Pre-push verification gate
â”œâ”€â”€ reports/                   # Agent run reports (evidence, not conversation)
â”‚   â””â”€â”€ qa-m2-m3.md            # QA validation report
â””â”€â”€ skills/                    # Reusable agent skills (procedures, not agents)
    â”œâ”€â”€ README.md              # Skill inventory
    â”œâ”€â”€ simulation-engine-skill.md
    â”œâ”€â”€ frontend-component-skill.md
    â”œâ”€â”€ test-writing-skill.md
    â”œâ”€â”€ adr-writing-skill.md
    â”œâ”€â”€ code-review-skill.md
    â”œâ”€â”€ code-structure-skill.md
    â”œâ”€â”€ compliance-skill.md
    â””â”€â”€ release-skill.md
```

## Why this structure?

The course documentation recommends reusable **skills** and explicit **subagent** roles. Putting everything agent-related in one `.opencode/` folder:

- Keeps the repo root clean
- Makes agent knowledge easy to find and reload after context loss
- Matches the "Partitioning / Isolation" context-management strategy
- Avoids duplicative agent docs scattered across `docs/` and root-level folders
- Makes the distinction explicit: **agents are roles; skills are reusable procedures**

## Real Agents (see agent-team.md)

1. Lead â€” coordination, architecture, merge decisions
2. Domain Agent â€” `/src/lib/simulation/`
3. Frontend Agent â€” `/src/components/`, `/src/app/`
4. QA Agent â€” tests, CI (completed; 51/51 tests passing)
5. Doc Agent â€” `/docs/`, `/rapport/`, `PRD.md`

> Only **spawned** agents are real. Fired and paper-only roles are recorded in `agent-team.md`.
