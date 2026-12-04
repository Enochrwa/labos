import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC is required because NestJS dependency injection relies on emitDecoratorMetadata,
// which esbuild (Vite's default transformer) does not support.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/**/*.spec.ts', 'src/**/index.ts'],
      reporter: ['text-summary', 'lcov'],
      thresholds: { lines: 80, statements: 80, functions: 75, branches: 65 },
    },
  },
});
