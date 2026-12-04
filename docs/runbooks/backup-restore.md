# Backup and restore

## Policy

- Daily logical backup (`infra/scripts/backup.sh`), retention 14 days on the server, plus an encrypted off-site copy (any S3-compatible bucket through `rclone`).
- Before every release that includes a migration, take a manual backup.
- **A backup that has not been restored is not a backup.** Run the restore drill every quarter and after changing the backup process.

## Back up

```bash
cd /opt/labos
BACKUP_DIR=/var/backups/labos RCLONE_REMOTE=offsite:labos-backups ./infra/scripts/backup.sh
```

Schedule with cron: `0 2 * * * cd /opt/labos && ./infra/scripts/backup.sh >> /var/log/labos-backup.log 2>&1`

## Restore drill (safe, into a scratch database)

```bash
./infra/scripts/restore.sh /var/backups/labos/labos-<timestamp>.dump
```

Check that row counts look right and the app can read the data (point a staging API at the scratch database), then drop it.

## Disaster recovery (server lost)

1. Create a new server and follow the deployment runbook up to, but not including, first start.
2. Start only PostgreSQL, restore the latest dump into `labos` with `pg_restore --clean --if-exists --no-owner -U postgres -d labos`.
3. Re-apply role grants by starting the stack (the `migrate` job re-applies migrations idempotently).
4. Restore object storage from its own backup or bucket replication.
5. Point DNS at the new server. Target recovery time: 4 hours; recovery point: 24 hours until continuous archiving (WAL) is added in Sprint 7.
