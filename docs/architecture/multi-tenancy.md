# Multi-tenancy

A **tenant** is one laboratory or clinic organisation. A tenant has one or more **branches**. Users belong to a tenant and hold roles, optionally per branch.

## Isolation strategy: shared schema with row-level security

- Every tenant-owned table has `tenant_id uuid not null`.
- Row-level security (RLS) is `ENABLE`d and `FORCE`d on each such table, with a policy `tenant_id = app.current_tenant_id()`.
- `app.current_tenant_id()` reads the transaction-local setting `app.tenant_id`, which `withTenant()` sets with `set_config(..., true)`. When no tenant is bound, the function returns NULL and **no rows are visible**.
- The API connects as `labos_app`, a role without `BYPASSRLS` that does not own tables. Migrations run as `labos_owner`.
- `packages/db/tests/integration/rls.test.ts` proves: reads are isolated, writes for other tenants are rejected, updates and deletes cannot touch other tenants, the tenant setting does not leak across pooled connections, and the audit log is append-only.

## Request flow (from Sprint 1)

1. The JWT carries `tenant_id` and `sub`.
2. A guard validates the token and stores the tenant in request context.
3. Services call `TenantDbService.run(tenantId, tx => ...)`; every query inside the callback is scoped automatically.
4. The audit interceptor records mutations with tenant, actor and request id.

## Rules for new tables

1. Add `tenant_id uuid not null references tenants(id)` and index it (often as the first column of composite indexes).
2. In the same migration: `ENABLE` and `FORCE` RLS, create `USING` and `WITH CHECK` policies, and grant only the needed privileges to `labos_app`.
3. Add the table to the isolation test file.
4. For synced tables add `version integer not null default 1` and the `app.bump_version()` trigger.

## Provisioning and cross-tenant operations

Creating a tenant and platform administration must bypass RLS safely. Sprint 1 adds a `SECURITY DEFINER` function `app.provision_tenant(...)` owned by `labos_owner` and callable only by a dedicated `labos_platform` role. Cross-tenant features (the referral network, Sprint 11) use explicit sharing tables with consent records, never by relaxing RLS.

## Why not a schema or database per tenant

Hundreds of small labs would multiply migrations, connections and backups. A shared schema with RLS keeps operations simple and is secure when tested. A large customer can later be moved to its own database because every row already carries `tenant_id`.
