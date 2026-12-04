import { randomUUID } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { branches, createDb, createPool, tenants } from '@labos/db';
import { readinessSchema } from '@labos/shared';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/bootstrap';
import { loadEnv } from '../../src/config/env';
import { TenantDbService } from '../../src/database/tenant-db.service';
import { eq } from 'drizzle-orm';

const databaseUrl = process.env.DATABASE_URL;
const ownerUrl = process.env.DATABASE_MIGRATION_URL;
const run = databaseUrl && ownerUrl ? describe : describe.skip;

run('API with a real database', () => {
  let app: NestExpressApplication;
  const ownerPool = createPool({ connectionString: ownerUrl ?? '', max: 2 });
  const owner = createDb(ownerPool);
  const suffix = randomUUID().slice(0, 8);
  let tenantA = '';
  let tenantB = '';

  beforeAll(async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      DATABASE_URL: databaseUrl ?? '',
      ...(process.env.REDIS_URL ? { REDIS_URL: process.env.REDIS_URL } : {}),
    });
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.register(env)],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ bufferLogs: true });
    configureApp(app, env);
    await app.init();

    const rows = await owner
      .insert(tenants)
      .values([
        { slug: `api-a-${suffix}`, name: 'A' },
        { slug: `api-b-${suffix}`, name: 'B' },
      ])
      .returning({ id: tenants.id });
    tenantA = rows[0]?.id ?? '';
    tenantB = rows[1]?.id ?? '';
    await owner.insert(branches).values([
      { tenantId: tenantA, code: 'A1', name: 'Branch A1' },
      { tenantId: tenantB, code: 'B1', name: 'Branch B1' },
    ]);
  });

  afterAll(async () => {
    await owner.delete(branches).where(eq(branches.tenantId, tenantA));
    await owner.delete(branches).where(eq(branches.tenantId, tenantB));
    await owner.delete(tenants).where(eq(tenants.id, tenantA));
    await owner.delete(tenants).where(eq(tenants.id, tenantB));
    await ownerPool.end();
    await app.close();
  });

  it('reports ready when PostgreSQL (and Redis, when configured) are reachable', async () => {
    const res = await request(app.getHttpServer()).get('/api/health/ready').expect(200);
    const parsed = readinessSchema.parse(res.body);
    expect(parsed.checks.database).toBe('up');
    if (process.env.REDIS_URL) expect(parsed.checks.redis).toBe('up');
  });

  it('TenantDbService only exposes the tenant bound to the transaction', async () => {
    const tenantDb = app.get(TenantDbService);
    const a = await tenantDb.run(tenantA, (tx) => tx.select().from(branches));
    const b = await tenantDb.run(tenantB, (tx) => tx.select().from(branches));
    expect(a.map((r) => r.code)).toEqual(['A1']);
    expect(b.map((r) => r.code)).toEqual(['B1']);
  });
});
