# MVP scope

The MVP is what a pilot lab needs to stop using paper for daily work. It spans Sprints 1 to 7.

## In scope

| Area            | Capability                                                                                  | Sprint |
| --------------- | ------------------------------------------------------------------------------------------- | ------ |
| Accounts        | Tenant provisioning, branches, staff invitations, phone OTP and PIN login, roles            | 1      |
| Audit           | Append-only audit trail with search                                                         | 1      |
| Patients        | Registry, fast search, duplicate warnings, history                                          | 2      |
| Catalogue       | Tests and panels with LOINC and UCUM, reference ranges by age and sex, prices               | 2      |
| Orders          | Order entry, specimen labels with barcodes, status tracking, rejection with reason          | 3      |
| Payments        | Record payments, receipts, daily cash summary                                               | 3      |
| Results         | Fast grid entry, auto flags, delta checks, critical alerts, validation sign-off, amendments | 4      |
| Reports         | Branded PDF, QR verification page, shareable link                                           | 5      |
| Notifications   | SMS (and WhatsApp when available) result-ready alerts with cost tracking                    | 5      |
| Offline         | Full offline capture and sync with conflict handling                                        | 6      |
| Dashboard       | Tests per day, turnaround, pending work, revenue                                            | 6      |
| Pilot readiness | Security review, backups, monitoring, data import, onboarding and training material         | 7      |

## Out of scope for the MVP (see the future roadmap)

Inventory, QC module, instrument interfacing, referral network, patient portal, subscriptions and billing automation, insurance claims, analytics benchmarking, reagent marketplace, native mobile apps.

## Non-functional requirements

- Works on a low-end Android phone and an older PC; initial load under about 3 seconds on a typical mobile connection after first visit (cached shell).
- Entering a 10-test panel result takes less than 30 seconds.
- Zero cross-tenant exposure; all clinical changes traceable.
- Recover from a server loss within 4 hours using the backup runbook.
