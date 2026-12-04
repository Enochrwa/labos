## What and why

<!-- What does this change do, and which sprint story does it belong to? Link the issue. -->

Closes #

## How it was tested

- [ ] Unit or component tests added or updated
- [ ] Integration test added when touching the database or tenant isolation
- [ ] Manually verified (describe below)

## Checklist

- [ ] Follows the Definition of Done in `docs/sprints/README.md`
- [ ] New tenant data has `tenant_id`, row-level security and an isolation test
- [ ] No secrets, patient data or real phone numbers in code, tests or logs
- [ ] Database changes are in a new migration (never edit an applied migration)
- [ ] User-facing text exists in Kinyarwanda, English and French
- [ ] Documentation or ADR updated when behaviour or architecture changed
