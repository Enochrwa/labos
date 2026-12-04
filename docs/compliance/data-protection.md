# Data protection

> Not legal advice. Confirm every point with a qualified Rwandan lawyer before holding real patient data.

## Principles applied in the design

| Principle                     | How LabOS applies it                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| Lawful basis and consent      | Record consent for sharing results (portal, referrals); labs remain data controllers |
| Purpose limitation            | Data is used only to provide laboratory services; no selling or ad targeting         |
| Data minimisation             | Collect only needed fields; national ID is optional and encrypted                    |
| Accuracy                      | Versioned corrections with reasons                                                   |
| Storage limitation            | Retention settings per tenant; erasure procedure with audit                          |
| Integrity and confidentiality | RLS, encryption, access control, audit, backups                                      |
| Accountability                | Audit log, documented decisions (ADRs), incident response runbook                    |

## Roles

LabOS operator acts as **processor** for each lab (the **controller**). A data processing agreement with each tenant is required before the pilot.

## To resolve with a lawyer

- Registration and notification duties under Rwanda's data protection law and who the supervisory authority is.
- Rules on cross-border transfers (affects hosting region, SMS providers, backups).
- Retention periods for laboratory records and patient rights (access, correction, erasure).
- Breach notification deadlines and content.
- Requirements from health authorities for health information systems.

## Product features that serve compliance

Consent records, data export per patient, erasure workflow, access log per patient, tenant-level retention, data processing agreement template, privacy notices in Kinyarwanda, English and French (Sprint 7).
