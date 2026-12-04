import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import {
  auditLog,
  branches,
  createDb,
  createPool,
  runMigrations,
  tenants,
  withTenant,
  type Db,
} from '../../src';

const appUrl = process.env.DATABASE_URL;
const ownerUrl = process.env.DATABASE_MIGRATION_URL;
const enabled = Boolean(appUrl && ownerUrl);

/** Drizzle wraps driver errors; look at the whole chain for the database message. */
async function dbError(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    const parts: string[] = [];
    let current: unknown = error;
    while (current instanceof Error) {
      parts.push(current.message);
      current = (current as Error & { cause?: unknown }).cause;
    }
    return parts.join(' | ');
  }
  throw new Error('Expected the database operation to fail, but it succeeded');
}

describe.skipIf(!enabled)('row-level security and tenant isolation', () => {
  const ownerPool = createPool({ connectionString: ownerUrl ?? '', max: 2 });
  const appPool = createPool({ connectionString: appUrl ?? '', max: 4 });
  let owner: Db;
  let app: Db;
  let tenantA = '';
  let tenantB = '';
  let branchA = '';
  let branchB = '';
  const suffix = randomUUID().slice(0, 8);

  beforeAll(async () => {
    await runMigrations(ownerUrl ?? '');
    owner = createDb(ownerPool);
    app = createDb(appPool);
    const [a, b] = await owner
      .insert(tenants)
      .values([
        { slug: `test-a-${suffix}`, name: 'Lab A' },
        { slug: `test-b-${suffix}`, name: 'Lab B' },
      ])
      .returning({ id: tenants.id });
    tenantA = a?.id ?? '';
    tenantB = b?.id ?? '';
    const [ba, bb] = await owner
      .insert(branches)
      .values([
        { tenantId: tenantA, code: 'MAIN', name: 'A main' },
        { tenantId: tenantB, code: 'MAIN', name: 'B main' },
      ])
      .returning({ id: branches.id });
    branchA = ba?.id ?? '';
    branchB = bb?.id ?? '';
  });

  afterAll(async () => {
    await owner.delete(branches).where(eq(branches.tenantId, tenantA));
    await owner.delete(branches).where(eq(branches.tenantId, tenantB));
    await owner.delete(tenants).where(eq(tenants.id, tenantA));
    await owner.delete(tenants).where(eq(tenants.id, tenantB));
    await appPool.end();
    await ownerPool.end();
  });

  it('shows a tenant only its own rows', async () => {
    const rows = await withTenant(app, tenantA, (tx) => tx.select().from(branches));
    expect(rows.map((r) => r.id)).toEqual([branchA]);
    const other = await withTenant(app, tenantB, (tx) => tx.select().from(branches));
    expect(other.map((r) => r.id)).toEqual([branchB]);
  });

  it('shows nothing when no tenant is bound to the transaction', async () => {
    expect(await app.select().from(branches)).toHaveLength(0);
    expect(await app.select().from(tenants)).toHaveLength(0);
  });

  it('does not leak the tenant setting to later queries on the same pool', async () => {
    await withTenant(app, tenantA, (tx) => tx.select().from(branches));
    expect(await app.select().from(branches)).toHaveLength(0);
  });

  it('lets a tenant read only its own tenant record', async () => {
    const rows = await withTenant(app, tenantA, (tx) => tx.select().from(tenants));
    expect(rows.map((r) => r.id)).toEqual([tenantA]);
  });

  it('blocks inserting rows for another tenant', async () => {
    const message = await dbError(
      withTenant(app, tenantA, (tx) =>
        tx.insert(branches).values({ tenantId: tenantB, code: 'EVIL', name: 'Injected' }),
      ),
    );
    expect(message).toMatch(/row-level security/i);
  });

  it('cannot update or delete rows of another tenant', async () => {
    const updated = await withTenant(app, tenantA, (tx) =>
      tx.update(branches).set({ name: 'hacked' }).where(eq(branches.id, branchB)).returning(),
    );
    expect(updated).toHaveLength(0);
    const deleted = await withTenant(app, tenantA, (tx) =>
      tx.delete(branches).where(eq(branches.id, branchB)).returning(),
    );
    expect(deleted).toHaveLength(0);
    const [stillThere] = await owner.select().from(branches).where(eq(branches.id, branchB));
    expect(stillThere?.name).toBe('B main');
  });

  it('bumps the row version and updated_at on every update', async () => {
    const [before] = await owner.select().from(branches).where(eq(branches.id, branchA));
    const [after] = await withTenant(app, tenantA, (tx) =>
      tx
        .update(branches)
        .set({ name: 'A main renamed' })
        .where(eq(branches.id, branchA))
        .returning(),
    );
    expect(after?.version).toBe((before?.version ?? 0) + 1);
    expect((after?.updatedAt ?? new Date(0)).getTime()).toBeGreaterThanOrEqual(
      (before?.updatedAt ?? new Date(0)).getTime(),
    );
  });

  it('prevents the runtime role from creating tenants', async () => {
    const message = await dbError(
      withTenant(app, tenantA, (tx) =>
        tx.insert(tenants).values({ slug: `x-${suffix}`, name: 'X' }),
      ),
    );
    expect(message).toMatch(/permission denied|row-level security/i);
  });

  it('keeps the audit log append-only', async () => {
    const [entry] = await withTenant(app, tenantA, (tx) =>
      tx
        .insert(auditLog)
        .values({
          tenantId: tenantA,
          action: 'branch.update',
          entityType: 'branch',
          entityId: branchA,
        })
        .returning(),
    );
    expect(entry?.id).toBeTruthy();

    const updateMessage = await dbError(
      withTenant(app, tenantA, (tx) =>
        tx
          .update(auditLog)
          .set({ action: 'tampered' })
          .where(eq(auditLog.id, entry?.id ?? '')),
      ),
    );
    expect(updateMessage).toMatch(/permission denied|append-only/i);

    const deleteMessage = await dbError(
      withTenant(app, tenantA, (tx) => tx.delete(auditLog).where(eq(auditLog.id, entry?.id ?? ''))),
    );
    expect(deleteMessage).toMatch(/permission denied|append-only/i);

    // Even the owner cannot rewrite history.
    const ownerMessage = await dbError(
      owner
        .delete(auditLog)
        .where(and(eq(auditLog.tenantId, tenantA), eq(auditLog.id, entry?.id ?? ''))),
    );
    expect(ownerMessage).toMatch(/append-only/i);
  });

  it('refuses audit entries written for another tenant', async () => {
    const message = await dbError(
      withTenant(app, tenantA, (tx) =>
        tx.insert(auditLog).values({ tenantId: tenantB, action: 'x', entityType: 'x' }),
      ),
    );
    expect(message).toMatch(/row-level security/i);
  });
});
