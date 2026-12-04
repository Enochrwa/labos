# LabOS

Offline-first laboratory information system for small labs and clinics in Rwanda.

LabOS replaces paper registers and spreadsheets with one secure system for patients, test orders, specimens, results, quality control, stock and verified reports. It works when the internet does not, speaks Kinyarwanda, English and French, and is built to grow from one lab to a referral network.

> Status: **Sprint 0 (foundations) complete.** Sprint 1 (identity, tenancy, roles) is next. See [docs/sprints](docs/sprints/README.md).

## What is in this repository

| Path                     | Purpose                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `apps/api`               | NestJS REST API (OpenAPI, problem+json errors, rate limiting)      |
| `apps/web`               | React progressive web app (Kinyarwanda, English, French)           |
| `apps/worker`            | Background jobs: SMS, PDFs, imports (Sprint 5+)                    |
| `apps/instrument-agent`  | Local agent that reads analyser output on the lab network (future) |
| `packages/shared`        | Zod schemas, enums, constants, UUIDv7 shared by every app          |
| `packages/db`            | Drizzle schema, SQL migrations, tenant-scoped client, RLS tests    |
| `packages/lab-standards` | LOINC, UCUM and reference range logic (Sprint 2+)                  |
| `packages/sync`          | Offline sync engine shared by web and mobile (Sprint 6)            |
| `packages/ui`            | Design system components (Sprint 1+)                               |
| `e2e`                    | Playwright browser tests                                           |
| `infra`                  | Docker, Caddy, PostgreSQL roles, backup and restore scripts        |
| `docs`                   | Architecture, decisions (ADRs), product, sprints, runbooks         |

## Quick start

Requirements: Node.js 22 or newer, pnpm 12 (`npm i -g pnpm`), Docker.

```bash
git clone https://github.com/Enochrwa/labos.git && cd labos
make setup        # installs, starts PostgreSQL/Redis/MinIO/Mailpit, migrates the database
pnpm dev          # API on :3000, web on :5173
```

Open http://localhost:5173. API documentation (development only): http://localhost:3000/api/docs.

Without Docker, point `DATABASE_URL`, `DATABASE_MIGRATION_URL` and `REDIS_URL` in `.env` at any PostgreSQL 16 and Redis, run `infra/postgres/init-dev/01-roles.sql` once as a superuser, then `pnpm db:migrate`.

## Everyday commands

| Command                 | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| `pnpm dev`              | Run API and web in watch mode                                   |
| `pnpm build`            | Build everything (Turborepo caches results)                     |
| `pnpm test`             | Unit and component tests with coverage thresholds               |
| `pnpm test:integration` | Tests that need PostgreSQL and Redis (tenant isolation, health) |
| `pnpm test:e2e`         | Playwright tests (build first, API and database running)        |
| `pnpm lint`             | ESLint                                                          |
| `pnpm typecheck`        | TypeScript                                                      |
| `pnpm format`           | Prettier                                                        |
| `pnpm db:generate`      | Generate a migration from schema changes                        |
| `pnpm db:migrate`       | Apply migrations                                                |

## Principles

1. **Offline first.** Staff must never wait for the network to record a result.
2. **Tenant isolation in the database.** PostgreSQL row-level security enforces it, and tests prove it.
3. **Clinical records are append-only.** Corrections create new versions; history is never rewritten.
4. **Kinyarwanda first.** Every user-facing string exists in Kinyarwanda, English and French.
5. **Affordable to run.** One small server, open-source components, no per-seat vendor licences.

## Documentation

Start at [docs/README.md](docs/README.md). Key documents: [architecture overview](docs/architecture/overview.md), [technology choices](docs/architecture/tech-stack.md), [sprint plan](docs/sprints/README.md), [local development](docs/runbooks/local-dev.md), [deployment](docs/runbooks/deployment.md).

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). This is proprietary software; all rights reserved by the repository owner unless a licence is added.
