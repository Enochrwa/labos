# Local development

## First time

```bash
git clone https://github.com/Enochrwa/labos.git && cd labos
make setup      # pnpm install, docker compose up, migrations
pnpm dev        # API http://localhost:3000, web http://localhost:5173
```

`make setup` creates `.env` from `.env.example`. Dev passwords are fixed and public; never reuse them anywhere real.

## Services

| Service    | URL or port               | Notes                                            |
| ---------- | ------------------------- | ------------------------------------------------ |
| Web        | http://localhost:5173     | Proxies `/api` to the API                        |
| API        | http://localhost:3000/api | Swagger UI at `/api/docs` when `SWAGGER_ENABLED` |
| PostgreSQL | localhost:5432            | roles `labos_owner` (migrations), `labos_app`    |
| Redis      | localhost:6379            |                                                  |
| MinIO      | http://localhost:9001     | user `labos`, password `labos_dev_secret`        |
| Mailpit    | http://localhost:8025     | catches outgoing email                           |

## Database

```bash
pnpm db:generate                       # after editing packages/db/src/schema
pnpm --filter @labos/db generate:custom   # empty migration for RLS, grants, triggers
pnpm db:migrate
```

Never edit an applied migration. Reset everything: `docker compose down -v && make setup`.

## Tests

```bash
pnpm test               # unit and component tests
pnpm test:integration   # needs PostgreSQL and Redis from docker compose
pnpm build && pnpm test:e2e   # Playwright; API must be running
```

Install browsers once: `pnpm --filter @labos/e2e install:browsers`.

## Troubleshooting

| Symptom                             | Fix                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `Invalid environment configuration` | Compare `.env` with `.env.example`; `DATABASE_URL` is required                       |
| API cannot connect to PostgreSQL    | `docker compose ps`; check port 5432 is free                                         |
| Integration tests skip              | Export `DATABASE_URL` and `DATABASE_MIGRATION_URL` (see `.env.example`)              |
| `Ignored build scripts` from pnpm   | Run `pnpm approve-builds` and review; allowed packages live in `pnpm-workspace.yaml` |
