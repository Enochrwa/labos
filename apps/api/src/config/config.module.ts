import { DynamicModule, Global, Module } from '@nestjs/common';
import type { Env } from './env';

export const APP_CONFIG = Symbol('APP_CONFIG');

/** Makes the validated environment injectable everywhere via @Inject(APP_CONFIG). */
@Global()
@Module({})
export class ConfigModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: ConfigModule,
      providers: [{ provide: APP_CONFIG, useValue: env }],
      exports: [APP_CONFIG],
    };
  }
}
