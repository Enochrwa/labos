# ADR 0008: Append-only clinical records and audit log

**Status:** Accepted (Sprint 0)

**Context.** Result integrity and traceability are legal and ethical requirements, and they make offline merging safe.

**Decision.** Results and reports are never updated in place; corrections insert a new version that references the previous one with a reason and author. The `audit_log` table rejects `UPDATE` and `DELETE` through a trigger that also applies to the owner role. Tenant data is never hard-deleted except through a documented, audited erasure procedure.

**Consequences.** Queries read the latest version through views or `DISTINCT ON`. Storage grows monotonically; archival is a later concern.
