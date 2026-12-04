# Deployment (single VPS)

## One-time server setup

1. Create a small Linux VPS, add your SSH key, disable password login, enable the firewall (allow 22, 80, 443).
2. Install Docker and the Compose plugin. Create `/opt/labos` and copy `docker-compose.prod.yml`, `infra/` and `.env.prod` there.
3. Point a DNS record for your domain at the server.
4. `cp .env.prod.example .env.prod` and fill every value (`openssl rand -base64 36` for each secret). `chmod 600 .env.prod`.
5. Log in to GHCR if the images are private: `docker login ghcr.io` with a token that has `read:packages`.

## First start

```bash
cd /opt/labos
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
docker compose -f docker-compose.prod.yml --env-file .env.prod logs -f api
```

PostgreSQL creates the roles from `infra/postgres/init-prod` on first start only. The `migrate` service applies migrations before the API starts.

## Releasing

1. Merge to `main`; CI must be green. The Docker workflow pushes `latest` and a short-SHA tag.
2. Tag a release: `git tag v0.1.0 && git push origin v0.1.0`. The workflows publish versioned images and a GitHub release.
3. Deploy: run the **Deploy** workflow (set repository variable `DEPLOY_ENABLED=true` and secrets `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` first) or run on the server `TAG=v0.1.0 docker compose -f docker-compose.prod.yml --env-file .env.prod pull && ... up -d`.
4. Verify `https://your-domain/api/health/ready` returns `ok`.

## Rollback

Deploy the previous tag the same way. Migrations are forward-only: design every migration to be backward compatible with the previous release (add, then migrate data, then remove in a later release).

## Production database roles

The owner role in production is not a superuser and does not bypass RLS. Tenant creation uses `app.provision_tenant` (Sprint 1). Until then there is no tenant provisioning in production; do not run a pilot before Sprint 1 ships.

## Monitoring (minimum)

External uptime check on `/api/health/ready`; disk space alerts; backup success email. Full observability arrives in Sprint 7.
