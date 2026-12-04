# Instrument agent

**Status:** placeholder. Created in Sprint 0 so the repository structure is stable. Not yet a workspace package.

**Purpose:** Small program installed on a lab PC that watches analyser export folders or serial and TCP ports (ASTM, HL7), parses results and uploads them to the API.

**Planned for:** Sprint 10 (file import) and Sprint 15 (live interfacing)

**Technology:** Rust or Node.js single binary, local queue (SQLite), signed uploads

When work starts, add a `package.json` named `@labos/<name>`, follow the conventions in `packages/shared`, and update `docs/sprints`.
