# Technology stack and rationale

Chosen in Sprint 0 with three constraints: **affordable** (open source, one small server), **future-proof** (standard tools with large communities and no lock-in), and **buildable by one developer with AI assistance**. Versions are those resolved on 2026-12-04; Dependabot keeps them current.

| Concern            | Choice                                                                 | Why this and not the alternatives                                                                                                                             |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language           | TypeScript 6 (strict) everywhere                                       | One language across API, web and shared rules; shared zod schemas remove contract drift.                                                                      |
| Monorepo           | pnpm workspaces + Turborepo                                            | Fast installs, strict dependency isolation, cached builds. Nx is heavier than needed.                                                                         |
| API framework      | NestJS 12 on Express                                                   | Modules map to bounded contexts; first-party packages for throttling, OpenAPI, queues, scheduling. Express chosen for ecosystem compatibility (helmet, pino). |
| Validation         | Zod 4 through Nest's standard-schema pipe                              | No decorator classes; the same schema validates on server and client.                                                                                         |
| Database           | PostgreSQL 16                                                          | Row-level security gives tenant isolation inside the database; JSONB, full-text search and `pg_trgm` for patient search; no per-seat cost.                    |
| ORM and migrations | Drizzle ORM + SQL migrations (drizzle-kit)                             | Thin and typed, no binary engines (works in locked-down environments), hand-written SQL for RLS and triggers.                                                 |
| Cache and queues   | Redis 7 (BullMQ in the worker)                                         | Standard and cheap; also used for rate limits and USSD sessions later.                                                                                        |
| Object storage     | S3-compatible (MinIO locally; any S3-compatible service in production) | Avoids vendor lock-in; free tiers can cover the pilot.                                                                                                        |
| Web                | React 19, Vite 8, React Router 8, TanStack Query                       | Large ecosystem; PWA support through vite-plugin-pwa (Workbox).                                                                                               |
| Styling            | Tailwind CSS v4 (Radix primitives from Sprint 1)                       | Small CSS output for low-end phones; accessible primitives.                                                                                                   |
| Offline storage    | IndexedDB through Dexie (Sprints 2 and 6)                              | Mature, promise-based, works on every target browser.                                                                                                         |
| i18n               | i18next (Kinyarwanda, English, French)                                 | Pluralisation and lazy loading; Kinyarwanda is the default locale.                                                                                            |
| Unit and API tests | Vitest (with SWC for decorator metadata)                               | NestJS 12 packages are ESM-only and Jest cannot load them on Node 22. Vitest runs ESM natively. See ADR 0002.                                                 |
| Browser tests      | Playwright (desktop and Pixel 5 profiles)                              | Reliable, trace viewer, mobile emulation for the main device class.                                                                                           |
| Load tests         | k6                                                                     | Scriptable, thresholds as code.                                                                                                                               |
| Lint and format    | ESLint 10 (flat config), typescript-eslint, Prettier                   | Standard.                                                                                                                                                     |
| Commits and hooks  | Conventional Commits, commitlint, Husky, lint-staged                   | Clean history, automatic release notes.                                                                                                                       |
| CI/CD              | GitHub Actions, GHCR images, optional SSH deploy                       | No extra service to run or pay for.                                                                                                                           |
| Hosting            | Docker Compose on one VPS, Caddy for automatic HTTPS                   | Lowest cost and effort for the pilot; scale vertically first, then split database and workers.                                                                |
| Observability      | pino JSON logs now; OpenTelemetry, Sentry, Grafana in Sprint 7         | Start simple; add tracing and error tracking before the pilot.                                                                                                |

## Cost expectations (estimates, verify current prices)

- **Development:** no licence costs. GitHub private repositories and Actions have free allowances that cover this project at the start.
- **Pilot production:** one small VPS typically costs in the low tens of USD per month; object storage and email have free tiers; SMS is pay-per-message and should be passed through to labs.
- **Biggest variable cost:** SMS and WhatsApp. Design notifications to be opt-in, batched and cost-tracked per tenant (Sprint 5).

## When to revisit

| Trigger                                         | Change                                                      |
| ----------------------------------------------- | ----------------------------------------------------------- |
| More than about 50 active labs or heavy imports | Separate database host, connection pooler, scale the worker |
| Need for real-time collaboration                | Add a WebSocket gateway (Nest) with the Redis adapter       |
| Native device features (scanner, Bluetooth)     | Capacitor wrapper around the same web app (Sprint 19)       |
| Regional expansion                              | Multi-region storage, locale and rule packs                 |
