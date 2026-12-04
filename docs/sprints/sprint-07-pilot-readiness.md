# Sprint 7: Pilot readiness

**Goal.** Everything required to run with real labs safely: security verified, operations in place, data imported, people trained.

**Dates.** 1 to 12 March 2027.

## Stories

### S7-US-01 Security review and fixes

- Acceptance: complete the checklist in `docs/compliance/health-data-checklist.md`; independent penetration test (external or a structured self-review with OWASP ASVS level 2 checklist) with all critical and high findings fixed; MFA (TOTP) enforced for owners and managers; CSP headers for the web app; container image scanning in CI; secrets rotation drill.

### S7-US-02 Observability

- Acceptance: OpenTelemetry traces and metrics, Sentry (or equivalent) for errors with personal data scrubbing, Grafana dashboards (API latency, error rate, queue depth, database connections), uptime checks and alerts by SMS or email, log retention policy.

### S7-US-03 Backups and recovery

- Acceptance: continuous WAL archiving or daily dumps plus off-site copies, automated backup success alert, restore drill executed and timed; recovery runbook updated with measured times.

### S7-US-04 Data import tools

- Acceptance: CSV import with validation and preview for patients and catalogue; mapping screen; dry-run mode; error report; support for importing a lab's historical register as read-only history.

### S7-US-05 Onboarding and training

- Acceptance: guided first-run checklist (branding, catalogue review, staff invitations, test print); in-app help; printable quick-start cards in Kinyarwanda and French; a 60-minute training plan; demo tenant with synthetic data.

### S7-US-06 Support and feedback

- Acceptance: in-app feedback button with screenshot; WhatsApp support number; support access flow (lab approves time-limited access, fully audited); status page.

### S7-US-07 Legal and commercial

- Acceptance: terms of service, privacy notice (rw, en, fr), data processing agreement template, pilot agreement; pricing sheet and invoice template.

### S7-US-08 Performance and reliability

- Acceptance: k6 load test at 3x expected pilot load meets thresholds; database indexes reviewed with `EXPLAIN`; connection pool limits tuned; graceful degradation when Redis or storage is down.

### S7-US-09 Translation review

- Acceptance: all Kinyarwanda and French strings reviewed by native-speaking laboratory professionals; glossary of laboratory terms agreed and applied.

### S7-US-10 Pilot plan

- Acceptance: 2 to 3 pilot labs selected; success metrics and dashboard defined (see product vision); weekly check-ins scheduled; rollback plan to paper.

## Technical plan

1. Add `tenant_settings` for MFA policy, retention and feature flags.
2. Implement `app.support_access` grants with expiry and audit.
3. Add Trivy (or equivalent) container scan to `docker.yml` and fail on critical vulnerabilities.
4. Configure branch protection on `main` requiring `ci-success`, signed commits optional, and CODEOWNERS review.
5. Release `v0.1.0` and deploy to production using the runbook; run the post-deploy smoke tests.

## Test plan

Security regression suite (authentication, authorisation, tenant isolation, rate limits). Chaos drill: stop the database, Redis and storage in turn and verify user-visible behaviour. Restore drill. Load test. Accessibility audit with axe and manual screen reader pass on key flows.

## Go or no-go criteria

All items in the health data checklist complete; two successful restore drills; zero open critical or high security findings; offline day simulation passes; pilot lab staff trained; legal documents signed.

## Demo script

Full day-in-the-life on a fresh production-like environment: onboarding, import, patient to report, offline interval, support access, backup and restore.
