import { loadEnv } from './env';

const base = { DATABASE_URL: 'postgres://u:p@localhost:5432/db' };

describe('loadEnv', () => {
  it('applies safe defaults', () => {
    const env = loadEnv(base);
    expect(env.NODE_ENV).toBe('development');
    expect(env.API_PORT).toBe(3000);
    expect(env.SWAGGER_ENABLED).toBe(false);
    expect(env.CORS_ORIGINS).toEqual([]);
    expect(env.RATE_LIMIT_PER_MINUTE).toBe(120);
  });

  it('parses numbers, booleans and comma separated origins', () => {
    const env = loadEnv({
      ...base,
      API_PORT: '8080',
      SWAGGER_ENABLED: 'true',
      CORS_ORIGINS: 'http://a.test, http://b.test ,',
      RATE_LIMIT_PER_MINUTE: '30',
    });
    expect(env.API_PORT).toBe(8080);
    expect(env.SWAGGER_ENABLED).toBe(true);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
    expect(env.RATE_LIMIT_PER_MINUTE).toBe(30);
  });

  it('fails fast with a readable message when required values are missing', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL: is required|DATABASE_URL/);
  });

  it('rejects invalid values', () => {
    expect(() => loadEnv({ ...base, API_PORT: '70000' })).toThrow(/API_PORT/);
    expect(() => loadEnv({ ...base, LOG_LEVEL: 'loud' })).toThrow(/LOG_LEVEL/);
    expect(() => loadEnv({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow(/JWT_ACCESS_SECRET/);
  });
});
