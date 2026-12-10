import {defineConfig} from 'vitest/config';

export default defineConfig({
  define: {
    __MCP_VERSION__: JSON.stringify('0.0.0-test'),
  },
  test: {
    include: ['**/*.{test,spec}.ts'],
    exclude: ['dist/**', 'node_modules/**'],
    environment: 'node',
    globals: false,
    testTimeout: 10000,
    setupFiles: ['src/__tests__/setup.ts'],
    maxConcurrency: 10,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['dist/**', 'node_modules/**', '**/*.test.ts', '**/*.spec.ts', 'src/index.ts'],
    },
  },
});
