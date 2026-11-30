/**
 * Creates the blog's tables (db/schema.sql) in the configured database if they are missing.
 * Every statement is CREATE TABLE IF NOT EXISTS: existing tables and rows are never changed.
 */
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import type { Pool } from 'mysql2/promise';
import { mysqlUserRepository } from '../blogs/repository.ts';

const SCHEMA = new URL('../../db/schema.sql', import.meta.url);

export async function schemaStatements(): Promise<string[]> {
  const sql = await readFile(SCHEMA, 'utf8');
  return sql
    .split(/;\s*$/m)
    .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
    .filter(Boolean);
}

/** Applies the schema. Returns the number of statements run. */
export async function applySchema(pool: Pool): Promise<number> {
  const statements = await schemaStatements();
  for (const s of statements) await pool.query(s);
  return statements.length;
}

/** Creates the studio account, or resets its password and switches it back on. */
export async function ensureStudioAdmin(pool: Pool, username: string, password: string): Promise<void> {
  await mysqlUserRepository(pool).upsert(username, await bcrypt.hash(password, 12));
}
