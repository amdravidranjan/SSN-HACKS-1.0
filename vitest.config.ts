import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Kept separate from vite.config.ts so tests don't load the Figma Make dev plugins.
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
