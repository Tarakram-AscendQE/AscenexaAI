/**
 * Starts the API. Run behind the frontend's nginx (Docker) or Vite's dev proxy, which forward
 * /api/ and /uploads/ here, so the site and the API share one origin.
 */
import bcrypt from 'bcryptjs';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { memoryRepositories, mysqlBlogRepository, mysqlUserRepository } from './blogs/repository.ts';
import { createPool } from './db/pool.ts';
import { createImageStore } from './uploads/storage.ts';

const config = loadConfig();
const images = createImageStore(config);
let deps;

if (config.store === 'memory') {
  const repos = memoryRepositories();
  const { username, password } = config.devAdmin;
  if (username && password) await repos.users.upsert(username.toLowerCase(), await bcrypt.hash(password, 10));
  console.warn('[api] BLOG_STORE=memory: articles are kept in memory and lost on restart. Development only.');
  if (!username || !password) console.warn('[api] Set STUDIO_DEV_USERNAME and STUDIO_DEV_PASSWORD to sign in to the studio.');
  deps = { config, images, ...repos };
} else {
  const pool = createPool(config);
  if (!pool) console.warn('[api] No database configured (DB_HOST, DB_USER). Blog routes answer 503 until it is.');
  deps = { config, images, blogs: pool ? mysqlBlogRepository(pool) : null, users: pool ? mysqlUserRepository(pool) : null };
}

const server = createApp(deps).listen(config.port, () => {
  console.log(`[api] Listening on port ${config.port} (store: ${config.store}, images: ${images.kind}).`);
});

const stop = () => server.close(() => process.exit(0));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
