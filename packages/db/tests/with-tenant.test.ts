import { describe, expect, it } from 'vitest';
import type { Db } from '../src';
import { withTenant } from '../src';

describe('withTenant', () => {
  it('rejects tenant ids that are not UUIDs before touching the database', async () => {
    const fakeDb = {} as unknown as Db;
    await expect(withTenant(fakeDb, "1'; drop table tenants; --", async () => 1)).rejects.toThrow(
      /valid tenant UUID/,
    );
  });
});
