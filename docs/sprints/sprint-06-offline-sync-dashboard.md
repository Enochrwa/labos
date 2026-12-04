# Sprint 6: Offline sync engine and dashboard

**Goal.** Everything built so far works without a connection and converges safely when back online; managers see how the lab is performing.

**Dates.** 15 to 26 February 2027.

## Stories

### S6-US-01 Complete sync engine

- Acceptance: all entities (patients, catalogue, orders, specimens, payments, results, comments, reports metadata) sync both ways with per-entity cursors, batching, retries with backoff and resumable pulls.
- Approach: finish `packages/sync` using the protocol in `docs/architecture/offline-sync.md`; server `sync` module with `sync_changes` feed (trigger-populated), `POST /v1/sync/push`, `GET /v1/sync/pull?cursor=`; idempotency table with 24 hour retention.

### S6-US-02 Conflict handling

- Acceptance: conflicts follow the documented per-entity policy; items needing human review appear in a "Needs attention" screen showing both versions and allowing keep mine, keep theirs, or merge fields.

### S6-US-03 Sync status and safety

- Acceptance: persistent sync badge (online, syncing, pending count, attention count); sign-out is blocked while the outbox is not empty unless confirmed; storage quota and eviction warnings; "export unsynced data" emergency file.

### S6-US-04 Offline validation rules

- Acceptance: which actions need to be online is configurable and clearly explained in the UI (default: validation and amendment need connectivity; entry and registration do not).

### S6-US-05 Service worker and install

- Acceptance: app shell loads offline after first visit; update prompt when a new version is available; install prompt and iOS and Android instructions; background sync where supported with a manual fallback.

### S6-US-06 Dashboard

- Acceptance: for the selected branch and period: tests per day, orders by status, median and 90th percentile turnaround by section, pending and overdue work, critical results awaiting notification, revenue by payment method, top tests, rejected specimens by reason.
- Approach: SQL views and a `dashboard` module with indexed queries; cache for 60 seconds; charts with lightweight SVG components.

### S6-US-07 Data export

- Acceptance: owners can export orders, results and payments as CSV for a date range (audited, permissioned).

## Technical plan

1. Migration `0007_sync` (`sync_changes`, `idempotency_keys`, triggers on synced tables).
2. Property-based convergence tests with `fast-check` simulating two or three clients with random offline periods.
3. Chaos tests in Playwright: network drops mid-push, duplicate pushes, clock skew.
4. Performance: pull of 10,000 changes completes in under 10 seconds on a mid-range phone profile; IndexedDB queries indexed.
5. Dashboard queries tested with 1 million generated rows.

## Test plan

Unit: outbox ordering, backoff, cursor handling, conflict resolution functions. Integration: push and pull against real PostgreSQL, idempotency, RLS on sync tables. E2E and Playwright: offline day simulation (register, order, enter results offline; sync; verify no loss). Load: k6 sync scenario with 50 simulated clients.

## Risks and notes

This is the hardest sprint; keep the protocol small and well tested. If scope slips, ship manual "sync now" with fewer background features rather than weakening conflict safety. Browser storage eviction on mobile requires clear user guidance.

## Demo script

Put the phone in airplane mode, register a patient, order tests, enter results, edit the same patient on a second device, reconnect both, resolve one conflict, show the dashboard update.
