import { StandardSchemaValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { API_PREFIX, API_VERSION, REQUEST_ID_HEADER } from '@labos/shared';
import { AppModule } from './app.module';
import { ProblemDetailsFilter } from './common/problem-details.filter';
import { validationExceptionFactory } from './common/validation';
import type { Env } from './config/env';
import { APP_VERSION } from './version';

/** Applies every cross-cutting setting. Shared by the real server and by tests. */
export function configureApp(app: NestExpressApplication, env: Env): void {
  app.useLogger(app.get(Logger));
  // The API runs behind one reverse proxy (Caddy), so trust exactly one hop for client IPs.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  // Swagger UI needs inline scripts; the relaxed policy applies only when docs are enabled.
  app.use(helmet({ contentSecurityPolicy: env.SWAGGER_ENABLED ? false : undefined }));
  app.setGlobalPrefix(API_PREFIX);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: API_VERSION });
  app.enableCors({
    origin: env.CORS_ORIGINS,
    credentials: true,
    exposedHeaders: [REQUEST_ID_HEADER],
  });
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({ exceptionFactory: validationExceptionFactory }),
  );
  app.useGlobalFilters(new ProblemDetailsFilter());
  app.enableShutdownHooks();

  if (env.SWAGGER_ENABLED) {
    const config = new DocumentBuilder()
      .setTitle('LabOS API')
      .setDescription('Laboratory information system for small labs and clinics')
      .setVersion(APP_VERSION)
      .addBearerAuth()
      .build();
    SwaggerModule.setup(`${API_PREFIX}/docs`, app, SwaggerModule.createDocument(app, config));
  }
}

export async function createApp(env: Env): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.register(env), {
    bufferLogs: true,
  });
  configureApp(app, env);
  return app;
}
