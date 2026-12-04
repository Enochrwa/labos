import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { APP_CONFIG } from '../config/config.module';
import type { Env } from '../config/env';
import { APP_VERSION } from '../version';

@ApiTags('system')
@Controller({ path: 'system', version: '1' })
export class SystemController {
  constructor(@Inject(APP_CONFIG) private readonly env: Env) {}

  @Get('info')
  @ApiOperation({ summary: 'Public build information' })
  info() {
    return {
      name: this.env.APP_NAME,
      version: APP_VERSION,
      environment: this.env.NODE_ENV,
      time: new Date().toISOString(),
    };
  }
}
