import path from 'path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    include: ['src/lib/**/__tests__/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'out', 'build', 'dist'],
    environment: 'node',
    retry: 0,
  },
})
