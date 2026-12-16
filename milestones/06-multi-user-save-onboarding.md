# Milestone 06 — Multi-user Save & Onboarding

- **Status:** Done
- **Branch:** `milestone/06-multi-user-save-onboarding` (synchronized with Milestone 06; merged into `main`)
- **Historical note:** Initial M6 scaffolding landed via `feat/m6-multi-user-save-onboarding` (`8a0f843`, `0d0b09a`, merged `07be426`), which mixed issues #23/#24 and left a critical save-validation bug (`isFarm()` checked non-existent fields) and missing profile metadata sync. Those defects and unit/API tests are fixed and verified on `milestone/06-multi-user-save-onboarding`.

## Goal
Support multiple local user profiles, server-side persistent farm saves (cookie session + JSON files under `data/`), onboarding (narrative context, NPC advisers, character/difficulty setup, guide overlay), and reliable autosave/continue/change-user flows.

## Scope & Deliverables
- [x] Shared profile/difficulty metadata: `src/lib/game/profile-types.ts`
- [x] Server storage & session helpers: `src/lib/server/storage.ts`, `src/lib/server/session.ts`
  - Fixed `isFarm()` validation to match the actual `Farm` domain model
  - Added `updateProfile()` and `TERRE_DATA_DIR` override for isolated testing
  - Removed duplicated `CharacterId` / `Difficulty` / `UserProfile` definitions
- [x] API routes:
  - `src/app/api/profiles/route.ts` (`GET`, `POST`, `PATCH` for profile metadata sync)
  - `src/app/api/session/route.ts` (`GET`, `POST`, `DELETE` httpOnly cookie `tt_profile`)
  - `src/app/api/save/route.ts` (`GET`, `PUT`, `DELETE`)
- [x] Onboarding & flow UI:
  - `src/components/game/start-screen.tsx` (profile picker, character/difficulty selection, story/NPCs, new game form reset & character selector)
  - `src/components/game/guide-overlay.tsx`
  - `src/components/game/top-bar.tsx` (save status indicator, guide trigger, change user)
  - `src/app/page.tsx` (session bootstrap, debounced autosave, `beforeunload` flush, `PATCH /api/profiles` sync on New Game)
- [x] Storage & isolation tests: `src/lib/server/__tests__/storage.test.ts` + `vitest.config.ts`

## Acceptance Criteria
- [x] Two local users can each keep separate isolated saves
- [x] Save/load works with real `createInitialFarm()` / `advanceDay()` states
- [x] New game syncs updated farm name, character, and difficulty to server profile
- [x] Change user / continue / restart flows work cleanly
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run test`, `npm run build` pass
- [x] End-to-end HTTP smoke check against `next start` passes

## Evidence & Validation Log
- `npm run lint`: PASS (`No ESLint warnings or errors`)
- `npx tsc --noEmit`: PASS (exit 0)
- `npm run test`: PASS — 2 files, 67 tests (`engine.test.ts`: 64, `storage.test.ts`: 3)
- `npm run build`: PASS — Next.js production build compiled cleanly
- Live HTTP smoke check (`next start -p 3099` with isolated `TERRE_DATA_DIR`): PASS (`E2E_API_SMOKE_OK` across `/`, `/api/profiles`, `/api/session`, `/api/save` + multi-user isolation)
