# Incident response

## Severity

| Level | Example                                                 | Response target   |
| ----- | ------------------------------------------------------- | ----------------- |
| SEV1  | Suspected data breach, cross-tenant exposure, data loss | Start immediately |
| SEV2  | API down for all labs, results cannot be released       | Within 1 hour     |
| SEV3  | Degraded feature, slow reports, SMS failures            | Same working day  |

## Steps

1. **Contain.** For a suspected breach, revoke sessions (`DELETE FROM sessions` through the owner role), rotate JWT and database secrets, and block the attacker's IP at the firewall.
2. **Assess.** Use the audit log and request ids to determine which tenants and records were involved. Preserve logs.
3. **Communicate.** Tell affected labs promptly and plainly. Determine regulatory notification duties with a lawyer (see `docs/compliance/data-protection.md`).
4. **Fix and verify.** Patch, add a regression test (for cross-tenant issues, in `packages/db/tests/integration`), deploy.
5. **Review.** Write a blameless post-mortem within 5 working days: timeline, root cause, what worked, actions with owners.

## Contacts to fill in before the pilot

Owner, hosting provider support, SMS provider support, lawyer, data protection contact for each pilot lab.
