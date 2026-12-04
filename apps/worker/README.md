# Background worker

**Status:** placeholder. Created in Sprint 0 so the repository structure is stable. Not yet a workspace package.

**Purpose:** BullMQ consumers for SMS and WhatsApp sending, PDF rendering, imports and scheduled reminders.

**Planned for:** Sprint 5 (notifications, PDFs) and Sprint 7 (reminders)

**Technology:** Node.js 22, BullMQ, Redis; shares packages/shared and packages/db

When work starts, add a `package.json` named `@labos/<name>`, follow the conventions in `packages/shared`, and update `docs/sprints`.
