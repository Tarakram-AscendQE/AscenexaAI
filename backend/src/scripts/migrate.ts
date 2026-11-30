/**
 * Creates the blog's tables in the configured database if they are missing:
 *   npm run db:migrate -w backend
 * The server also does this when it starts (unless DB_AUTO_MIGRATE=false). Safe to re-run.
 */
import '../load-env.ts';
import { loadConfig } from '../config.ts';
import { applySchema } from '../db/migrate.ts';
import { createPool } from '../db/pool.ts';

const pool = createPool(loadConfig());
if (!pool) {
  console.error('No database is configured. Set DATABASE_URL, or DB_HOST, DB_USER, DB_PASSWORD and DB_NAME (see backend/.env.example).');
  process.exit(1);
}
try {
  console.log(`Schema applied (${await applySchema(pool)} statements).`);
} finally {
  await pool.end();
}
