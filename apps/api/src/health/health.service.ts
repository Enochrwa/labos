import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Redis } from 'ioredis';
import type pg from 'pg';
import type { Readiness } from '@labos/shared';
import { APP_CONFIG } from '../config/config.module';
import type { Env } from '../config/env';
import { PG_POOL } from '../database/tokens';

type CheckStatus = 'up' | 'down' | 'skipped';

@Injectable()
export class HealthService implements OnApplicationShutdown {
  private redis?: Redis;

  constructor(
    @Inject(PG_POOL) private readonly pool: pg.Pool,
    @Inject(APP_CONFIG) private readonly env: Env,
  ) {
    if (env.REDIS_URL) {
      this.redis = new Redis(env.REDIS_URL, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 1000,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      });
      this.redis.on('error', () => undefined);
    }
  }

  async readiness(): Promise<Readiness> {
    const [database, redis] = await Promise.all([this.checkDatabase(), this.checkRedis()]);
    const healthy = database === 'up' && redis !== 'down';
    return {
      status: healthy ? 'ok' : 'degraded',
      checks: { database, redis },
      timestamp: new Date().toISOString(),
    };
  }

  private async checkDatabase(): Promise<CheckStatus> {
    try {
      await this.pool.query('select 1');
      return 'up';
    } catch {
      return 'down';
    }
  }

  private async checkRedis(): Promise<CheckStatus> {
    if (!this.redis) return 'skipped';
    try {
      if (this.redis.status !== 'ready') {
        this.redis.disconnect();
        await this.redis.connect();
      }
      return (await this.redis.ping()) === 'PONG' ? 'up' : 'down';
    } catch {
      return 'down';
    }
  }

  onApplicationShutdown(): void {
    this.redis?.disconnect();
  }
}
