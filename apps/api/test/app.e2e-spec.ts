import { Body, Controller, Post } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { z } from 'zod';
import { livenessSchema, problemDetailsSchema, readinessSchema } from '@labos/shared';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/bootstrap';
import { loadEnv, type Env } from '../src/config/env';

const testEnv = (extra: Record<string, string> = {}): Env =>
  loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    // Nothing listens on this port, so readiness reports the database as down.
    DATABASE_URL: 'postgres://nobody:nothing@127.0.0.1:1/none',
    ...extra,
  });

@Controller({ path: 'echo', version: '1' })
class EchoController {
  @Post()
  echo(@Body({ schema: z.object({ name: z.string().min(2) }) }) body: { name: string }) {
    return body;
  }
}

async function bootApp(env: Env): Promise<NestExpressApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(env)],
    controllers: [EchoController],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ bufferLogs: true });
  configureApp(app, env);
  await app.init();
  return app;
}

describe('API (e2e, no database needed)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await bootApp(testEnv({ SWAGGER_ENABLED: 'true' }));
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health/live returns liveness and a request id', async () => {
    const res = await request(app.getHttpServer()).get('/api/health/live').expect(200);
    expect(livenessSchema.safeParse(res.body).success).toBe(true);
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('echoes a caller supplied request id', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/health/live')
      .set('x-request-id', 'trace-123')
      .expect(200);
    expect(res.headers['x-request-id']).toBe('trace-123');
  });

  it('GET /api/health/ready returns 503 when the database is down', async () => {
    const res = await request(app.getHttpServer()).get('/api/health/ready').expect(503);
    const parsed = readinessSchema.parse(res.body);
    expect(parsed.status).toBe('degraded');
    expect(parsed.checks.database).toBe('down');
  });

  it('GET /api/v1/system/info returns build information', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/system/info').expect(200);
    expect(res.body).toMatchObject({ name: 'labos', environment: 'test' });
  });

  it('returns problem+json for unknown routes', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/nothing').expect(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    const problem = problemDetailsSchema.parse(res.body);
    expect(problem.status).toBe(404);
    expect(problem.requestId).toBeTruthy();
  });

  it('sets security headers and hides the framework', async () => {
    const res = await request(app.getHttpServer()).get('/api/health/live');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('serves the OpenAPI document when swagger is enabled', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(res.body.info.title).toBe('LabOS API');
    expect(Object.keys(res.body.paths)).toEqual(expect.arrayContaining(['/api/health/live']));
  });

  it('validates request bodies with zod schemas and reports every issue', async () => {
    const bad = await request(app.getHttpServer())
      .post('/api/v1/echo')
      .send({ name: 'a' })
      .expect(400);
    const problem = problemDetailsSchema.parse(bad.body);
    expect(problem.code).toBe('validation_error');
    expect(problem.errors?.[0]?.path).toBe('name');
    const good = await request(app.getHttpServer())
      .post('/api/v1/echo')
      .send({ name: 'Amina' })
      .expect(201);
    expect(good.body).toEqual({ name: 'Amina' });
  });
});

describe('API rate limiting (e2e)', () => {
  it('returns 429 problem+json after the limit is exceeded, but never for probes', async () => {
    const app = await bootApp(testEnv({ RATE_LIMIT_PER_MINUTE: '3' }));
    const server = app.getHttpServer();
    for (let i = 0; i < 3; i++) await request(server).get('/api/v1/system/info').expect(200);
    const limited = await request(server).get('/api/v1/system/info').expect(429);
    expect(limited.headers['content-type']).toContain('application/problem+json');
    for (let i = 0; i < 6; i++) await request(server).get('/api/health/live').expect(200);
    await app.close();
  });
});
