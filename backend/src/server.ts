/**
 * Starts the server.
 *
 * - Behind nginx (Docker) or Vite's dev proxy it is the API: /api/ and /uploads/ are forwarded here.
 * - On a single Node.js app host (`npm run build`, then `npm start`) it serves the built website
 *   from frontend/dist as well, so the site and the API share one origin. SITE_DIR overrides where.
 *
 * With MySQL configured it creates any missing tables and the studio accounts set in the
 * environment (STUDIO_ADMIN_USERNAME / _PASSWORD, STUDIO_ADMIN_2_USERNAME / _PASSWORD, …), in the
 * background, retrying until the database answers. The site is served meanwhile.
 */
import './load-env.ts';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import type { Pool } from 'mysql2/promise';
import { createApp } from './app.ts';
import { loadConfig, type Config } from './config.ts';
import { memoryRepositories, mysqlBlogRepository, mysqlUserRepository } from './blogs/repository.ts';
import { applySchema, ensureStudioAdmin } from './db/migrate.ts';
import { createPool } from './db/pool.ts';
import { createImageStore } from './uploads/storage.ts';

const config = loadConfig();
let deps;

/** Creates missing tables and the studio accounts; retries while the database is unreachable. */
async function prepareDatabase(pool: Pool, cfg: Config, attempt = 1): Promise<void> {
  try {
    if (cfg.autoMigrate) console.log(`[db] Tables checked (${await applySchema(pool)} statements, existing data untouched).`);
    for (const { username, password } of cfg.studioAdmins) {
      if (password.length >= 12) {
        await ensureStudioAdmin(pool, username, password);
        console.log(`[db] Studio account "${username}" is ready.`);
      } else {
        console.error(`[db] The password for studio account "${username}" must be at least 12 characters. That account was not created or changed.`);
      }
    }
  } catch (err) {
    const wait = Math.min(60, 5 * attempt);
    console.error(`[db] Database not ready (${err instanceof Error ? err.message : String(err)}). Retrying in ${wait}s.`);
    setTimeout(() => void prepareDatabase(pool, cfg, attempt + 1), wait * 1000).unref();
  }
}

if (config.store === 'memory') {
  const repos = memoryRepositories();
  const { username, password } = config.devAdmin;
  if (username && password) await repos.users.upsert(username.toLowerCase(), await bcrypt.hash(password, 10));
  console.warn('[api] BLOG_STORE=memory: articles are kept in memory and lost on restart. Development only.');
  if (!username || !password) console.warn('[api] Set STUDIO_DEV_USERNAME and STUDIO_DEV_PASSWORD to sign in to the studio.');
  deps = { config, images: createImageStore(config), ...repos };
} else {
  const pool = createPool(config);
  // With MySQL, uploaded images are rows in the database too (unless object storage is set up).
  const images = createImageStore(config, pool);
  if (pool) void prepareDatabase(pool, config);
  else console.warn('[api] No database configured (DATABASE_URL, or DB_HOST and DB_USER). Blog routes answer 503 until it is.');
  deps = { config, images, blogs: pool ? mysqlBlogRepository(pool) : null, users: pool ? mysqlUserRepository(pool) : null };
}

// The built website: SITE_DIR, or frontend/dist next to this backend when it has been built.
const builtSite = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
const siteDir = config.siteDir ? path.resolve(config.siteDir) : existsSync(path.join(builtSite, 'index.html')) ? builtSite : null;

const server = createApp({ ...deps, siteDir }).listen(config.port, () => {
  console.log(`[api] Listening on port ${config.port} (store: ${config.store}, images: ${deps.images.kind}${siteDir ? `, site: ${siteDir}` : ''}).`);
});

const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
