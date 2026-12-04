# Security design

Health data is sensitive. These controls are required before any pilot with real data (Sprint 7 verifies each one).

## Identity and access

- Phone number with SMS one-time code; optional PIN for shared devices. Managers and owners require a second factor (TOTP or passkey).
- Short-lived access tokens (15 minutes) and rotating refresh tokens with reuse detection; per-device sessions that can be revoked.
- Role-based access control with a permission matrix in code and tests; branch scoping for staff.
- "Break-glass" access to a patient record outside a user's branch requires a reason and is flagged in the audit log.

## Data protection

- TLS everywhere (Caddy automatic HTTPS) with HSTS.
- PostgreSQL row-level security for tenant isolation (see [multi-tenancy](multi-tenancy.md)).
- Application-level encryption for the most sensitive identifiers (national ID, phone) using AES-256-GCM with a key from the environment; a key id is stored with each value to allow rotation.
- Encrypted backups and quarterly restore drills.
- Reports are served through signed, expiring URLs; the QR verification page reveals only authenticity until the patient proves access with a one-time code.

## Application hardening

- Input validation with zod on every route; output shaped by explicit schemas.
- Helmet headers, strict CORS allowlist, rate limiting per IP and stricter limits on login and OTP routes.
- Problem+json errors never expose stack traces or internal messages.
- Logs redact authorization headers and cookies; personal data and results are never logged.
- Dependency scanning (Dependabot, dependency review), static analysis (CodeQL), secret scanning (gitleaks).
- Container images run as a non-root user; secrets come from environment files outside the repository.

## Audit

The append-only `audit_log` (enforced by a trigger, even against the owner role) records actor, action, entity, request id and time for every mutation and every read of a patient record. Managers and auditors can search it.

## Threat model highlights

| Threat                             | Mitigation                                                         |
| ---------------------------------- | ------------------------------------------------------------------ |
| One lab reading another lab's data | RLS, isolation tests in CI, least-privilege runtime role           |
| Stolen phone with an open session  | Short tokens, device revocation, PIN timeout, remote sign-out      |
| Forged result sheet                | QR verification against the server, signed report hashes           |
| OTP interception or SMS pumping    | Attempt limits, per-number and per-IP throttles, cost alerts       |
| Insider altering results           | Append-only versions, validation sign-off, audit log               |
| Ransomware or data loss            | Off-site encrypted backups, tested restores                        |
| Supply-chain compromise            | Lockfile, pinned versions, dependency review, minimal dependencies |

Report vulnerabilities as described in `SECURITY.md`.
