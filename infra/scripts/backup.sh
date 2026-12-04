#!/usr/bin/env bash
# Logical backup of the production database. Run from cron on the server, then copy off-site.
#   0 2 * * *  /opt/labos/infra/scripts/backup.sh
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/labos}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
COMPOSE="docker compose -f docker-compose.prod.yml --env-file .env.prod"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$BACKUP_DIR"
umask 077
$COMPOSE exec -T postgres pg_dump -U postgres -d labos --format=custom --compress=9 \
  > "$BACKUP_DIR/labos-$STAMP.dump"

# Optional off-site copy (any S3-compatible bucket) when rclone is configured.
if command -v rclone >/dev/null && [ -n "${RCLONE_REMOTE:-}" ]; then
  rclone copy "$BACKUP_DIR/labos-$STAMP.dump" "$RCLONE_REMOTE"
fi

find "$BACKUP_DIR" -name 'labos-*.dump' -mtime +"$RETENTION_DAYS" -delete
echo "Backup written: $BACKUP_DIR/labos-$STAMP.dump"
