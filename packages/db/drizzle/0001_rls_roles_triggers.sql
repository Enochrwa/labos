-- Row-level security, runtime role, and integrity triggers.
-- Hand-written migration (generated with `drizzle-kit generate --custom`).

CREATE SCHEMA IF NOT EXISTS app;
--> statement-breakpoint

-- The runtime role. Infrastructure creates it with LOGIN and a password;
-- this guard keeps migrations working on a fresh database too.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'labos_app') THEN
    CREATE ROLE labos_app NOLOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
END
$$;
--> statement-breakpoint

-- Returns the tenant bound to the current transaction (set by withTenant), or NULL.
CREATE OR REPLACE FUNCTION app.current_tenant_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION app.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END
$$;
--> statement-breakpoint

-- For synced tables: every update increments the row version used by the offline sync engine.
CREATE OR REPLACE FUNCTION app.bump_version() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.version = OLD.version + 1;
  NEW.updated_at = now();
  RETURN NEW;
END
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION app.reject_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'table % is append-only', TG_TABLE_NAME USING ERRCODE = '42501';
END
$$;
--> statement-breakpoint

CREATE TRIGGER tenants_touch_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION app.touch_updated_at();
--> statement-breakpoint
CREATE TRIGGER branches_bump_version BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION app.bump_version();
--> statement-breakpoint
CREATE TRIGGER audit_log_no_update BEFORE UPDATE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION app.reject_mutation();
--> statement-breakpoint
CREATE TRIGGER audit_log_no_delete BEFORE DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION app.reject_mutation();
--> statement-breakpoint

-- Row-level security. FORCE makes the policies apply to the table owner as well.
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenants_isolation ON tenants
  USING (id = app.current_tenant_id());
--> statement-breakpoint

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE branches FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY branches_isolation ON branches
  USING (tenant_id = app.current_tenant_id())
  WITH CHECK (tenant_id = app.current_tenant_id());
--> statement-breakpoint

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE audit_log FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY audit_log_select ON audit_log FOR SELECT
  USING (tenant_id = app.current_tenant_id());
--> statement-breakpoint
CREATE POLICY audit_log_insert ON audit_log FOR INSERT
  WITH CHECK (tenant_id = app.current_tenant_id());
--> statement-breakpoint

-- Least-privilege grants for the runtime role.
GRANT USAGE ON SCHEMA public, app TO labos_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.current_tenant_id() TO labos_app;
--> statement-breakpoint
GRANT SELECT, UPDATE ON tenants TO labos_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON branches TO labos_app;
--> statement-breakpoint
GRANT SELECT, INSERT ON audit_log TO labos_app;
