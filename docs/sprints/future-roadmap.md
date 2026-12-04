# Future roadmap (after the pilot starts)

Sprints 8 onward are ordered by expected value, but pilot feedback decides the real order. Each item says what to build, how, what it depends on and the main risk. Promote an item to a full sprint document (copy the format of sprint 1) when it is next.

| Sprint | Theme                                 | Why it matters                                       |
| ------ | ------------------------------------- | ---------------------------------------------------- |
| 8      | Inventory and reagents                | Stock-outs and expiry waste are daily pains          |
| 9      | Quality control                       | Needed for audits and accreditation                  |
| 10     | Instrument file import                | Removes manual retyping for common analysers         |
| 11     | Referral network                      | Network effect and the moat                          |
| 12     | Patient portal                        | Patients keep and share their own history            |
| 13     | Subscriptions and billing             | Turns the pilot into revenue                         |
| 14     | Claims export and insurance           | Reduces payment friction                             |
| 15     | Live analyser interfacing             | Full automation for larger labs                      |
| 16     | Reagent marketplace                   | Extra revenue and supply reliability                 |
| 17     | Multi-branch analytics and benchmarks | Value for groups and owners                          |
| 18     | FHIR export and national integration  | Interoperability with hospitals and national systems |
| 19     | Mobile wrapper and scanning           | Native camera, push notifications, better offline    |
| 20     | Assisted features (carefully)         | Productivity without clinical risk                   |

## Sprint 8: Inventory and reagents

- **Build:** items (reagents, consumables) with units and pack sizes; lots with expiry; stock movements (receive, consume, adjust, discard); reorder levels and alerts; consumption linked to tests (a test uses X units of reagent) so stock decreases automatically; stock counts; supplier list and purchase orders (simple).
- **How:** `inventory` module with ledger-style `stock_movements` (append-only), balances by view; consumption rules table; expiry and low-stock job in the worker; screens for receiving by lot and for stock counts; offline-capable receiving.
- **Depends on:** Sprint 4 results (consumption triggers).
- **Risk:** accurate consumption factors; start with manual adjustments plus estimated consumption.

## Sprint 9: Quality control

- **Build:** QC materials and lots with target mean and standard deviation per analyte; daily QC run entry; Levey-Jennings charts; Westgard rules (1-2s warning, 1-3s, 2-2s, R-4s, 4-1s, 10x) with accept or reject decisions; corrective action log; calibration and maintenance schedules; instrument register; monthly QC report PDF.
- **How:** rules as pure functions in `packages/lab-standards` with exhaustive tests; chart components in `packages/ui`; block result validation for an analyte when its latest QC run is rejected (configurable).
- **Depends on:** Sprint 4, Sprint 8 (lots).
- **Risk:** getting rules and terminology right; validate with an experienced laboratory scientist.

## Sprint 10: Instrument file import

- **Build:** import CSV or text exports from common analysers; mapping from instrument codes to catalogue tests; matching by specimen barcode; review screen before results enter; import history.
- **How:** import profiles stored per instrument model; parsers as pure functions with fixture files from real instruments; upload through the web app first, then a watched folder in the instrument agent.
- **Depends on:** Sprint 3 (barcodes), Sprint 4.
- **Risk:** each analyser differs; collect sample exports from pilot labs and support the top three first.

## Sprint 11: Referral network

- **Build:** send a test request to another LabOS lab with consent; receiver processes and returns results to the sender; status tracking; shared directory of participating labs; billing between labs recorded (not processed).
- **How:** explicit `referrals` and `referral_shares` tables with consent records; cross-tenant access only through narrow SECURITY DEFINER functions or sharing views, never by relaxing RLS; signed events between tenants; notifications.
- **Depends on:** Sprints 4 and 5; legal review of consent and data sharing.
- **Risk:** cross-tenant data exposure; add dedicated isolation and consent tests and a security review before release.

## Sprint 12: Patient portal

- **Build:** patient signs in with phone OTP, sees reports from all labs that share with them, controls sharing, downloads PDFs, receives reminders for follow-up tests.
- **How:** separate audience and token type; portal routes in the API with strict rate limits; a consent ledger; lightweight PWA section; strong privacy defaults.
- **Depends on:** Sprint 5, legal review.
- **Risk:** identity matching across labs; match by verified phone number only and never merge records silently.

## Sprint 13: Subscriptions and billing

- **Build:** plans (by branches and monthly volume), trial periods, invoices, payment through mobile-money collection APIs or manual proof of payment, grace periods and suspension rules, usage metering for messages, admin console for the operator.
- **How:** `subscriptions` module, scheduled jobs for invoicing and reminders, webhooks from payment providers with signature verification and idempotency; do not hold customer funds; use licensed providers.
- **Depends on:** Sprint 7 pilot results (pricing validated).
- **Risk:** regulatory requirements for payments; start with invoices and manual confirmation.

## Sprint 14: Claims export and insurance

- **Build:** insurer and scheme directory, coverage rules per test, claim batches exported in each insurer's format, rejection tracking and resubmission.
- **How:** configurable export templates per insurer; payment reconciliation screen; worker job for batch generation.
- **Depends on:** Sprint 3, discovery with insurers.
- **Risk:** formats and rules vary and change.

## Sprint 15: Live analyser interfacing

- **Build:** instrument agent that connects over serial or TCP using ASTM or HL7, receives results and sends worklists; automatic result import with review rules.
- **How:** `apps/instrument-agent` as a single binary (Rust or Node) with local queue and signed uploads; per-instrument drivers; remote diagnostics.
- **Depends on:** Sprint 10.
- **Risk:** hardware access and vendor documentation; treat each instrument as a small project.

## Sprint 16: Reagent marketplace

- **Build:** supplier catalogues, price lists, orders from low-stock alerts, delivery tracking, commission reporting.
- **How:** supplier tenant type with limited access; order flow reusing purchase orders from Sprint 8.
- **Depends on:** Sprint 8 and supplier agreements.
- **Risk:** needs supplier commitment and volume.

## Sprint 17: Multi-branch analytics and benchmarks

- **Build:** group-level dashboards, comparison between branches, anonymised and consented benchmarks across labs (turnaround, rejection rates).
- **How:** analytics schema with materialised views refreshed by the worker; strict aggregation thresholds to prevent re-identification.
- **Risk:** privacy; never expose small cohorts.

## Sprint 18: FHIR export and national integration

- **Build:** FHIR R4 Observation and DiagnosticReport export and API, terminology mappings, integration adapters for national or hospital systems as agreed.
- **How:** mapping layer in `packages/lab-standards`; conformance tests against public validators; authentication per the partner's requirements.
- **Depends on:** engagement with health authorities.

## Sprint 19: Mobile wrapper and scanning

- **Build:** Capacitor wrapper for Android with native barcode scanning, camera upload, push notifications, background sync and secure storage.
- **How:** reuse the web app; plugin integration behind interfaces in `packages/sync` and `packages/ui`; Play Store release pipeline.
- **Risk:** store policies and device fragmentation.

## Sprint 20: Assisted features (carefully)

- **Build:** non-diagnostic assistance such as draft translations of report comments, anomaly hints for data entry errors, natural language search of the audit log, and report summaries for patients in plain language.
- **How:** optional, off by default, tenant opt-in; no patient data sent to third-party models without a processing agreement and consent; human review always; keep a full log of suggestions and decisions.
- **Risk:** clinical safety and privacy. Never present output as medical advice.

## Continuous tracks (every sprint)

- **Quality:** raise coverage thresholds, add regression tests for every bug, quarterly restore drills.
- **Security:** dependency updates weekly, penetration test yearly, key rotation, access reviews.
- **Performance:** track p95 latency and sync times; index review each quarter.
- **Accessibility and language:** screen reader checks, glossary upkeep, native speaker review of new strings.
- **Documentation:** ADR for each significant decision; changelog; training material updates.
- **Customer discovery:** one visit or interview per week; feed stories into the next planning.

## Expansion options (year two)

Other East African countries (locale and rule packs, local standards), veterinary and environmental labs, radiology reporting, blood bank module, public health reporting integrations, white-label for hospital groups.
