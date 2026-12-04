import 'reflect-metadata';
import { Logger } from 'nestjs-pino';
import { createApp } from './bootstrap';
import { loadEnv } from './config/env';

async function main(): Promise<void> {
  const env = loadEnv(process.env);
  const app = await createApp(env);
  await app.listen(env.API_PORT, env.API_HOST);
  app.get(Logger).log(`LabOS API listening on http://${env.API_HOST}:${env.API_PORT}/api`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
