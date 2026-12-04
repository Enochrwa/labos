import { describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet, fetchReadiness } from './api';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('apiGet', () => {
  it('returns parsed data on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ value: 3 }));
    await expect(apiGet('/x', (d) => (d as { value: number }).value)).resolves.toBe(3);
  });

  it('converts problem+json into ApiError with the problem attached', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ title: 'Not found', status: 404 }, 404));
    const error = await apiGet('/x', (d) => d).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(404);
    expect((error as ApiError).problem?.title).toBe('Not found');
  });

  it('falls back to a generic message when the error body is not a problem', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('boom', { status: 502 }));
    const error = (await apiGet('/x', (d) => d).catch((e: unknown) => e)) as ApiError;
    expect(error.message).toMatch(/502/);
    expect(error.problem).toBeUndefined();
  });
});

describe('fetchReadiness', () => {
  it('rejects bodies that are not valid readiness payloads', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ nope: true }));
    await expect(fetchReadiness()).rejects.toBeInstanceOf(ApiError);
  });
});
