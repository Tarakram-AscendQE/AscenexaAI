/**
 * Applies db/schema.sql to the configured database. Run once when the database is ready:
 *   npm run db:migrate -w backend
 * Safe to re-run. Does nothing to existing tables or rows.
 */
import { readFile } from 'node:fs/promises';
import { loadConfig } from '../config.ts';
import { createPool } from '../db/pool.ts';

const pool = createPool(loadConfig());
if (!pool) {
  console.error('DB_HOST and DB_USER are not set. Configure the database in backend/.env first (see .env.example).');
  process.exit(1);
}
const sql = await readFile(new URL('../../db/schema.sql', import.meta.url), 'utf8');
const statements = sql
  .split(/;\s*$/m)
  .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
  .filter(Boolean);
try {
  for (const s of statements) await pool.query(s);
  console.log(`Schema applied (${statements.length} statements).`);
} finally {
  await pool.end();
}
