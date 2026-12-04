# ADR 0007: Single VPS with Docker Compose and Caddy for the pilot

**Status:** Accepted (Sprint 0)

**Context.** The pilot has a handful of labs and a very small budget; operations must be simple enough for one person.

**Decision.** Docker Compose on one VPS: Caddy (automatic HTTPS and static web files), API, migration job, PostgreSQL, Redis. Images are built by GitHub Actions and stored in GHCR. Backups are `pg_dump` files copied off-site. See `docs/runbooks/deployment.md`.

**Consequences.** Single point of failure is accepted for the pilot, mitigated by tested backups and a documented rebuild procedure. Scale-out path: managed PostgreSQL, separate worker host, then orchestration only when needed.
