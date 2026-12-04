// k6 smoke and light load test.  Run:  k6 run -e BASE_URL=http://localhost:3000 tests/load/smoke.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 10 },
    { duration: '30s', target: 10 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const live = http.get(`${BASE_URL}/api/health/live`);
  check(live, { 'live is 200': (r) => r.status === 200 });
  const info = http.get(`${BASE_URL}/api/v1/system/info`);
  check(info, { 'info is 200': (r) => r.status === 200 });
  sleep(1);
}
