# Laboratory standards

**Status:** placeholder. Created in Sprint 0 so the repository structure is stable. Not yet a workspace package.

**Purpose:** LOINC test codes, UCUM units, reference range selection by age and sex, delta check and critical value rules, Westgard QC rules. Pure functions with no framework dependency.

**Planned for:** Sprint 2 (codes and ranges), Sprint 4 (flags and delta checks), Sprint 9 (QC)

**Technology:** TypeScript, zero runtime dependencies, heavy unit tests

When work starts, add a `package.json` named `@labos/<name>`, follow the conventions in `packages/shared`, and update `docs/sprints`.
