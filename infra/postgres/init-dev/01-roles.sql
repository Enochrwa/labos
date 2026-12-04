-- Development and CI roles. Idempotent. Production passwords come from the secret manager.
--   labos_owner : owns the schema, runs migrations. BYPASSRLS so seed scripts and tests can
--                 provision tenants. In production use a restricted owner (see docs/runbooks/deployment.md).
--   labos_app   : runtime role used by the API. Subject to row-level security.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'labos_owner') THEN
    CREATE ROLE labos_owner LOGIN PASSWORD 'labos_owner_dev' CREATEDB BYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'labos_app') THEN
    CREATE ROLE labos_app LOGIN PASSWORD 'labos_app_dev' NOSUPERUSER NOBYPASSRLS;
  ELSE
    ALTER ROLE labos_app LOGIN PASSWORD 'labos_app_dev' NOSUPERUSER NOBYPASSRLS;
  END IF;
END
$$;

SELECT 'CREATE DATABASE labos OWNER labos_owner'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'labos')\gexec

ALTER DATABASE labos OWNER TO labos_owner;
