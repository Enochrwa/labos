# ADR 0004: Drizzle ORM with hand-written SQL migrations

**Status:** Accepted (Sprint 0)

**Context.** We need typed queries, plain SQL for RLS, triggers and roles, and no native engine downloads (restricted networks and CI sandboxes).

**Decision.** Drizzle ORM for schema and queries. `drizzle-kit generate` creates table migrations; `generate --custom` creates empty migrations in which RLS, grants and triggers are written by hand. Migrations run with the owner role (`DATABASE_MIGRATION_URL`) through `runMigrations()`; the shipped `dist/migrate-cli.js` runs them in production containers.

**Consequences.** Applied migrations are immutable; fixes are new migrations. Schema TypeScript and SQL policies must stay in sync, which the integration tests verify. Prisma was rejected because its query engine binary is not downloadable in restricted environments and RLS needs raw SQL anyway.
