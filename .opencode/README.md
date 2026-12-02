# .opencode — Agent Knowledge Base

Everything about AI agents on this project lives in this folder.

```
.opencode/
├── README.md                  # This file — index
├── AGENTS.md                  # Agent instructions (entry point)
├── agent-team.md              # Real agents, scopes, handoff protocol
├── loop-engineering.md        # Plan → Implement → Test → Feedback → Refine
├── graph-engineering.md       # Task dependency network + parallel work
├── release-checklist.md       # Pre-push verification gate
├── reports/                   # Agent run reports (evidence, not conversation)
│   └── qa-m2-m3.md            # QA validation report
└── skills/                    # Reusable agent skills (procedures, not agents)
    ├── README.md              # Skill inventory
    ├── simulation-engine-skill.md
    ├── frontend-component-skill.md
    ├── test-writing-skill.md
    ├── adr-writing-skill.md
    ├── code-review-skill.md
    ├── code-structure-skill.md
    ├── compliance-skill.md
    └── release-skill.md
```

## Why this structure?

The course documentation recommends reusable **skills** and explicit **subagent** roles. Putting everything agent-related in one `.opencode/` folder:

- Keeps the repo root clean
- Makes agent knowledge easy to find and reload after context loss
- Matches the "Partitioning / Isolation" context-management strategy
- Avoids duplicative agent docs scattered across `docs/` and root-level folders
- Makes the distinction explicit: **agents are roles; skills are reusable procedures**

## Real Agents (see agent-team.md)

1. Lead — coordination, architecture, merge decisions
2. Domain Agent — `/src/lib/simulation/`
3. Frontend Agent — `/src/components/`, `/src/app/`
4. QA Agent — tests, CI (completed; 51/51 tests passing)
5. Doc Agent — `/docs/`, `/rapport/`, `PRD.md`

> Only **spawned** agents are real. Fired and paper-only roles are recorded in `agent-team.md`.
