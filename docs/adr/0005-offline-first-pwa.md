# ADR 0005: Offline-first PWA with an IndexedDB outbox

**Status:** Accepted (Sprint 0; engine built in Sprint 6)

**Context.** Labs face power and connectivity interruptions; staff cannot wait for the network.

**Decision.** A React PWA (Workbox service worker for the app shell) stores working data and an outbox in IndexedDB (Dexie). Records use client-generated UUIDv7 ids and `version` fields; writes are idempotent; clinical data is append-only so merges are safe. See `docs/architecture/offline-sync.md`.

**Consequences.** Every feature must define its offline behaviour in its sprint story. Conventions (ids, versions, idempotency) are mandatory from Sprint 1 even though the full engine arrives in Sprint 6. A native wrapper (Capacitor) can reuse the same code later.
