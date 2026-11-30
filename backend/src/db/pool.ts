/**
 * MySQL connection pool. Created only when DB_HOST and DB_USER are set; it connects lazily, on the
 * first query, so the API starts (and answers 503 on blog routes) even while the database is down.
 * The schema is not created here: run `npm run db:migrate` once (see db/schema.sql).
 */
import mysql, { type Pool } from 'mysql2/promise';
import { isDatabaseConfigured, type Config } from '../config.ts';

export function createPool(cfg: Config): Pool | null {
  if (!isDatabaseConfigured(cfg)) return null;
  return mysql.createPool({
    host: cfg.db.host,
    port: cfg.db.port,
    user: cfg.db.user,
    password: cfg.db.password,
    database: cfg.db.database,
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 10_000,
    // Store and read every timestamp in UTC.
    timezone: 'Z',
    charset: 'utf8mb4',
  });
}
