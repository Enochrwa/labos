# Sprint 3: Orders, specimens, payments

**Goal.** A patient walks in, tests are ordered, samples are labelled and tracked, payment is recorded and a receipt printed.

**Dates.** 4 to 15 January 2027.

## Stories

### S3-US-01 Create an order

- Acceptance: choose patient, add tests and panels, optional clinician name and clinical notes, priority (routine, urgent); total price calculated from the catalogue with optional discount (reason required).
- Endpoints: `POST /v1/orders`, `GET /v1/orders`, `GET /v1/orders/:id`, `POST /v1/orders/:id/cancel` (reason required).
- Order number format per branch (`ORD-2027-000045`), offline-safe like patient numbers.

### S3-US-02 Specimens and labels

- Acceptance: each order generates required specimens by specimen type (for example one EDTA tube for the CBC panel); each specimen has a unique barcode; labels print from the browser (CODE128, 50 x 25 mm and A4 sheet layouts) with patient name, age, sex, order number, tests, collection time.
- Approach: server-side grouping rules in `catalog` (tests map to specimen types); client-side barcode rendering with JsBarcode and a print stylesheet; later thermal printer support through the browser print dialog.

### S3-US-03 Track specimens

- Acceptance: statuses ordered, collected, received, in process, completed, rejected; each transition records user and time; rejection requires a reason from a list (haemolysed, insufficient volume, wrong tube, unlabelled, other) and notifies front desk.
- Acceptance: scan a barcode (camera or USB scanner acting as keyboard) to open a specimen and advance its status.
- Approach: state machine in `packages/lab-standards` with table-driven tests of valid and invalid transitions.

### S3-US-04 Worklists

- Acceptance: technicians see a worklist by section (haematology, chemistry, microbiology, serology, urine and stool) filtered by branch, priority and status, oldest first, with turnaround target countdown.

### S3-US-05 Payments and receipts

- Acceptance: record one or more payments per order (cash, mobile money with reference, insurance with reference, credit); partial payments allowed; balance visible; printable receipt with lab letterhead; payments are append-only entries, refunds are negative entries with a reason and manager permission.
- Acceptance: daily cash summary per user and per method.
- Endpoints: `POST /v1/orders/:id/payments`, `GET /v1/cash/summary?date=`.

### S3-US-06 Front desk board

- Acceptance: screen showing today's orders with payment state, specimen state and "results ready" state; search by patient or order number.

## Technical plan

1. Migration `0004_orders_specimens_payments` (RLS, indexes on tenant, branch, status, created_at).
2. Order and specimen modules with state machines; payment ledger; sequence allocation function per branch (`app.next_number(branch, kind)`), with offline device prefixes to avoid collisions.
3. Printing utilities in `packages/ui` (label and receipt components with print CSS).
4. Extend `packages/sync` to orders, specimens and payments, with the conflict rules from `docs/architecture/offline-sync.md`.
5. Permissions: `orders.create`, `orders.cancel`, `specimens.receive`, `payments.create`, `payments.refund`.

## Test plan

Unit: pricing, discount rules, state machine, number formats. Integration: RLS, concurrency on sequence allocation (parallel inserts), payment ledger sums. E2E: order to receipt journey, invalid transitions rejected. Playwright: create order offline, print label preview, sync.

## Risks and notes

Label printers vary; start with the browser print dialog and standard label sizes, collect printer models from pilot labs. Insurance schemes differ; keep payment method generic with a reference until claims work in the future roadmap.

## Demo script

Register patient, order a CBC and malaria test, print labels, receive specimens by scanning, take partial payment, print receipt, show the worklist and the cash summary.
