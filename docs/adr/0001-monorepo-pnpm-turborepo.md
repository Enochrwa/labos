# ADR 0001: Monorepo with pnpm workspaces and Turborepo

**Status:** Accepted (Sprint 0)

**Context.** The API, web app, worker and shared packages evolve together and share types. One developer maintains everything.

**Decision.** One Git repository, pnpm workspaces (`apps/*`, `packages/*`, `e2e`), Turborepo for task orchestration and caching. Shared code is built with tsup into dual ESM/CJS packages (`@labos/shared`, `@labos/db`) consumed through their `exports` maps.

**Consequences.** One pull request can change API, web and schema atomically. CI caches builds. Packages must be built before dependants (`dependsOn: ["^build"]`). Placeholder directories without a `package.json` are ignored by pnpm until work starts.
