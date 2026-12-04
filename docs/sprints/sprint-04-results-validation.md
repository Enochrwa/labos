# Sprint 4: Results, flags, validation, amendments

**Goal.** Technicians enter results faster than on paper, abnormal and critical values are flagged, supervisors validate, and corrections never destroy history.

**Dates.** 18 to 29 January 2027.

## Stories

### S4-US-01 Fast result entry grid

- Acceptance: for a specimen or order, a grid lists its tests (panel components expanded) with value inputs, unit, reference range and live flag; Tab and Enter move down the column; numeric inputs accept comma or dot decimals; a 10-test panel can be entered in under 30 seconds.
- Acceptance: result types: numeric, text, choice (for example positive or negative), and numeric with qualifier (less than, greater than).
- Endpoints: `POST /v1/results` (batch), `GET /v1/orders/:id/results`.

### S4-US-02 Automatic flags

- Acceptance: each numeric result gets a flag (normal, low, high, critical_low, critical_high) from the patient's reference range; boundary values follow the documented inclusive rule; unknown range gives no flag and a visible notice.
- Approach: `flagResult(value, range)` in `packages/lab-standards`, table-driven tests around each boundary and for decimals.

### S4-US-03 Delta checks

- Acceptance: when a previous result for the same test and patient exists within a configurable window, the grid shows the previous value and warns when the change exceeds a configurable percentage or absolute limit per test.
- Approach: `deltaCheck(current, previous, rule)` pure function; rules stored per test in the catalogue.

### S4-US-04 Critical values

- Acceptance: a critical result requires the technician to record who was notified, how (phone, in person, SMS) and when before validation; unnotified critical results appear on the manager dashboard and the front desk board.

### S4-US-05 Validation and release

- Acceptance: results move from entered to validated by a different user with `results.validate` (configurable to allow self-validation in tiny labs with a warning); validated results are locked; the order becomes completed when all tests are validated.
- Acceptance: a visible audit of entered by, validated by, times.

### S4-US-06 Amendments

- Acceptance: a validated result can be amended only with `results.amend`, a mandatory reason, and creates a new version that supersedes the old one; the report shows "amended" with the date; the old value stays in history.
- Approach: `results` table is insert-only (no UPDATE grant to the runtime role), latest version found through a view `results_current`.

### S4-US-07 Result history and trends

- Acceptance: patient page shows a table and sparkline per test over time with reference band; export patient history as PDF is deferred to Sprint 5.

### S4-US-08 Comments and rejection

- Acceptance: per-result and per-order comments (for example "sample slightly haemolysed"); a specimen can be rejected after entry begins with reason, voiding unvalidated results.

## Technical plan

1. Migration `0005_results` with RLS, insert-only grants, `results_current` view, indexes on `(tenant_id, patient_id, test_id, created_at)` for history queries.
2. `results` module with services for entry, validation, amendment; state transitions guarded and audited.
3. Rules in `packages/lab-standards`: flags, delta checks, critical handling; no framework dependencies.
4. Web: result grid component with keyboard navigation (accessible grid pattern), flag colours plus icons and text (never colour alone), history panel.
5. Offline: results are created offline with client ids; validation requires being online by default (configurable) to prevent conflicting sign-offs.
6. Permissions: `results.enter`, `results.validate`, `results.amend`, `results.view`.

## Test plan

Unit: flags at every boundary and unit conversions, delta rules, state transitions, amendment chains. Integration: insert-only enforcement (UPDATE and DELETE denied), RLS, view returns latest version. E2E: enter, validate, amend, critical notification flow. Playwright: keyboard-only entry of a panel. Property test: any sequence of amendments yields exactly one current version.

## Risks and notes

Clinical correctness is the top risk: every rule needs review by a qualified laboratory professional and documented sources. Keep an explicit "rules version" on each result so later rule changes do not rewrite history. LabOS flags values; it does not diagnose.

## Demo script

Enter a CBC with one critical haemoglobin, record the notification, validate as supervisor, amend a value with a reason, show history and audit.
