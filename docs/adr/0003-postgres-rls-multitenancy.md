# ADR 0003: PostgreSQL row-level security for tenant isolation

**Status:** Accepted (Sprint 0)

**Context.** Many small labs share one deployment. A bug in application code must not expose another lab's patients.

**Decision.** Shared schema; `tenant_id` on every tenant table; RLS enabled and forced; the runtime role has no `BYPASSRLS`; the tenant is bound per transaction with `set_config('app.tenant_id', ..., true)` through `withTenant()`. Provisioning uses a `SECURITY DEFINER` function (Sprint 1). Isolation is proven by integration tests that run in CI against real PostgreSQL.

**Consequences.** Isolation holds even if a query forgets a `WHERE tenant_id`. Every query must run inside `withTenant` (enforced by using `TenantDbService` only). A small performance cost from policy evaluation is accepted; composite indexes start with `tenant_id`. Cross-tenant features need explicit, consented sharing tables.

**Alternatives rejected.** Schema per tenant and database per tenant (operational cost at hundreds of tenants); application-only filtering (single point of failure).
