# Sprint 2: Patients and test catalogue (with offline spike)

**Goal.** Front desk can register and find patients quickly; managers can define the tests the lab offers with prices and reference ranges. The offline conventions are proven on these first real entities.

**Dates.** 21 December 2026 to 1 January 2027 (reduced scope around holidays).

## Stories

### S2-US-01 Register a patient

- Acceptance: fields: full name, sex, birth date or estimated age (years and months), phone (optional), district or village (optional), national ID (optional, encrypted), external reference (lab's own number), notes.
- Acceptance: the client generates the UUIDv7 and a human-friendly lab number (`BR-2027-000123` pattern, unique per branch, allocated from a per-branch counter that supports offline gaps through device prefixes).
- Endpoints: `POST /v1/patients`, `GET /v1/patients/:id`, `PATCH /v1/patients/:id` (with `If-Match` version).

### S2-US-02 Find a patient fast

- Acceptance: search by name (fuzzy, accent-insensitive), phone, lab number or national ID; first results within 300 ms on 50,000 patients; typing "uwa" finds "Uwase".
- Approach: `pg_trgm` GIN index on a normalised name column, exact index on phone hash and lab number, `unaccent`; `GET /v1/patients?q=` with cursor pagination; client-side search over the local IndexedDB copy when offline.

### S2-US-03 Duplicate warning

- Acceptance: when saving, the server (and the offline client) suggests probable duplicates (same sex, similar name, birth date within one year or same phone); the user can open the existing record or continue.
- Approach: scoring function in `packages/lab-standards` (pure, tested with a table of cases), server endpoint `POST /v1/patients/duplicates`.

### S2-US-04 Patient history view

- Acceptance: patient page lists visits and orders (empty until Sprint 3) and shows an audit note "viewed by" when a record is opened (read audit).

### S2-US-05 Test catalogue

- Acceptance: managers create tests with code, names in rw/en/fr, LOINC (optional), specimen type, unit (UCUM), result type (numeric, text, choice), decimals, price, turnaround target, active flag.
- Acceptance: panels group tests (for example full blood count) and can be ordered as one item.
- Endpoints: `/v1/catalog/tests`, `/v1/catalog/panels`.
- Seed: a starter catalogue of common tests (CBC components, glucose, malaria RDT, urinalysis, HIV rapid, hepatitis B surface antigen, pregnancy test, widal, stool analysis) with reference ranges, clearly marked as a template to be reviewed by the lab's own director.

### S2-US-06 Reference ranges

- Acceptance: ranges per test by sex and age band (days), with low, high, critical low and critical high; selection function returns the right range for a patient; unknown sex falls back to the broadest range.
- Approach: `selectReferenceRange(test, patient)` in `packages/lab-standards` with boundary tests (exact age limits, newborns, adults).

### S2-US-07 Offline spike (patients and catalogue)

- Acceptance: the web app stores the catalogue and recent patients in IndexedDB; with the browser offline a user can register a patient and search; changes queue in an outbox and sync when online using idempotency keys.
- Approach: first version of `packages/sync` (Dexie schema, outbox table, `pushOutbox()`, `pullChanges()`), `POST /v1/sync/push` and `GET /v1/sync/pull` for these two entities only; sync status badge in the header.
- Tests: Playwright test toggles offline, registers a patient, goes online, verifies server record; unit tests for outbox ordering and idempotency.

## Technical plan

1. Migration `0003_patients_catalog` with RLS and indexes; `unaccent` and `pg_trgm` extensions created by the owner migration.
2. `patients`, `catalog` modules in the API; `packages/lab-standards` created (duplicate scoring, range selection, age calculation helpers).
3. Web: patient list and form (large inputs, inline validation), catalogue management screens, offline layer.
4. Encryption for national ID and phone; searchable hashes; never log them.
5. Add `If-Match` optimistic concurrency helper shared by PATCH routes.

## Test plan

Unit: duplicate scoring, range selection, age bands, name normalisation. Integration: RLS for new tables, trigram search plan with 50,000 generated patients. E2E: CRUD, validation, concurrency conflict (409). Playwright: offline registration journey. Performance: k6 scenario for search.

## Risks and notes

Kinyarwanda names have variable spellings; keep the fuzzy threshold configurable and tune with real lab data. Reference ranges are medically sensitive: every seeded range needs a source and review by a qualified laboratory professional; the UI shows "template, verify before use".

## Demo script

Register patients online and offline, find them by partial name and phone, see a duplicate warning, create a panel with age and sex specific ranges, show sync catching up.
