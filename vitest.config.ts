import { defineConfig } from 'vitest/config'

// Unit tests for pure tool logic (no Nuxt runtime, no DOM).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['app/**/*.test.ts', 'server/**/*.test.ts', 'scripts/**/*.test.{ts,mjs}'],
  },
})
