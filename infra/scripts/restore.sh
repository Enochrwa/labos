#!/usr/bin/env bash
# Restores a backup into a scratch database so it can be verified. Never restores over production.
#   infra/scripts/restore.sh /var/backups/labos/labos-20261204T020000Z.dump
set -euo pipefail

DUMP="${1:?Usage: restore.sh <dump-file>}"
COMPOSE="docker compose -f docker-compose.prod.yml --env-file .env.prod"
SCRATCH="labos_restore_check"

$COMPOSE exec -T postgres psql -U postgres -c "DROP DATABASE IF EXISTS $SCRATCH;"
$COMPOSE exec -T postgres psql -U postgres -c "CREATE DATABASE $SCRATCH;"
$COMPOSE exec -T postgres pg_restore -U postgres -d "$SCRATCH" --no-owner < "$DUMP"
$COMPOSE exec -T postgres psql -U postgres -d "$SCRATCH" -c "select count(*) as tenants from tenants;"
echo "Restore verified in database $SCRATCH. Drop it when finished: DROP DATABASE $SCRATCH;"
