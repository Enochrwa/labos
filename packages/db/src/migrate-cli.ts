import { runMigrations } from './migrate';

const url = process.env.DATABASE_MIGRATION_URL;
if (!url) {
  console.error('DATABASE_MIGRATION_URL is required to run migrations');
  process.exit(1);
}

runMigrations(url)
  .then(() => {
    console.log('Migrations applied');
  })
  .catch((error: unknown) => {
    console.error('Migration failed', error);
    process.exit(1);
  });
