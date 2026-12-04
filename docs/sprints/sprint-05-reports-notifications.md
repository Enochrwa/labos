# Sprint 5: Reports, QR verification, notifications

**Goal.** Patients get a professional report they can trust and verify, and are told when it is ready.

**Dates.** 1 to 12 February 2027.

## Stories

### S5-US-01 Branded report PDF

- Acceptance: PDF with lab letterhead (logo, name, address, accreditation text), patient block, order and specimen info, results grouped by section with units, ranges, flags, comments, validator name and signature image, page numbers, and "amended" status when applicable.
- Acceptance: language selectable per report (Kinyarwanda, English, French); A4 and thermal-width layouts; generation under 3 seconds for a typical report.
- Approach: HTML templates rendered to PDF in the worker with Playwright (Chromium) or a lighter renderer such as `@react-pdf/renderer`; decide in an early spike and record in an ADR. Templates live in `packages/ui/report-templates` and are tested with snapshot and visual checks.

### S5-US-02 QR verification

- Acceptance: each issued report has a QR code that opens `https://<domain>/v/<token>`; the page shows the lab name, report date, test names and whether the report is valid, amended or revoked, but not result values until the patient enters a one-time code sent to the registered phone.
- Approach: `verification_token` random 128-bit, stored as hash; report PDF hash (SHA-256) stored and shown; revocation flag; rate limiting and no enumeration.

### S5-US-03 Issue, reissue, revoke

- Acceptance: issuing creates `reports` version N with object key and hash in S3-compatible storage; amendments create a new version and mark the previous as superseded; revoke requires `reports.revoke` and a reason.

### S5-US-04 Share and print

- Acceptance: print from the browser, download, copy secure link (expiring signed URL), share through WhatsApp link (`wa.me`) without sending data through our servers.

### S5-US-05 Notifications

- Acceptance: when a report is issued, an SMS "Your results are ready at <Lab>. Code: <ref>" is queued if the patient has a phone and consented; delivery status is tracked; failures retry with backoff; tenants can disable notifications.
- Approach: `notifications` module with provider interface (`SmsProvider`, later `WhatsAppProvider`), BullMQ queue and `apps/worker`; message templates per language with variables; per-tenant cost tracking (segments, price) and monthly cap with alert.
- Tests: provider contract tests with a fake provider; retry and dead-letter behaviour; template rendering.

### S5-US-06 Worker app

- Acceptance: `apps/worker` runs queues for PDF rendering, notifications and cleanup; health endpoint; graceful shutdown; concurrency configurable; a Dockerfile and a service in `docker-compose.prod.yml`.

### S5-US-07 Patient history PDF

- Acceptance: a cumulative report of selected tests over time for a patient with trend charts (server-rendered SVG).

## Technical plan

1. Migration `0006_reports_notifications` (`reports`, `report_files`, `notifications`, `notification_templates`, `tenant_settings` for branding).
2. Object storage client (S3 API) with signed URLs; bucket per environment; server-side encryption flag.
3. Public routes for verification with strict rate limits and no tenant context until the token is resolved by a narrow SECURITY DEFINER function.
4. Settings screens for letterhead, signature, notification templates and caps.
5. Observability: queue depth and failure metrics exposed for Sprint 7 dashboards.

## Test plan

Unit: template rendering, token hashing, retry policy. Integration: S3 (MinIO) upload and signed URL, queue processing end to end, RLS for new tables. E2E: issue a report, verify through the public page, revoke and see the status change. Visual regression for report templates in the three languages. Security: token guessing and rate limit tests.

## Risks and notes

SMS provider selection and sender ID approval take time; start the process in Sprint 3. PDF rendering memory use on a small server needs measurement. Never include result values in SMS.

## Demo script

Validate an order, watch the SMS arrive (console or test provider), open the PDF, scan the QR with a phone, verify with the code, amend a result and show the old report marked superseded.
