# Skill: Test Writing

## Trigger
Invoke when a new simulation function or feature is added and needs test coverage.

## Scope
Files: `/src/lib/simulation/__tests__/`, `/package.json` (test dependencies)

## Input
- Function specification (from simulation-engine-skill output)
- Expected inputs and outputs
- Edge cases and error conditions

## Output
- Vitest test cases in `__tests__/engine.test.ts`
- Deterministic test data (no randomness)
- Test names describing behavior, not implementation

## Verification
- [ ] `npm test` passes
- [ ] Tests are deterministic (same result every run)
- [ ] Tests cover happy path and error cases
- [ ] No external dependencies (network, date, random)
- [ ] Test isolation (each test independent)

## Conventions
- Use `describe`/`it` blocks from vitest
- Test names: "should [behavior] when [condition]"
- Arrange-Act-Assert pattern
- Import from `@/lib/simulation` (absolute path)
- No console.log in tests

## Example
```
Input:  "plantCrop should throw when season incompatible"
Output:  it('should throw when planting incompatible crop', ...)
Verify:  npm test passes, error message matches expected
```


## Project-specific checks
- [ ] Cover regression tests for reported bugs (e.g., save payload shape/validation)
- [ ] Keep tests independent of network/time/randomness
- [ ] Prefer Vitest for simulation logic; add UI/API tests only when they give clear value

