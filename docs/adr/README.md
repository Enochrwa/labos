# Architecture decision records

Short records of significant decisions: context, decision, consequences. Add a new file for each new decision; never rewrite history, supersede instead.

| ADR                                          | Decision                                               | Status   |
| -------------------------------------------- | ------------------------------------------------------ | -------- |
| [0001](0001-monorepo-pnpm-turborepo.md)      | Monorepo with pnpm workspaces and Turborepo            | Accepted |
| [0002](0002-nestjs-esm-vitest.md)            | NestJS 12 API, ESM-only dependencies, Vitest with SWC  | Accepted |
| [0003](0003-postgres-rls-multitenancy.md)    | PostgreSQL row-level security for tenant isolation     | Accepted |
| [0004](0004-drizzle-sql-migrations.md)       | Drizzle ORM with hand-written SQL migrations           | Accepted |
| [0005](0005-offline-first-pwa.md)            | Offline-first PWA with IndexedDB outbox                | Accepted |
| [0006](0006-phone-otp-authentication.md)     | Phone OTP and PIN authentication with rotating tokens  | Accepted |
| [0007](0007-single-vps-docker-caddy.md)      | Single VPS with Docker Compose and Caddy for the pilot | Accepted |
| [0008](0008-append-only-clinical-records.md) | Append-only clinical records and audit log             | Accepted |
| [0009](0009-lab-coding-standards.md)         | LOINC, UCUM and FHIR-style export from the start       | Accepted |
| [0010](0010-testing-strategy.md)             | Test pyramid with database-backed isolation tests      | Accepted |
