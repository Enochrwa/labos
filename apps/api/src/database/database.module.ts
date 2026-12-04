import { Global, Inject, Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { createDb, createPool, type Db } from '@labos/db';
import type pg from 'pg';
import { APP_CONFIG } from '../config/config.module';
import type { Env } from '../config/env';
import { TenantDbService } from './tenant-db.service';
import { DB, PG_POOL } from './tokens';

@Injectable()
class PoolLifecycle implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: pg.Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [APP_CONFIG],
      useFactory: (env: Env) => createPool({ connectionString: env.DATABASE_URL }),
    },
    { provide: DB, inject: [PG_POOL], useFactory: (pool: pg.Pool): Db => createDb(pool) },
    PoolLifecycle,
    TenantDbService,
  ],
  exports: [PG_POOL, DB, TenantDbService],
})
export class DatabaseModule {}
