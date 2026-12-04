# ADR 0009: LOINC, UCUM and FHIR-style export from the start

**Status:** Accepted (Sprint 0; applied Sprint 2)

**Context.** Labs will exchange results with hospitals, insurers and national systems.

**Decision.** Test definitions carry a LOINC code when one exists; units are UCUM; the export format follows FHIR Observation and DiagnosticReport shapes. Local names stay in Kinyarwanda, English and French. `packages/lab-standards` holds pure functions for ranges and flags.

**Consequences.** Catalogue entry needs a little more effort, repaid when integrating. Not every local test has a LOINC code; the field is optional but encouraged.
