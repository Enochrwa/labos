# Offline-first design

Power cuts and weak connectivity are normal in the target environment. Staff must be able to register patients, enter results and print reports without a connection.

## Conventions that start in Sprint 0

- Client-generated **UUIDv7** identifiers (`uuidv7()` in `@labos/shared`).
- `version` and `updated_at` on every synced table; a database trigger bumps both on update.
- Idempotent writes: clients send an `Idempotency-Key` header; the server stores the key and the response for 24 hours.
- Append-only clinical records so merges never lose data.

## Sync protocol (built in Sprint 6, rehearsed in Sprint 2)

**Local store:** IndexedDB (Dexie) holds the data a user needs (their branch, recent patients, active orders, the catalogue) and an **outbox** of pending changes.

**Push:** the client sends outbox items in order: `{ id, entity, operation, payload, baseVersion, idempotencyKey, clientTimestamp }`. The server applies each in a transaction and answers `applied`, `conflict` or `rejected` per item.

**Pull:** the client asks for changes since a per-entity cursor (`updated_at, id`), receives a page, and applies it locally.

**Conflict policy:**

| Data kind                          | Policy                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| Reference data (catalogue, ranges) | Server wins; changed only by managers online                                                       |
| Patient demographics               | Field-level last write wins with a `baseVersion` check; conflicting edits are shown for review     |
| Orders and specimens               | Status changes are events; the latest valid transition wins, invalid ones are rejected with reason |
| Results                            | Never overwritten: a second result for the same test becomes a new version and is flagged          |
| Payments                           | Append-only ledger entries; duplicates removed by idempotency key                                  |

**Sync status UI:** always visible (online, syncing, N pending, N need attention). Items needing attention open a resolution screen.

## Testing

Property-based tests generate random operation sequences on two simulated clients and assert that both converge and nothing is lost. Playwright tests toggle the browser offline mode.

## Limits

Browser storage can be cleared by the user or the operating system. The app must warn when unsynced changes exist and never sign the user out while the outbox is not empty.
