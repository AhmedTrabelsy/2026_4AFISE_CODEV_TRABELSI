# Architecture Decision Records (ADR)

**Project:** Terre & Troupeau  
**Status:** Draft v1.0  
**Co-development:** OpenCode (Human–AI)

---

## ADR-001: Frontend Framework — Next.js (React)

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Use **Next.js** with the App Router as the frontend framework, TypeScript for type safety.

### Rationale

- The énoncé requires a JavaScript framework (Next.js, Angular, Vue.js are examples)
- Next.js provides server-side rendering, API routes, and a modern React ecosystem
- TypeScript catches domain model errors at compile time (critical for a simulation with interconnected systems)
- Widely recognized by the teaching team; easy to demonstrate and explain
- Excellent Tailwind CSS integration for rapid, clean UI development

### Alternatives Considered

| Framework | Pros | Cons |
|-----------|------|------|
| **Next.js (chosen)** | React ecosystem, SSR, API routes, Tailwind integration | Slightly more complex than plain Vite+React |
| Vue.js | Simple, gentle learning curve | Less familiar to teaching team, smaller ecosystem |
| Angular | Enterprise-grade, opinionated | Verbose, steeper learning curve, heavier |

### Consequences

- Frontend code lives in `/src/app/` (Next.js App Router)
- TypeScript strict mode enabled
- Tailwind CSS for styling
- No other JavaScript framework traces in the repo

---

## ADR-002: 2D Rendering — HTML5 Canvas

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Render the farm simulation using **HTML5 Canvas** via a custom React component, not a heavy game engine (Phaser, Three.js, etc.).

### Rationale

- The énoncé states: **"La fidélité de la modélisation du domaine primera sur la sophistication graphique"** (domain modeling fidelity takes priority over graphical sophistication)
- Canvas gives direct control over the simulation loop without engine overhead
- Lighter bundle size, fewer dependencies, easier to explain and modify
- Sufficient for a top-down 2D farm view (fields, animals, UI overlays)

### Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **HTML5 Canvas (chosen)** | Lightweight, full control, no engine dependency | Manual rendering of all game objects |
| Phaser.js | Game-specific features (sprites, physics, input) | Heavier, more abstraction than needed, graphical sophistication not required |
| Three.js | 3D capabilities | Overkill for 2D top-down, violates "fidelity over graphics" priority |

### Consequences

- Game canvas component in `/src/components/game/canvas-game.tsx`
- Custom game loop (requestAnimationFrame) managing simulation + render
- React state manages UI overlays (HUD, controls, dashboard)
- Canvas handles only the farm map visualization

---

## ADR-003: Architecture — Clean Architecture with Domain Separation

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Organize code using **Clean Architecture** principles: dependencies point inward toward core business rules (the domain model). UI, simulation engine, and infrastructure are separate layers.

### Rationale

- Documentation explicitly recommends Clean Architecture: *"organizes software into layers with dependencies pointing toward core business rules"*
- Keeps domain logic (soil, crops, livestock) independent of Next.js, Canvas, and Docker
- Makes the simulation testable without rendering
- Aligns with Domain-Driven Development: software structured around domain concepts
- Enables spec-driven and TDD approaches

### Layer Structure

```
/src/
  /lib/simulation/      # DOMAIN LAYER — pure TypeScript, no React/Canvas deps
    engine.ts           # Simulation orchestrator
    entities/           # Domain entities (Field, Crop, Animal, SoilState...)
    processes/          # Domain processes (growth, nitrogen, grazing, weather...)
  /lib/scoring.ts       # DOMAIN LAYER — score calculation
  /components/          # PRESENTATION LAYER — React + Canvas
  /app/                 # ADAPTER LAYER — Next.js pages, API routes
```

### Consequences

- Domain layer has zero React/Canvas dependencies — fully unit testable
- UI layer depends on domain layer, never the reverse
- Clear import boundaries enforced by code organization
- Architecture documented for future agents/developers

---

## ADR-004: Containerization — Docker + Docker Compose

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Dockerize the Next.js application with a multi-stage Dockerfile and Docker Compose for local development.

### Rationale

- The énoncé explicitly requires: **"Votre application sera une webapp dockerisée"**
- Ensures consistent environment across development and submission
- Simple one-command startup (`docker compose up`)
- Easy for the teaching team to run and evaluate

### Consequences

- `Dockerfile` at repo root
- `docker-compose.yml` at repo root
- `.dockerignore` to exclude `node_modules`, `.next`, etc.
- Port 3000 exposed

---

## ADR-005: State Management — React State + Canvas Game Loop

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Use React state for UI/dashboard/controls state, and a closed-loop simulation state (TypeScript objects) updated by the game engine. Canvas reads from simulation state; React reads from both.

### Rationale

- Separation of concerns: simulation logic is pure and testable; UI is reactive
- Avoids over-engineering with Redux/Zustand for a single-player serious game
- Canvas game loop runs independently of React re-renders for smooth 60 FPS
- Player actions dispatch to simulation engine via well-defined domain operations

### Consequences

- `/src/lib/simulation/engine.ts` owns the simulation state
- React components trigger engine actions, then re-render UI from engine state
- Canvas component subscribes to engine state for rendering

---

## ADR-006: Co-Development Durability — Documentation Over Agent Config

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Preserve project knowledge in standard markdown files (`PRD.md`, `/docs/*`, `README.md`) rather than AI agent configuration files.

### Rationale

- The énoncé bans traces of other AI harnesses (`claude.md` example)
- OpenCode is the designated harness; no agent-specific config needed in repo
- Markdown docs are model-agnostic: if context is lost or models change, any agent can reconstruct the project from these files
- Aligns with documentation best practices: *"Keep documentation about design decisions"* and *"Avoid Context Rot -> a new session for each new milestone"*

### Consequences

- No `claude.md`, `.cursor/`, or similar agent config files in the repo
- All architectural and domain knowledge lives in `/docs/` and root-level markdown
- GitHub Milestones track iterative progress (visible trace of co-development)

---

## ADR-007: Simulation Engine — Immutable Functional State

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

The simulation engine uses **immutable, functional state updates**: every engine function (`advanceDay`, `plantCrop`, `harvestField`) receives the current `Farm` state and returns a **new** `Farm` object rather than mutating in place.

### Rationale

- Immutability makes the simulation deterministic and easy to reason about
- Enables "what-if" decision previewing, replay, and undo in future milestones
- Pure functions are directly unit testable without mocking (see `/src/lib/simulation/__tests__/engine.test.ts`)
- React can compare state references to detect changes and re-render the UI efficiently
- Avoids subtle bugs from shared mutable state across canvas, HUD, and controls

### Alternatives Considered

| Approach | Pros | Cons |
|----------|------|------|
| **Immutable functional (chosen)** | Deterministic, testable, React-friendly | Slightly more object copying (negligible at this scale) |
| Mutable state (in-place updates) | Simpler imperative code | Harder to test, harder to debug, risk of unintended side effects |
| Immutable.js / Immer library | Structured immutability | Extra dependency, more abstraction than needed |

### Consequences

- All engine functions are pure: same input → same output, no side effects
- React state in `controls.tsx` holds the `Farm` and replaces it on each player action
- Canvas re-renders whenever the `farm` prop reference changes
- Straightforward to add replay/undo and deterministic CI testing later

---

## ADR-007: Simulation Engine — Immutable Functional State

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

The simulation engine uses immutable, pure functional state — all functions take a `Farm` object and return a new `Farm` object without mutating the input.

### Rationale

- Pure functions are deterministic: same input → same output, enabling reliable testing
- No side effects outside the returned Farm object
- Straightforward to add replay/undo and deterministic CI testing later
- Aligns with Clean Architecture — domain layer is independently testable

### Consequences

- All engine functions follow `(farm: Farm, ...args) => Farm` signature
- Frontend state replaces the Farm object on each action (React state pattern)
- No mutation of input parameters
- Easier to reason about state transitions

---

## ADR-008: Branching Strategy — Trunk-Based with Feature Branches

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Use **trunk-based development** with short-lived feature branches. All feature branches merge into `main` via pull request with Lead review.

### Rationale

- Documentation (Classic SE, slide 13) recommends branching strategies for organizing parallel changes
- Trunk-based development enables continuous integration and frequent merges
- Feature branches isolate work-in-progress from the stable main branch
- Simple enough for a solo developer with agent sub-team
- GitHub Milestones track progress, branches track individual features

### Consequences

- `main` branch is always deployable
- Feature branches named `feature/ms2-domain-core`, `feature/ms3-simulation-logic`, etc.
- Pull requests require Lead review before merge
- CI runs on all pushes and PRs

---

## ADR-009: Deep Modules — Simulation Engine as Deep Module

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Design the simulation engine (`/src/lib/simulation/`) as a **deep module** — substantial functionality behind a small, simple interface.

### Rationale

- Documentation (Foundational Concepts, slide 11; Classic SE, slide 11) defines deep modules as offering substantial functionality behind a small interface
- Hides complexity of soil chemistry, nitrogen cycle, grazing, weather from the UI layer
- UI only needs: `advanceDay()`, `plantCrop()`, `harvestField()`, `calculateScores()`
- Reduces knowledge required from other parts of the system
- Makes the domain layer independently testable

### Consequences

- Engine exports only ~6 functions (see `index.ts`)
- Complex internal logic hidden behind simple signatures
- Frontend agents don't need to understand soil chemistry to build UI
- Changes to internal implementation don't break UI layer

---

## ADR-010: Architecture Orthogonality — Layer Separation

**Status:** Accepted  
**Date:** 2026-12-02

### Decision

Enforce architecture orthogonality: changes in one concern (UI, simulation, scoring) have minimal unintended effects on others.

### Rationale

- Documentation (Classic SE, slide 7): *"Orthogonality means designing components so that changes in one concern have minimal unintended effects on others. It encourages low coupling and clear boundaries."*
- Clean Architecture ADR-003 establishes layer boundaries
- Deep module ADR-009 hides implementation complexity
- Skills define clear scopes for each agent

### Consequences

- UI changes never require simulation changes (and vice versa)
- Scoring changes are isolated to `scoring.ts` and `engine.ts`
- Agent work is partitioned — no conflicting edits
- Each concern can evolve independently

---

## Change Log

| Version | Date | Author | Description |
|---------|------|--------|-------------|
| v1.0 | 2026-12-02 | Ahmed TRABELSI + OpenCode | Initial ADR set (ADR-001 to ADR-006) |
| v1.1 | 2026-12-02 | Doc Agent + OpenCode | Added ADR-007 (immutable functional simulation state) |
| v1.2 | 2026-12-02 | Ahmed TRABELSI + OpenCode | Added ADR-008 (branching), ADR-009 (deep modules), ADR-010 (orthogonality) |
