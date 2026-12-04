# Testing strategy

## Pyramid

| Layer              | Tool                                            | What it proves                                                             | Where                                                        | When it runs             |
| ------------------ | ----------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------ |
| Unit               | Vitest                                          | Pure rules, schemas, services with mocks                                   | `src/**/*.spec.ts`, `*.test.ts(x)`                           | Every push               |
| API end-to-end     | Vitest + Nest testing module + supertest        | Routing, validation, errors, headers, rate limits, OpenAPI                 | `apps/api/test/*.e2e-spec.ts`                                | Every push               |
| Component          | Vitest + Testing Library                        | Screens render, translate, handle loading and error states                 | `apps/web/src/**/*.test.tsx`                                 | Every push               |
| Integration        | Vitest against PostgreSQL and Redis             | Migrations, row-level security, triggers, tenant-bound services, readiness | `packages/db/tests/integration`, `apps/api/test/integration` | Every push (CI services) |
| Browser end-to-end | Playwright (desktop and Pixel 5)                | Critical user journeys, PWA manifest, offline behaviour (from Sprint 6)    | `e2e/tests`                                                  | Every push               |
| Load               | k6                                              | Latency and error thresholds under light load                              | `tests/load`                                                 | Before releases          |
| Security           | CodeQL, Dependabot, dependency review, gitleaks | Known vulnerable code and dependencies, leaked secrets                     | GitHub workflows                                             | Every push, weekly       |

## Rules

1. **Every tenant table** has an isolation test (read, cross-tenant write, update and delete).
2. **Every clinical rule** (flags, delta checks, QC) is a pure function with table-driven tests and edge cases around range boundaries.
3. **Every route** has tests for success, validation failure, and authorisation failure.
4. **Every screen** has a test for loading, empty, error and offline states.
5. **Bug fixes** start with a failing test.
6. Tests use synthetic data only and create their own tenants with random slugs so runs never collide.

## Coverage thresholds

| Package  | Lines | Branches |
| -------- | ----- | -------- |
| `shared` | 80    | 70       |
| `api`    | 80    | 65       |
| `web`    | 80    | 65       |

Raise thresholds as modules mature. A sprint is not done if it lowers coverage below the threshold.

## Test data

`packages/db` will provide seed helpers (`createTenant`, `createUser`, `createPatient`) in Sprint 1, used by integration and e2e tests. Demo data for training is generated, never copied from production.

## Running

See `docs/runbooks/local-dev.md`. In CI the jobs are `quality`, `test`, `integration`, `build`, `e2e`, summarised by `ci-success`, which should be the required status check on `main`.
