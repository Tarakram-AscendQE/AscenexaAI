/** Images kept in MySQL (blog_images), over HTTP, with a stand-in for the database. */
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.ts';
import { memoryRepositories } from '../blogs/repository.ts';
import { loadConfig } from '../config.ts';
import { createImageStore, type ImageDb } from './storage.ts';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYPj/HwADAgH/eL9GtQAAAABJRU5ErkJggg==', 'base64');

/** The three statements the store runs, against a Map instead of the blog_images table. */
function fakeDb(rows: Map<string, { content_type: string; data: Buffer }>, opts: { packetLimit?: number } = {}): ImageDb {
  const run = (sql: string, params: unknown[]) => {
    if (sql.startsWith('INSERT INTO blog_images')) {
      const [filename, contentType, , data] = params as [string, string, number, Buffer];
      if (opts.packetLimit && data.length > opts.packetLimit) throw Object.assign(new Error('packet too large'), { code: 'ER_NET_PACKET_TOO_LARGE' });
      rows.set(filename, { content_type: contentType, data });
      return [{ affectedRows: 1 }, []];
    }
    if (sql.startsWith('SELECT content_type, data FROM blog_images')) {
      const row = rows.get(params[0] as string);
      return [row ? [row] : [], []];
    }
    if (sql.startsWith('DELETE FROM blog_images')) return [{ affectedRows: rows.delete(params[0] as string) ? 1 : 0 }, []];
    throw new Error(`Unexpected SQL: ${sql}`);
  };
  return { execute: (sql: string, params: unknown[]) => Promise.resolve().then(() => run(sql, params)) } as unknown as ImageDb;
}

const rows = new Map<string, { content_type: string; data: Buffer }>();
let server: Server;
let base: string;
let uploadDir: string;
let token: string;

async function upload(file: Buffer, name = 'cover.png') {
  const form = new FormData();
  form.append('image', new Blob([file], { type: 'image/png' }), name);
  const res = await fetch(`${base}/api/upload`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form });
  return { status: res.status, json: (await res.json()) as Record<string, any> };
}

beforeAll(async () => {
  uploadDir = await mkdtemp(path.join(tmpdir(), 'ascenexa-db-images-'));
  const config = loadConfig({ BLOG_STORE: 'memory', UPLOAD_DIR: uploadDir, JWT_SECRET: 'test-secret-test-secret-test-secret' });
  const repos = memoryRepositories();
  await repos.users.upsert('editor@example.com', await bcrypt.hash('correct horse battery', 4));
  const images = createImageStore(config, fakeDb(rows));
  expect(images.kind).toBe('database');
  server = createApp({ config, images, ...repos }).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'editor@example.com', password: 'correct horse battery' }),
  });
  token = ((await login.json()) as { session: { token: string } }).session.token;
});

afterAll(async () => {
  server.close();
  await rm(uploadDir, { recursive: true, force: true });
});

describe('images stored in the database', () => {
  it('saves the upload as a row, not a file, and serves it back', async () => {
    const up = await upload(PNG);
    expect(up.status).toBe(200);
    expect(up.json.url).toMatch(/^\/uploads\/blogs\/blog_\d+_[0-9a-f]{8}_cover\.png$/);
    const name = (up.json.url as string).split('/').pop()!;
    expect(rows.get(name)).toEqual({ content_type: 'image/png', data: PNG });

    const img = await fetch(base + (up.json.url as string));
    expect(img.status).toBe(200);
    expect(img.headers.get('content-type')).toBe('image/png');
    expect(img.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(img.headers.get('x-content-type-options')).toBe('nosniff');
    expect(Buffer.from(await img.arrayBuffer())).toEqual(PNG);

    const head = await fetch(base + (up.json.url as string), { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(head.headers.get('content-length')).toBe(String(PNG.length));
  });

  it('answers 404 for missing images and refuses names that are not plain file names', async () => {
    expect((await fetch(`${base}/uploads/blogs/blog_1_deadbeef.png`)).status).toBe(404);
    // Not looked up in the database; the disk fallback refuses them (403/404) without reading anything.
    for (const name of ['..%2Fsecret.png', '.hidden.png']) expect([403, 404]).toContain((await fetch(`${base}/uploads/blogs/${name}`)).status);
  });

  it('still serves images saved on disk before they moved to the database', async () => {
    await writeFile(path.join(uploadDir, 'blog_1_cafebabe_old.png'), PNG);
    const img = await fetch(`${base}/uploads/blogs/blog_1_cafebabe_old.png`);
    expect(img.status).toBe(200);
    expect(Buffer.from(await img.arrayBuffer())).toEqual(PNG);
  });

  it('deletes the rows of an article’s images with the article', async () => {
    const cover = (await upload(PNG, 'a.png')).json.url as string;
    const inline = (await upload(PNG, 'b.png')).json.url as string;
    const create = await fetch(`${base}/api/blogs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'With pictures',
        topic: 'Test',
        cover_image_url: cover,
        content: {
          type: 'doc',
          content: [
            { type: 'paragraph', content: [{ type: 'text', text: 'Hi' }] },
            { type: 'image', attrs: { src: inline } },
          ],
        },
      }),
    });
    const id = ((await create.json()) as { data: { blog_id: number } }).data.blog_id;
    const before = rows.size;
    const del = await fetch(`${base}/api/blogs/${id}`, { method: 'DELETE', headers: { authorization: `Bearer ${token}` } });
    expect(await del.json()).toMatchObject({ success: true, deleted_images_count: 2 });
    expect(rows.size).toBe(before - 2);
    expect((await fetch(base + cover)).status).toBe(404);
  });
});

it('reports an image larger than the database accepts as 413', async () => {
  const config = loadConfig({ BLOG_STORE: 'memory', JWT_SECRET: 'test-secret-test-secret-test-secret' });
  const store = createImageStore(config, fakeDb(new Map(), { packetLimit: 10 }));
  await expect(store.save(PNG, 'blog_1_aaaaaaaa.png', 'image/png')).rejects.toMatchObject({ status: 413 });
});

it('prefers object storage, and uses the disk when there is no database', () => {
  const disk = loadConfig({ BLOG_STORE: 'memory' });
  expect(createImageStore(disk).kind).toBe('local');
  expect(createImageStore(disk, null).kind).toBe('local');
  const remote = loadConfig({
    BLOG_STORE: 'memory',
    STORAGE_ENDPOINT: 'https://r2.example.com',
    STORAGE_BUCKET: 'b',
    STORAGE_ACCESS_KEY_ID: 'k',
    STORAGE_SECRET_ACCESS_KEY: 's',
    STORAGE_PUBLIC_URL: 'https://img.example.com',
  });
  expect(createImageStore(remote, fakeDb(new Map())).kind).toBe('object-storage');
});
