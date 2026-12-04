# Sprint 1: Identity, tenancy, roles, audit

**Goal.** A lab can be provisioned, its staff can sign in securely with their phones, every action is authorised by role, and every change is audited. After this sprint all later features plug into a safe skeleton.

**Dates.** 7 to 18 December 2026.

## Stories

### S1-US-01 Provision a lab (platform operator)

As the platform operator I want to create a tenant with its first branch and owner so that a lab can start.

- Acceptance: a CLI command `pnpm --filter @labos/api provision -- --name "Lab X" --owner-phone +2507...` creates tenant, branch `MAIN`, owner user with role `tenant_owner`, and writes an audit entry.
- Acceptance: the runtime role cannot insert into `tenants`; only `app.provision_tenant()` (SECURITY DEFINER, executable by `labos_platform`) can.
- Approach: migration adds `app.provision_tenant(name, slug, owner_phone_hash, owner_name)`; a `platform` NestJS module (not exposed over HTTP) calls it using a separate pool configured by `DATABASE_PLATFORM_URL`.
- Tests: integration test for provisioning and for denial under `labos_app`.

### S1-US-02 Sign in with a phone code

As staff I want to sign in with my phone number and a code so that I need no password.

- Acceptance: `POST /v1/auth/otp/request` (always returns 202, even for unknown numbers) and `POST /v1/auth/otp/verify` returning access and refresh tokens.
- Acceptance: codes are 6 digits, expire in 5 minutes, allow 5 attempts, are stored hashed (HMAC with pepper), and are limited to 3 requests per hour per number and 10 per hour per IP.
- Approach: `identity` module; `SmsProvider` interface with `ConsoleSmsProvider` (development, logs to console) and `HttpSmsProvider` stub for Sprint 5; phone normalisation to E.164 (`+250...`) with a shared zod schema; `otp_challenges` table with RLS-free handling (pre-auth, keyed by phone hash, accessed through a dedicated narrow role or SECURITY DEFINER functions so it never needs a tenant).
- Tests: unit (hashing, expiry, attempts), e2e (flow, throttling), security (no user enumeration, constant response shape).

### S1-US-03 Sessions and devices

As staff I want to stay signed in safely and sign out lost devices.

- Acceptance: access token 15 minutes; refresh token rotates on each use; reuse of an old refresh token revokes the whole session family and is audited.
- Acceptance: `GET /v1/auth/sessions` lists devices; `DELETE /v1/auth/sessions/:id` revokes one.
- Approach: `@nestjs/jwt` (or `jose`), `sessions` table stores refresh token hash, family id, device label, last used; cookie-less bearer tokens for the PWA; refresh token stored in IndexedDB (documented risk) with an optional httpOnly cookie mode evaluated in the sprint.
- Tests: rotation, reuse detection, revoke, expiry.

### S1-US-04 PIN for quick unlock

As a technician on a shared device I want a 4 to 6 digit PIN so that I can unlock quickly after inactivity.

- Acceptance: PIN is set after OTP sign-in; stored with Argon2id (`@node-rs/argon2`); 5 failures lock the PIN and require OTP; the device must already hold a valid session.
- Tests: hashing, lockout, no PIN login without a prior device session.

### S1-US-05 Roles and permissions

As a manager I want staff to have only the access they need.

- Acceptance: permission matrix in code (`packages/shared/src/permissions.ts`) mapping roles to permissions such as `patients.read`, `results.validate`, `audit.read`; `@RequirePermission()` decorator and guard; deny by default.
- Acceptance: a test iterates the whole matrix and every protected route to make sure each route declares a permission.
- Approach: `access` module; `user_roles(user_id, branch_id nullable, role)`; the guard loads roles from the token claims plus a cached lookup.
- Tests: matrix tests, e2e forbidden and allowed cases.

### S1-US-06 Invite and manage staff

As an owner or manager I want to invite, change roles for, and deactivate staff.

- Acceptance: invite by phone number creates a pending user; first OTP sign-in activates; deactivated users cannot sign in and their sessions are revoked.
- Endpoints: `POST /v1/users`, `GET /v1/users`, `PATCH /v1/users/:id`, `POST /v1/users/:id/deactivate`.
- Tests: RLS isolation for `users`, `user_roles`, `sessions`; role change audited.

### S1-US-07 Branches

As an owner I want to manage branches.

- Acceptance: CRUD with unique code per tenant; deactivation instead of deletion; updates bump `version`.
- Endpoints: `GET/POST/PATCH /v1/branches`.

### S1-US-08 Audit trail

As an auditor I want to see who did what.

- Acceptance: an interceptor writes an audit entry for each mutating request (actor, action, entity, entity id, request id, tenant); `GET /v1/audit` with filters and cursor pagination for roles with `audit.read`.
- Approach: `audit` module with `AuditService.record()` used by services in the same transaction as the change.
- Tests: entries exist for every mutation; reads limited by RLS and permission.

### S1-US-09 Web: sign-in and app shell

As staff I want a simple sign-in and an app shell that fits my role.

- Acceptance: phone input with country code, OTP screen with resend timer, PIN unlock screen after inactivity (5 minutes), protected routes, role-based navigation, session list screen, sign-out.
- Approach: auth context with TanStack Query, token storage abstraction, API client that refreshes tokens once on 401; `packages/ui` created with Button, Input, FormField, Dialog, Toast built on Radix and Tailwind; all strings translated.
- Tests: component tests for the flows, Playwright journey (request code from the console provider test hook, verify, see role-based menu).

## Technical plan

1. Migration `0002_identity`: tables `users`, `user_roles`, `sessions`, `otp_challenges`, `invitations`; RLS on tenant tables; functions for platform provisioning.
2. Add `TenantContext` (AsyncLocalStorage) and `TenantInterceptor` so services call `tenantDb.run(ctx.tenantId, ...)` without passing ids by hand.
3. Add seed helpers `createTenant`, `createUser`, `createSession` in `packages/db/testing` for tests.
4. Add `AuthGuard` (JWT) and `PermissionsGuard`; make auth the default with `@Public()` opt-out.
5. Encryption helper (`FIELD_ENCRYPTION_KEY`, AES-256-GCM with key id) for phone numbers; store a searchable HMAC hash alongside.
6. Stricter throttle profiles for auth routes.
7. Update OpenAPI with bearer auth and error schemas.

## Data model changes

`users(id, tenant_id, phone_enc, phone_hash, display_name, status, pin_hash, pin_failed_count, mfa_secret_enc, version, ...)`, `user_roles`, `sessions(id, tenant_id, user_id, family_id, refresh_hash, device_label, ip, created_at, last_used_at, revoked_at)`, `otp_challenges(id, phone_hash, code_hash, expires_at, attempts, created_at)`, `invitations`.

## Test plan

Unit: hashing, token rotation, permission matrix, phone normalisation. Integration: RLS on every new table, provisioning, denial of tenant insert under `labos_app`. E2E: full sign-in, throttling, forbidden routes, audit entries. Playwright: sign-in journey on desktop and mobile profiles.

## Definition of done additions

Penetration-style checks by hand: enumerate users, replay OTP, reuse refresh token, cross-tenant id guessing. All must fail safely and are automated as tests.

## Risks and notes

SMS cost and abuse (use console provider until Sprint 5; add spending alert design). Token storage in the browser (document trade-offs in ADR 0011). Decide MFA for managers: TOTP in this sprint or in Sprint 7 (default: Sprint 7, with a feature flag).

## Demo script

Provision a lab from the CLI; sign in as owner with the console OTP; invite a technician; sign in as technician; show forbidden access to staff management; revoke the technician's session; show the audit log of all of it.
