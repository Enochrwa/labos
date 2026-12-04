#!/usr/bin/env bash
# One-command local setup: dependencies, infrastructure, database migrations.
set -euo pipefail
cd "$(dirname "$0")/../.."

[ -f .env ] || { cp .env.example .env; echo "Created .env from .env.example"; }

pnpm install
docker compose up -d --wait postgres redis minio mailpit
set -a; . ./.env; set +a
pnpm build --filter=@labos/shared --filter=@labos/db
pnpm db:migrate
echo "Ready. Start the apps with: pnpm dev"
