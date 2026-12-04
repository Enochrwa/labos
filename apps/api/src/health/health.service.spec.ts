import type pg from 'pg';
import type { Env } from '../config/env';
import { loadEnv } from '../config/env';
import { HealthService } from './health.service';

const env = (extra: Record<string, string> = {}): Env =>
  loadEnv({ DATABASE_URL: 'postgres://u:p@localhost/db', ...extra });

const pool = (query: ReturnType<typeof vi.fn>) => ({ query }) as unknown as pg.Pool;

describe('HealthService', () => {
  it('reports ok when the database responds and redis is not configured', async () => {
    const svc = new HealthService(pool(vi.fn().mockResolvedValue({})), env());
    const result = await svc.readiness();
    expect(result.status).toBe('ok');
    expect(result.checks).toEqual({ database: 'up', redis: 'skipped' });
  });

  it('reports degraded when the database is unreachable', async () => {
    const svc = new HealthService(pool(vi.fn().mockRejectedValue(new Error('down'))), env());
    const result = await svc.readiness();
    expect(result.status).toBe('degraded');
    expect(result.checks.database).toBe('down');
  });

  it('reports degraded when redis is configured but unreachable', async () => {
    const svc = new HealthService(
      pool(vi.fn().mockResolvedValue({})),
      env({ REDIS_URL: 'redis://127.0.0.1:1' }),
    );
    const result = await svc.readiness();
    expect(result.checks.redis).toBe('down');
    expect(result.status).toBe('degraded');
    svc.onApplicationShutdown();
  });
});
