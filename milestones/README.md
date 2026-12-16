# Milestones — Terre & Troupeau

This folder is the **teacher-required milestone traceability** for the project.

- Course brief (local reference): `H:\Home\Documents\4 INFO - S1\Co-dev_WITH_AI\Projet\Documentations\2026_Projet.pdf.txt`
- Rule: **one branch per milestone / one milestone per branch** (`milestone/NN-<name>` synchronized 1-to-1 with `milestones/NN-<name>.md`).
- Evidence sources: `git` history/merge commits, `PRD.md`, `ROADMAP.md`, `docs/`, `.opencode/reports/`, CI config, and `npm run verify`.

## Index

| # | Milestone | Branch | Status | File |
|---|---|---|---|---|
| 01 | Foundation | *(historical on `main`)* | Done | [01-foundation.md](01-foundation.md) |
| 02 | Domain Core | *(historical on `main`)* | Done | [02-domain-core.md](02-domain-core.md) |
| 03 | Simulation Logic | *(historical on `main`)* | Done | [03-simulation-logic.md](03-simulation-logic.md) |
| 04 | Player Interaction | *(historical on `main`)* | Done | [04-player-interaction.md](04-player-interaction.md) |
| 05 | Gamification | *(historical on `main`)* | Done | [05-gamification.md](05-gamification.md) |
| 06 | Multi-user Save & Onboarding | `milestone/06-multi-user-save-onboarding` | Done | [06-multi-user-save-onboarding.md](06-multi-user-save-onboarding.md) |
| 07 | Repo Compliance & Docker | `milestone/07-repo-compliance-and-docker` | Done | [07-repo-compliance-and-docker.md](07-repo-compliance-and-docker.md) |
| 08 | Rapport & Final Release | `milestone/08-rapport-and-final-release` | Done *(video URI pending)* | [08-rapport-and-final-release.md](08-rapport-and-final-release.md) |

## Process correction (important)

Early project history committed M1–M5 directly on `main` and mixed initial M6 work on `feat/m6-multi-user-save-onboarding` (#23/#24/#25) before closing/validating properly.  
**This process mistake is corrected from Milestone 06 onward:**
- Obsolete local branches (`dev`, `feat/m6-multi-user-save-onboarding`) are cleaned up.
- Every milestone has its own dedicated `milestones/NN-<name>.md` file and matching `milestone/NN-<name>` git branch merged cleanly (`--no-ff`) into `main` only after full validation.
