/** Single-app mode (GoDaddy): the API also serves the built site, with nginx's routing rules. */
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.ts';
import { memoryRepositories } from './blogs/repository.ts';
import { loadConfig } from './config.ts';
import { readSecurityHeaders } from './site.ts';
import { createImageStore } from './uploads/storage.ts';

const CSP = "default-src 'self'; connect-src 'self'";
let dir: string;
let server: Server;
let base: string;

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'ascenexa-site-'));
  const files: Record<string, string> = {
    'index.html': 'home',
    'solutions.html': 'solutions',
    '404.html': 'not found',
    'blogs.html': 'blog list',
    'blog-article.html': 'article shell',
    'blogs/login.html': 'studio',
    'static/app-123.js': 'js',
    'static/large-123.js': 'x'.repeat(5000),
    'assets/og-image.png': 'png',
    'site.webmanifest': '{}',
    robots: 'x',
    _headers: `# comment\n/*\n  Content-Security-Policy: ${CSP}\n  X-Frame-Options: DENY\n\n/static/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
  };
  for (const [name, body] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(dir, name)), { recursive: true });
    await writeFile(path.join(dir, name), body);
  }
  const config = loadConfig({ BLOG_STORE: 'memory', UPLOAD_DIR: path.join(dir, 'uploads') });
  server = createApp({ config, images: createImageStore(config), siteDir: dir, ...memoryRepositories() }).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  server.close();
  await rm(dir, { recursive: true, force: true });
});

const get = (p: string) => fetch(base + p, { redirect: 'manual' });

describe('site serving', () => {
  it('compresses text files, not images', async () => {
    expect((await get('/static/large-123.js')).headers.get('content-encoding')).toMatch(/^(br|gzip)$/);
    expect((await get('/assets/og-image.png')).headers.get('content-encoding')).toBeNull();
  });

  it('reads the security headers from the build’s _headers file', () => {
    expect(readSecurityHeaders(dir)).toEqual({ 'Content-Security-Policy': CSP, 'X-Frame-Options': 'DENY' });
  });

  it.each([
    ['/', 'home'],
    ['/solutions', 'solutions'],
    ['/blogs', 'blog list'],
    ['/blogs/login', 'studio'],
    ['/blogs/any-article', 'article shell'],
  ])('serves %s as a page with the site’s security headers', async (p, body) => {
    const res = await get(p);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(body);
    expect(res.headers.get('content-security-policy')).toBe(CSP);
    expect(res.headers.get('cache-control')).toBe('no-cache');
  });

  it.each([
    ['/solutions.html', '/solutions'],
    ['/index.html', '/'],
    ['/solutions/', '/solutions'],
    ['/studio', '/blogs/login'],
    ['/contact.html?topic=x', '/contact?topic=x'],
  ])('redirects %s to %s', async (from, to) => {
    const res = await get(from);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(to);
  });

  it('answers unknown pages with the 404 page and status 404', async () => {
    for (const p of ['/nope', '/blogs/a/b', '/static/missing.js', '/_headers', '/%E0%A4%A']) {
      const res = await get(p);
      expect(res.status, p).toBe(404);
      expect(await res.text()).toBe('not found');
    }
  });

  it('caches hashed files for a year and stable assets for a week', async () => {
    expect((await get('/static/app-123.js')).headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect((await get('/assets/og-image.png')).headers.get('cache-control')).toBe('public, max-age=604800');
    expect((await get('/site.webmanifest')).headers.get('content-type')).toContain('application/manifest+json');
  });

  it('keeps the API and its strict headers on /api', async () => {
    const res = await get('/api/blogs');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-security-policy')).toBe("default-src 'none'; frame-ancestors 'none'");
    expect((await get('/api/nope')).status).toBe(404);
    expect((await get('/healthz')).status).toBe(200);
  });
});
