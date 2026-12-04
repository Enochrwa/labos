import { Inject, Injectable } from '@nestjs/common';
import { withTenant, type Db, type DbTransaction } from '@labos/db';
import { DB } from './tokens';

/**
 * The only supported way for feature modules to touch tenant data.
 * It binds the tenant to the transaction so PostgreSQL row-level security applies.
 */
@Injectable()
export class TenantDbService {
  constructor(@Inject(DB) private readonly db: Db) {}

  run<T>(tenantId: string, fn: (tx: DbTransaction) => Promise<T>): Promise<T> {
    return withTenant(this.db, tenantId, fn);
  }
}
