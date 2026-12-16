# Skill: Frontend Component

## Trigger
Invoke when a new player interaction, display, or UI control is needed (e.g., new button, HUD element, canvas visualization).

## Scope
Files: `/src/components/game/`, `/src/app/`

## Input
- User action description (from PRD.md player actions)
- Simulation engine function to call
- Desired visual layout

## Output
- React component in `/src/components/game/`
- Wired to simulation engine via page.tsx state
- Canvas rendering (if visual)
- Tailwind CSS styling

## Verification
- [ ] Component renders without errors
- [ ] User actions dispatch to correct engine functions
- [ ] HUD reflects updated scores after actions
- [ ] Canvas updates when farm state changes
- [ ] No simulation logic in frontend (delegates to engine)

## Conventions
- 'use client' directive on interactive components
- Tailwind CSS for styling
- Farm state managed in page.tsx, passed down as props
- Canvas component handles only rendering, not logic
- Error boundaries for invalid operations

## Example
```
Input:  "Add 'Move Paddock' button for livestock"
Output: controls.tsx updated with new button, engine.ts has movePaddock function
Verify:  Clicking button moves animals, HUD updates, canvas reflects change
```


## Project-specific checks
- [ ] UI text/labels remain understandable for the serious-game audience
- [ ] Error/empty/loading states handled for API-backed flows (profiles/save/session)
- [ ] No duplicated simulation rules in UI; engine remains source of truth

