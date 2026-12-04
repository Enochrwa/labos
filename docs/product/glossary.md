# Glossary

| Term            | Meaning                                                                                 |
| --------------- | --------------------------------------------------------------------------------------- |
| Tenant          | One laboratory or clinic organisation using LabOS                                       |
| Branch          | A physical site of a tenant                                                             |
| Order           | A request for one or more tests for a patient                                           |
| Specimen        | The sample (blood, urine, swab) collected for tests, tracked by barcode                 |
| Panel           | A named group of tests, such as a full blood count                                      |
| Reference range | The expected interval for a test result, which can depend on age and sex                |
| Critical value  | A result so abnormal that the clinician must be informed urgently                       |
| Delta check     | Comparing a result with the patient's previous result to catch errors or real change    |
| Validation      | Supervisor sign-off that releases a result for reporting                                |
| Amendment       | A correction to a released result, stored as a new version with a reason                |
| QC              | Quality control: running control materials to prove the analyser is reliable            |
| Levey-Jennings  | A control chart of QC values over time                                                  |
| Westgard rules  | Rules (for example 1-2s, 1-3s, 2-2s, R-4s) that decide if a QC run is acceptable        |
| LOINC           | International code system for laboratory tests                                          |
| UCUM            | Standard for units of measure                                                           |
| FHIR            | Standard for exchanging health data (Observation, DiagnosticReport)                     |
| HL7, ASTM       | Message formats used by analysers and hospital systems                                  |
| Outbox          | Local queue of changes waiting to be sent to the server                                 |
| RLS             | Row-level security in PostgreSQL                                                        |
| OTP             | One-time password sent by SMS                                                           |
| Idempotency key | Unique key that lets the server ignore duplicate submissions from retries               |
| Ikimina         | A community savings group (appears in the wider product portfolio, not in LabOS itself) |
