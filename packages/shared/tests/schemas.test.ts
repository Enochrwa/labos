import { describe, expect, it } from 'vitest';
import {
  LOCALES,
  DEFAULT_LOCALE,
  ROLES,
  paginatedSchema,
  paginationQuerySchema,
  problemDetailsSchema,
  readinessSchema,
  roleSchema,
  resultFlagSchema,
} from '../src';
import { z } from 'zod';

describe('schemas', () => {
  it('uses Kinyarwanda as the default locale', () => {
    expect(DEFAULT_LOCALE).toBe('rw');
    expect(LOCALES).toEqual(['rw', 'en', 'fr']);
  });

  it('validates roles', () => {
    expect(roleSchema.safeParse('technician').success).toBe(true);
    expect(roleSchema.safeParse('root').success).toBe(false);
    expect(ROLES.length).toBeGreaterThan(5);
  });

  it('validates result flags', () => {
    expect(resultFlagSchema.safeParse('critical_high').success).toBe(true);
    expect(resultFlagSchema.safeParse('weird').success).toBe(false);
  });

  it('applies pagination defaults and bounds', () => {
    expect(paginationQuerySchema.parse({}).limit).toBe(25);
    expect(paginationQuerySchema.parse({ limit: '50' }).limit).toBe(50);
    expect(paginationQuerySchema.safeParse({ limit: 1000 }).success).toBe(false);
  });

  it('builds paginated envelopes', () => {
    const schema = paginatedSchema(z.object({ id: z.string() }));
    expect(schema.parse({ items: [{ id: 'a' }], nextCursor: null }).items).toHaveLength(1);
  });

  it('validates problem details and readiness payloads', () => {
    const problem = problemDetailsSchema.parse({ title: 'Bad Request', status: 400 });
    expect(problem.type).toBe('about:blank');
    const ready = readinessSchema.parse({
      status: 'ok',
      checks: { database: 'up', redis: 'skipped' },
      timestamp: new Date().toISOString(),
    });
    expect(ready.checks.database).toBe('up');
  });
});
