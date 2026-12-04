# Sprint plan

Two-week sprints. Dates assume a start on Monday 7 December 2026 and full-time effort by one developer with AI assistance; part-time work stretches them proportionally. Sprint 2 spans the year-end holidays, so plan a lighter scope or shift it by a week.

| Sprint   | Dates (planned)        | Theme                                                  | Document                                            | Status   |
| -------- | ---------------------- | ------------------------------------------------------ | --------------------------------------------------- | -------- |
| 0        | 3 to 4 Dec 2026        | Foundations                                            | [sprint-00](sprint-00-foundations.md)               | **Done** |
| 1        | 7 to 18 Dec 2026       | Identity, tenancy, roles, audit                        | [sprint-01](sprint-01-identity-tenancy.md)          | Next     |
| 2        | 21 Dec to 1 Jan 2027   | Patients and test catalogue (offline spike)            | [sprint-02](sprint-02-patients-catalogue.md)        | Planned  |
| 3        | 4 to 15 Jan 2027       | Orders, specimens, payments                            | [sprint-03](sprint-03-orders-specimens-payments.md) | Planned  |
| 4        | 18 to 29 Jan 2027      | Results, flags, validation, amendments                 | [sprint-04](sprint-04-results-validation.md)        | Planned  |
| 5        | 1 to 12 Feb 2027       | Reports, QR verification, notifications                | [sprint-05](sprint-05-reports-notifications.md)     | Planned  |
| 6        | 15 to 26 Feb 2027      | Offline sync engine and dashboard                      | [sprint-06](sprint-06-offline-sync-dashboard.md)    | Planned  |
| 7        | 1 to 12 Mar 2027       | Pilot readiness                                        | [sprint-07](sprint-07-pilot-readiness.md)           | Planned  |
| 8 onward | After the pilot starts | Inventory, QC, instruments, referrals, portal, billing | [future roadmap](future-roadmap.md)                 | Backlog  |

Pilot start target: mid-March 2027, with 2 to 3 labs running in parallel with paper for 30 to 60 days.

## How sprints run

- **Planning (first day):** confirm stories, split anything larger than 2 days, list risks, create issues with the **Sprint task** template.
- **Daily:** short written note in the issue or a `docs/sprints/notes` file: done, next, blocked.
- **Demo (last day):** run the demo script in the sprint document on a clean environment; record a short video.
- **Retrospective (last day):** what to keep, change, stop. Add actions to the next sprint.
- **Discovery continues:** one lab visit or interview per week; feedback becomes stories.

## Definition of done (applies to every story)

1. Acceptance criteria met and demonstrated.
2. Tests: unit, API or component, and an integration test when touching data; coverage thresholds hold.
3. Tenant safety: new tables have `tenant_id`, RLS and an isolation test.
4. Authorisation checked on every route (tests for allowed and forbidden roles from Sprint 1).
5. Audit: mutations write audit entries.
6. Offline behaviour defined (works offline, queued, or online-only with a clear message).
7. Accessibility and low-end devices: keyboard navigable, readable contrast, large touch targets, no horizontal scrolling at 360 px width.
8. Translations in Kinyarwanda, English and French (Kinyarwanda and French copy reviewed by a native speaker before pilot).
9. Observability: structured logs with request id, no personal data in logs.
10. Documentation: runbook, ADR or architecture doc updated; OpenAPI accurate; changelog entry.
11. CI green on `main` including e2e.

## Story format

`S<sprint>-US-<n>`: **As a** role **I want** capability **so that** benefit. Each has acceptance criteria written as testable statements, a technical approach, and the tests required.

## Estimation and capacity

Use ideal days (0.5, 1, 2, 3). Plan for 8 productive days per sprint; keep about 20 percent unplanned for bugs, feedback and support. If a sprint is at risk, cut scope from the bottom of the list, never the tests or tenant safety.
