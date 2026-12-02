import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    /** Only the pure domain layer is unit-tested here (no frontend/React). */
    include: ['src/lib/simulation/__tests__/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'out', 'build', 'dist'],
    environment: 'node',
    /** Fail fast on deterministic assertion errors; report all failures per file. */
    retry: 0,
  },
})
