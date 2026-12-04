# Health data checklist (before the first real patient record)

- [ ] Data processing agreement signed with each pilot lab
- [ ] Privacy notice shown to patients in Kinyarwanda, English and French
- [ ] Hosting region and cross-border transfer position confirmed with a lawyer
- [ ] Penetration test completed and critical findings fixed
- [ ] Row-level security isolation tests green in CI on the release commit
- [ ] Field encryption keys generated, stored outside the repository, rotation tested
- [ ] Backups encrypted; restore drill passed in the last 30 days
- [ ] Audit log verified: reads and writes of patient records are recorded
- [ ] Role matrix reviewed with the lab manager; least privilege confirmed
- [ ] MFA enforced for owners and managers
- [ ] Incident response contacts filled in and tested with a drill
- [ ] Synthetic data used in all demos and training; no production data in development
- [ ] Support staff access procedure documented (consent, time-limited, logged)
- [ ] Data export and erasure procedures tested
