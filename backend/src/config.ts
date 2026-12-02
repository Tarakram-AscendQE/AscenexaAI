/**
 * Runtime configuration, read once from environment variables (see .env.example).
 * Nothing here connects to anything: the database pool is created in db/pool.ts, and only when a
 * database is configured (DATABASE_URL, or DB_HOST and DB_USER; see dbSettings below).
 */
import { randomBytes } from 'node:crypto';
import path from 'node:path';

export type BlogStore = 'mysql' | 'memory';

export interface StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Public base URL the stored images are served from. */
  publicUrl: string;
}

export interface Config {
  port: number;
  production: boolean;
  /** Number of proxy hops to trust for the client address (1 behind the frontend nginx). */
  trustProxy: number;
  /** `memory` keeps articles in process memory: for local development and tests only. */
  store: BlogStore;
  db: DbConfig;
  /** Create missing tables (db/schema.sql) when the server starts. */
  autoMigrate: boolean;
  /**
   * Studio accounts kept in place at start-up (MySQL): each is created, or its password reset to
   * this one. STUDIO_ADMIN_USERNAME / _PASSWORD, then STUDIO_ADMIN_2_USERNAME / _PASSWORD, _3_, …
   */
  studioAdmins: StudioAccount[];
  jwt: { secret: string; expiresIn: string };
  uploads: { dir: string; baseUrl: string; maxBytes: number };
  storage: StorageConfig;
  /** Built website to serve as well (single-app hosts). Empty: API only. */
  siteDir: string;
  /** Studio account created at start-up in memory mode (development only). */
  devAdmin: { username: string; password: string };
}

export interface StudioAccount {
  username: string;
  password: string;
}

/**
 * The studio accounts set in the environment: STUDIO_ADMIN_USERNAME / STUDIO_ADMIN_PASSWORD, then
 * any numbered ones (STUDIO_ADMIN_2_USERNAME / STUDIO_ADMIN_2_PASSWORD, …) in number order.
 * Usernames are lower-cased, as sign-in does.
 */
export function studioAccounts(env: NodeJS.ProcessEnv): StudioAccount[] {
  const numbers = Object.keys(env)
    .map((k) => /^STUDIO_ADMIN_(\d+)_USERNAME$/.exec(k)?.[1])
    .filter((n): n is string => n !== undefined)
    .sort((a, b) => Number(a) - Number(b));
  return ['STUDIO_ADMIN', ...numbers.map((n) => `STUDIO_ADMIN_${n}`)]
    .map((prefix) => ({ username: str(env, `${prefix}_USERNAME`).toLowerCase(), password: env[`${prefix}_PASSWORD`] ?? '' }))
    .filter((a) => a.username);
}

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  /** Connect over TLS (managed databases often require it). */
  ssl: boolean;
}

const str = (env: NodeJS.ProcessEnv, name: string, fallback = ''): string => env[name]?.trim() ?? fallback;

/** The first of several variable names that is set: hosting platforms name them differently. */
const first = (env: NodeJS.ProcessEnv, names: string[]): string | undefined => {
  for (const n of names) {
    const v = env[n];
    if (v !== undefined && v.trim() !== '') return v;
  }
  return undefined;
};

const yes = (v: string | undefined) => /^(1|true|yes|on|required?)$/i.test(v?.trim() ?? '');

/**
 * Database settings, from a connection URL (DATABASE_URL or MYSQL_URL, as mysql://user:pass@host:3306/name)
 * and/or separate variables (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, with the MYSQL_* and
 * MYSQL* spellings some hosts use). Separate variables override the URL's parts.
 */
export function dbSettings(env: NodeJS.ProcessEnv): DbConfig {
  const db: DbConfig = { host: '', port: 3306, user: '', password: '', database: 'ascenexaai_blogs', ssl: false };
  const url = first(env, ['DATABASE_URL', 'MYSQL_URL', 'DB_URL']);
  if (url) {
    let u: URL;
    try {
      u = new URL(url.trim());
    } catch {
      throw new Error('DATABASE_URL is not a valid URL (expected mysql://user:password@host:3306/database).');
    }
    if (!/^(mysql|mysql2|mariadb):$/.test(u.protocol)) throw new Error(`DATABASE_URL must be a MySQL URL (mysql://...), got ${u.protocol}//...`);
    db.host = u.hostname;
    if (u.port) db.port = Number(u.port);
    db.user = decodeURIComponent(u.username);
    db.password = decodeURIComponent(u.password);
    if (u.pathname.length > 1) db.database = decodeURIComponent(u.pathname.slice(1));
    const sslParam = u.searchParams.get('ssl') ?? u.searchParams.get('ssl-mode') ?? u.searchParams.get('sslmode');
    db.ssl = yes(sslParam ?? undefined) || /^(required|verify_ca|verify_identity)$/i.test(sslParam ?? '');
  }
  const host = first(env, ['DB_HOST', 'MYSQL_HOST', 'MYSQLHOST']);
  const port = first(env, ['DB_PORT', 'MYSQL_PORT', 'MYSQLPORT']);
  const user = first(env, ['DB_USER', 'DB_USERNAME', 'MYSQL_USER', 'MYSQLUSER']);
  const password = first(env, ['DB_PASSWORD', 'MYSQL_PASSWORD', 'MYSQLPASSWORD']);
  const database = first(env, ['DB_NAME', 'DB_DATABASE', 'MYSQL_DATABASE', 'MYSQLDATABASE']);
  if (host) db.host = host.trim();
  if (port) {
    const n = Number(port);
    if (!Number.isInteger(n) || n <= 0) throw new Error(`The database port must be a number, got "${port}".`);
    db.port = n;
  }
  if (user) db.user = user.trim();
  if (password !== undefined) db.password = password;
  if (database) db.database = database.trim();
  if (env.DB_SSL !== undefined) db.ssl = yes(env.DB_SSL);
  return db;
}

function int(env: NodeJS.ProcessEnv, name: string, fallback: number): number {
  const raw = str(env, name);
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) throw new Error(`${name} must be a whole number, got "${raw}".`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const production = str(env, 'NODE_ENV') === 'production';
  const rawStore = str(env, 'BLOG_STORE') || 'mysql';
  if (rawStore !== 'mysql' && rawStore !== 'memory') throw new Error(`BLOG_STORE must be "mysql" or "memory", got "${rawStore}".`);
  const store: BlogStore = rawStore;
  if (production && store === 'memory') throw new Error('BLOG_STORE=memory is for development only. Use mysql in production.');

  let secret = str(env, 'JWT_SECRET');
  if (!secret) {
    if (production) throw new Error('JWT_SECRET must be set in production.');
    // A random per-process secret: tokens cannot be forged, studio sign-ins reset on restart.
    secret = randomBytes(48).toString('hex');
  } else if (production && secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }

  return {
    port: int(env, 'PORT', 4000),
    production,
    trustProxy: int(env, 'TRUST_PROXY', 0),
    store,
    db: dbSettings(env),
    autoMigrate: env.DB_AUTO_MIGRATE === undefined || yes(env.DB_AUTO_MIGRATE),
    studioAdmins: studioAccounts(env),
    jwt: { secret, expiresIn: str(env, 'JWT_EXPIRES_IN', '7d') },
    uploads: {
      dir: path.resolve(str(env, 'UPLOAD_DIR', 'uploads/blogs')),
      baseUrl: str(env, 'UPLOAD_BASE_URL', '/uploads/blogs').replace(/\/+$/, ''),
      maxBytes: int(env, 'UPLOAD_MAX_MB', 15) * 1024 * 1024,
    },
    storage: {
      endpoint: str(env, 'STORAGE_ENDPOINT'),
      region: str(env, 'STORAGE_REGION', 'auto'),
      bucket: str(env, 'STORAGE_BUCKET'),
      accessKeyId: str(env, 'STORAGE_ACCESS_KEY_ID'),
      secretAccessKey: str(env, 'STORAGE_SECRET_ACCESS_KEY'),
      publicUrl: str(env, 'STORAGE_PUBLIC_URL').replace(/\/+$/, ''),
    },
    siteDir: str(env, 'SITE_DIR'),
    devAdmin: { username: str(env, 'STUDIO_DEV_USERNAME'), password: env.STUDIO_DEV_PASSWORD ?? '' },
  };
}

export const isDatabaseConfigured = (c: Config): boolean => Boolean(c.db.host && c.db.user);
