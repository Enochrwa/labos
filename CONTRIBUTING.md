# Contributing

## Workflow

1. Pick a story from the current sprint in `docs/sprints`. Open or find its issue (use the **Sprint task** template).
2. Branch from `main`: `feat/s1-otp-login`, `fix/report-qr-expiry`, `docs/adr-offline-conflicts`.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org): `feat(api): add OTP login`. Husky checks the message and runs lint-staged.
4. Open a pull request with a Conventional Commit title. CI must be green: quality, tests, integration, build, e2e.
5. Squash merge. Tag releases `vMAJOR.MINOR.PATCH`; the Docker and Release workflows do the rest.

## Definition of done

See `docs/sprints/README.md`. In short: tested, tenant-safe, accessible, translated, documented, observable, and demoable.

## Rules that protect patients and labs

- Never commit secrets, real patient data or real phone numbers. Use synthetic data (`packages/db` seed helpers).
- Every table that holds tenant data has `tenant_id`, row-level security, and an isolation test in `packages/db/tests/integration`.
- Never edit an applied migration. Add a new one: `pnpm db:generate` or `pnpm --filter @labos/db generate:custom`.
- Clinical records are append-only. Corrections create a new version with a reason.
- Log identifiers, never personal data or results.

## Code style

TypeScript strict mode, Prettier (`pnpm format`), ESLint (`pnpm lint`). Prefer small modules with a clear public surface. Tests sit beside the code (`*.spec.ts`, `*.test.tsx`); API end-to-end tests live in `apps/api/test`.
