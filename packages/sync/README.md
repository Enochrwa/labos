# Offline sync engine

**Status:** placeholder. Created in Sprint 0 so the repository structure is stable. Not yet a workspace package.

**Purpose:** Outbox, idempotent push, incremental pull, conflict policy and sync status shared by the web app and the future mobile wrapper.

**Planned for:** Sprint 2 (conventions and spike) and Sprint 6 (full engine)

**Technology:** TypeScript, Dexie (IndexedDB), zod schemas from packages/shared

When work starts, add a `package.json` named `@labos/<name>`, follow the conventions in `packages/shared`, and update `docs/sprints`.
