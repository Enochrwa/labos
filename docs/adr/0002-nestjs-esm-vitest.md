# ADR 0002: NestJS 12 API, ESM-only dependencies, Vitest with SWC

**Status:** Accepted (Sprint 0)

**Context.** NestJS 12 ships ESM-only packages. A CommonJS project can load them through `require(esm)` on Node 22.12 or newer, which works at runtime. Jest, however, cannot `require` ESM on Node 22 (native support needs Node 24.9 or newer), so API tests failed with "Must use import to load ES Module". Nest relies on `emitDecoratorMetadata`, which esbuild does not support.

**Decision.** Keep the API as a CommonJS TypeScript project (`module: nodenext`, as in the official template) built with `nest build`. Run API tests with **Vitest** and the **SWC** plugin (`unplugin-swc`), which handles ESM and decorator metadata. Use Express rather than other adapters for ecosystem compatibility (helmet, pino, swagger).

**Consequences.** Tests run on Node 22 with no experimental flags. Production runs `node dist/main.js` on Node 22. If the runtime moves to Node 24 or the API becomes ESM, only the build configuration changes. Constructor parameter types must remain value imports (the ESLint rule `consistent-type-imports` is off for `apps/api`).
