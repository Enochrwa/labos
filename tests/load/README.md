# Load tests

k6 scripts. Install k6 from https://k6.io, then:

```bash
k6 run -e BASE_URL=http://localhost:3000 tests/load/smoke.js
```

Heavier scenarios (result entry, report generation, offline sync bursts) are added with the sprints that build those features.
