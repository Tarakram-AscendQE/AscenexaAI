/** The API end to end over HTTP, against the in-memory store and a temporary upload folder. */
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.ts';
import { memoryRepositories } from './blogs/repository.ts';
import { loadConfig } from './config.ts';
import { createImageStore } from './uploads/storage.ts';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPj/HwADAgH/eL9GtQAAAABJRU5ErkJggg==', 'base64');

let server: Server;
let base: string;
let uploadDir: string;
let token: string;

async function call(method: string, url: string, body?: unknown, auth = true) {
  const headers: Record<string, string> = {};
  if (auth && token) headers.authorization = `Bearer ${token}`;
  let payload: FormData | string | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(base + url, { method, headers, body: payload });
  const type = res.headers.get('content-type') ?? '';
  return { status: res.status, headers: res.headers, json: type.includes('json') ? ((await res.json()) as Record<string, any>) : null };
}

beforeAll(async () => {
  uploadDir = await mkdtemp(path.join(tmpdir(), 'ascenexa-uploads-'));
  const config = loadConfig({ BLOG_STORE: 'memory', UPLOAD_DIR: uploadDir, JWT_SECRET: 'test-secret-test-secret-test-secret' });
  const repos = memoryRepositories();
  await repos.users.upsert('editor@example.com', await bcrypt.hash('correct horse battery', 4));
  server = createApp({ config, images: createImageStore(config), ...repos }).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  server.close();
  await rm(uploadDir, { recursive: true, force: true });
});

describe('studio sign-in', () => {
  it('refuses a wrong password, accepts the right one (username is not case-sensitive)', async () => {
    expect((await call('POST', '/api/auth/login', { username: 'editor@example.com', password: 'nope' }, false)).status).toBe(401);
    expect((await call('POST', '/api/auth/login', { username: 'nobody', password: 'nope' }, false)).status).toBe(401);
    const ok = await call('POST', '/api/auth/login', { username: ' Editor@Example.com ', password: 'correct horse battery' }, false);
    expect(ok.status).toBe(200);
    expect(ok.json?.session).toMatchObject({ username: 'editor@example.com', displayName: 'Editor', role: 'admin' });
    token = ok.json?.session.token as string;
    expect((await call('GET', '/api/auth/me')).json?.data.username).toBe('editor@example.com');
  });

  it('protects every write endpoint', async () => {
    for (const [m, u] of [
      ['POST', '/api/blogs'],
      ['PUT', '/api/blogs/1'],
      ['DELETE', '/api/blogs/1'],
      ['POST', '/api/upload'],
      ['POST', '/api/upload/base64'],
    ] as const) {
      expect((await call(m, u, {}, false)).status).toBe(401);
    }
    const forged = await fetch(base + '/api/auth/me', { headers: { authorization: 'Bearer abc.def.ghi' } });
    expect(forged.status).toBe(401);
  });
});

describe('articles', () => {
  let id = 0;
  let slug = '';

  it('creates an article with a unique slug, topic and type', async () => {
    const res = await call('POST', '/api/blogs', {
      title: 'Shipping AI-DLC',
      excerpt: 'Short summary',
      topic: 'AI-DLC',
      type: 'Field note',
      content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }] },
    });
    expect(res.status).toBe(201);
    expect(res.json?.data).toMatchObject({
      title: 'Shipping AI-DLC',
      slug: 'shipping-ai-dlc',
      topic: 'AI-DLC',
      type: 'Field note',
      author_name: 'editor@example.com',
    });
    id = res.json?.data.blog_id as number;
    slug = res.json?.data.slug as string;
    const again = await call('POST', '/api/blogs', { title: 'Shipping AI-DLC' });
    expect(again.json?.data.slug).toMatch(/^shipping-ai-dlc-[a-z0-9]{4}$/);
    expect((await call('POST', '/api/blogs', { title: '  ' })).status).toBe(400);
  });

  it('lists newest first, searches and filters by topic', async () => {
    const all = await call('GET', '/api/blogs', undefined, false);
    expect(all.json?.total).toBe(2);
    expect(all.json?.data[1].blog_id).toBe(id);
    expect((await call('GET', '/api/blogs?search=summary', undefined, false)).json?.total).toBe(1);
    expect((await call('GET', '/api/blogs?topic=ai-dlc', undefined, false)).json?.total).toBe(1);
  });

  it('reads one article by slug or id', async () => {
    expect((await call('GET', `/api/blogs/${slug}`, undefined, false)).json?.data.blog_id).toBe(id);
    expect((await call('GET', `/api/blogs/${id}`, undefined, false)).json?.data.slug).toBe(slug);
    expect((await call('GET', '/api/blogs/missing', undefined, false)).status).toBe(404);
  });

  it('updates only the fields sent', async () => {
    const res = await call('PUT', `/api/blogs/${id}`, { title: 'Shipping AI-DLC, revised' });
    expect(res.json?.data).toMatchObject({ title: 'Shipping AI-DLC, revised', slug, excerpt: 'Short summary', topic: 'AI-DLC' });
    expect((await call('PUT', '/api/blogs/999', { title: 'x' })).status).toBe(404);
    expect((await call('PUT', '/api/blogs/abc', { title: 'x' })).status).toBe(400);
  });

  it('rejects unsafe content', async () => {
    const bad = { type: 'doc', content: [{ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }] };
    expect((await call('PUT', `/api/blogs/${id}`, { content: bad })).status).toBe(400);
  });

  it('uploads an image, serves it, and deletes it with the article', async () => {
    const form = new FormData();
    form.append('image', new Blob([PNG], { type: 'image/png' }), 'cover photo.png');
    const up = await call('POST', '/api/upload', form);
    expect(up.status).toBe(200);
    expect(up.json?.url).toMatch(/^\/uploads\/blogs\/blog_\d+_[0-9a-f]{8}_coverphoto\.png$/);
    const img = await fetch(base + (up.json?.url as string));
    expect(img.status).toBe(200);
    expect(img.headers.get('content-type')).toBe('image/png');

    await call('PUT', `/api/blogs/${id}`, { cover_image_url: up.json?.url });
    const del = await call('DELETE', `/api/blogs/${id}`);
    expect(del.json).toMatchObject({ success: true, deleted_id: id, deleted_images_count: 1 });
    expect(await readdir(uploadDir)).toEqual([]);
    expect((await call('GET', `/api/blogs/${id}`, undefined, false)).status).toBe(404);
  });

  it('refuses files that are not images, whatever their name says', async () => {
    const form = new FormData();
    form.append('image', new Blob(['<svg onload="alert(1)"/>'], { type: 'image/png' }), 'x.png');
    expect((await call('POST', '/api/upload', form)).status).toBe(415);
    const b64 = await call('POST', '/api/upload/base64', { base64Data: `data:image/png;base64,${PNG.toString('base64')}` });
    expect(b64.json?.url).toMatch(/\.png$/);
  });
});

it('answers unknown API paths and bad JSON with JSON errors, and sets no-sniff headers', async () => {
  const res = await call('GET', '/api/nope', undefined, false);
  expect(res.status).toBe(404);
  expect(res.json).toEqual({ success: false, message: 'Not found.' });
  expect(res.headers.get('x-content-type-options')).toBe('nosniff');
  const bad = await fetch(base + '/api/blogs', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: '{',
  });
  expect(bad.status).toBe(400);
});

it('answers 503 on blog routes when no database is configured', async () => {
  const config = loadConfig({});
  const s = createApp({ config, blogs: null, users: null, images: createImageStore(config) }).listen(0);
  const url = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  expect((await fetch(url + '/api/blogs')).status).toBe(503);
  expect(
    (await fetch(url + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"username":"a","password":"b"}' })).status,
  ).toBe(503);
  s.close();
});

describe('configuration', () => {
  it('refuses unsafe production settings', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' })).toThrow(/32/);
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(40), BLOG_STORE: 'memory' })).toThrow(/development only/);
  });
});
