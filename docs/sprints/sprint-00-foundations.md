# Sprint 0: Foundations (done)

**Goal.** A repository where every later sprint can ship safely: tooling, CI, a running API and web skeleton, a tenant-safe database, and a plan.

## Delivered

| Area              | Delivered                                                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo          | pnpm workspaces, Turborepo, TypeScript 6 base config, ESLint 10 flat config, Prettier, EditorConfig, Husky, lint-staged, commitlint                                                                                 |
| `packages/shared` | Zod schemas (health, problem details, pagination), roles, clinical enums, locales, `uuidv7()`; 9 tests, 100% coverage                                                                                               |
| `packages/db`     | Drizzle schema (`tenants`, `branches`, `audit_log`), migrations with RLS, roles, triggers; `withTenant()`; migration CLI; 10 isolation tests                                                                        |
| `apps/api`        | NestJS 12: validated env, pino logging with request ids, helmet, CORS, throttling, problem+json, OpenAPI, health (live and ready), `/v1/system/info`, `TenantDbService`; 21 unit and e2e tests, 2 integration tests |
| `apps/web`        | React 19 PWA: routing, i18n (Kinyarwanda default, English, French), status page, installable manifest, service worker; 10 tests                                                                                     |
| `e2e`             | Playwright smoke tests on desktop and Pixel 5 profiles (8 tests)                                                                                                                                                    |
| Infra             | Docker Compose for development and production, Dockerfiles (API and web with Caddy), PostgreSQL roles, backup and restore scripts, Makefile                                                                         |
| CI/CD             | GitHub Actions: CI (quality, test, integration, build, e2e), CodeQL, dependency review, gitleaks, PR title lint, labeler, Docker images to GHCR, release, manual deploy; Dependabot                                 |
| Docs              | Architecture, 10 ADRs, product, runbooks, compliance, testing strategy, this sprint plan                                                                                                                            |

## Verify it yourself

```bash
make setup && pnpm dev                 # API :3000, web :5173
pnpm lint && pnpm typecheck && pnpm test
pnpm test:integration                  # needs PostgreSQL and Redis
pnpm build && pnpm test:e2e            # Playwright
curl localhost:3000/api/health/ready   # {"status":"ok",...}
```

## Decisions made (see ADRs)

NestJS 12 is ESM-only; tests run on Vitest with SWC (ADR 0002). Tenant isolation is enforced by PostgreSQL RLS and proven by tests (ADR 0003). Drizzle with hand-written SQL migrations (ADR 0004).

## Carried into Sprint 1

- Tenant provisioning function and platform role (`app.provision_tenant`).
- Test data helpers in `packages/db` for creating tenants and users.
- Branch protection on `main` with `ci-success` required (a repository setting, done in GitHub).
- Verified on GitHub: CI (quality, unit, integration, build, Playwright e2e), CodeQL, secret scan and both Docker image builds passed on `main`.
- Repository settings to apply by hand: branch protection on `main` requiring `ci-success`; enable the dependency graph so Dependency review can block risky dependencies (then remove `continue-on-error`); review or close the initial Dependabot pull requests (major bumps for TypeScript, Node and PostgreSQL are intentionally held back by `.github/dependabot.yml`).
- Kinyarwanda and French strings are drafts and need native review.
