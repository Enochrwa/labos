# ADR 0010: Test pyramid with database-backed isolation tests

**Status:** Accepted (Sprint 0)

**Decision.** Many fast unit tests (pure rules, schemas, services), API end-to-end tests with a Nest testing module and supertest, integration tests against real PostgreSQL and Redis (tenant isolation, migrations, health), a few Playwright journeys on desktop and a Pixel 5 profile, and k6 smoke and load scripts. Coverage thresholds are enforced per package and raised as the code grows. Details in `docs/testing/strategy.md`.
