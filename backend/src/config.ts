/**
 * Runtime configuration, read once from environment variables (see .env.example).
 * Nothing here connects to anything: the database pool is created in db/pool.ts, and only when
 * DB_HOST and DB_USER are set.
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
  db: { host: string; port: number; user: string; password: string; database: string };
  jwt: { secret: string; expiresIn: string };
  uploads: { dir: string; baseUrl: string; maxBytes: number };
  storage: StorageConfig;
  /** Studio account created at start-up in memory mode (development only). */
  devAdmin: { username: string; password: string };
}

const str = (env: NodeJS.ProcessEnv, name: string, fallback = ''): string => env[name]?.trim() ?? fallback;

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
    db: {
      host: str(env, 'DB_HOST'),
      port: int(env, 'DB_PORT', 3306),
      user: str(env, 'DB_USER'),
      password: env.DB_PASSWORD ?? '',
      database: str(env, 'DB_NAME', 'ascenexaai_blogs'),
    },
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
    devAdmin: { username: str(env, 'STUDIO_DEV_USERNAME'), password: env.STUDIO_DEV_PASSWORD ?? '' },
  };
}

export const isDatabaseConfigured = (c: Config): boolean => Boolean(c.db.host && c.db.user);
