import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'

const src = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': src('./src'),
    },
  },
  test: {
    // Library/store/API tests run in plain Node (fast); component tests opt
    // into jsdom with a `// @vitest-environment jsdom` docblock.
    environment: 'node',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', '.next', 'tests/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'lcov'],
      include: ['src/lib/**', 'src/store/**', 'src/app/api/**'],
      reportsDirectory: 'coverage',
    },
  },
})
