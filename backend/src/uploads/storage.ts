/**
 * Where article images are kept, in order of preference:
 *   1. S3-compatible object storage (Cloudflare R2, AWS S3) when STORAGE_* is set;
 *   2. the MySQL database (table blog_images) when the blog uses MySQL: images then survive
 *      redeploys on hosts whose disk is rebuilt with every deployment, such as GoDaddy;
 *   3. UPLOAD_DIR on local disk otherwise (development with BLOG_STORE=memory).
 * Database and disk images are served by this API at UPLOAD_BASE_URL (see app.ts).
 */
import { createHash, createHmac } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import type { Config, StorageConfig } from '../config.ts';
import { HttpError } from '../http/errors.ts';

export interface StoredImage {
  data: Buffer;
  contentType: string;
}

export interface ImageStore {
  /** Saves the image and returns the public URL to store with the article. */
  save(buffer: Buffer, filename: string, contentType: string): Promise<string>;
  /** Reads an image kept in the database. Null when missing, and always for the other stores. */
  read(filename: string): Promise<StoredImage | null>;
  /** Deletes an image kept in the database or on local disk. Returns false if it was not there. */
  remove(filename: string): Promise<boolean>;
  readonly kind: 'database' | 'local' | 'object-storage';
}

/** Only the query method is used, so tests can stand in for the MySQL pool. */
export type ImageDb = Pick<Pool, 'execute'>;

/** Names this API generates (blog_<time>_<random>[_<name>].<ext>) and the previous site's: no paths. */
const isImageName = (name: string) => /^[\w-][\w.-]{0,254}$/.test(name);

export const isObjectStorageConfigured = (s: StorageConfig) => Boolean(s.endpoint && s.bucket && s.accessKeyId && s.secretAccessKey && s.publicUrl);

// ---- AWS Signature Version 4 (no SDK needed for a single PUT) ---------------

const sha256Hex = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
const hmac = (key: string | Buffer, data: string) => createHmac('sha256', key).update(data).digest();

export function sigV4Authorization(o: {
  method: string;
  canonicalUri: string;
  headers: Record<string, string>;
  payloadHash: string;
  region: string;
  service: string;
  accessKeyId: string;
  secretAccessKey: string;
  amzDate: string;
}): string {
  const names = Object.keys(o.headers).sort();
  const canonicalHeaders = names.map((n) => `${n}:${o.headers[n]!.trim()}\n`).join('');
  const signedHeaders = names.join(';');
  const canonicalRequest = [o.method, o.canonicalUri, '', canonicalHeaders, signedHeaders, o.payloadHash].join('\n');
  const day = o.amzDate.slice(0, 8);
  const scope = `${day}/${o.region}/${o.service}/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', o.amzDate, scope, sha256Hex(canonicalRequest)].join('\n');
  const key = hmac(hmac(hmac(hmac(`AWS4${o.secretAccessKey}`, day), o.region), o.service), 'aws4_request');
  const signature = createHmac('sha256', key).update(toSign).digest('hex');
  return `AWS4-HMAC-SHA256 Credential=${o.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
}

async function putObject(s: StorageConfig, key: string, body: Buffer, contentType: string): Promise<void> {
  // Path-style URL (https://<endpoint>/<bucket>/<key>) works for both R2 and S3.
  const url = new URL(`${s.endpoint.replace(/\/+$/, '')}/${s.bucket}/${key}`);
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const payloadHash = sha256Hex(body);
  const headers: Record<string, string> = {
    'cache-control': 'public, max-age=31536000, immutable',
    'content-type': contentType,
    host: url.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  const authorization = sigV4Authorization({
    method: 'PUT',
    canonicalUri: url.pathname,
    headers,
    payloadHash,
    region: s.region,
    service: 's3',
    accessKeyId: s.accessKeyId,
    secretAccessKey: s.secretAccessKey,
    amzDate,
  });
  const res = await fetch(url, { method: 'PUT', headers: { ...headers, authorization }, body: new Uint8Array(body), signal: AbortSignal.timeout(30_000) });
  if (!res.ok) {
    console.error(`[storage] Upload rejected (HTTP ${res.status}): ${(await res.text()).slice(0, 300)}`);
    throw new Error(`Image storage rejected the upload (HTTP ${res.status}).`);
  }
}

/** Images as rows of blog_images (db/schema.sql). */
export function databaseImageStore(db: ImageDb, baseUrl: string): ImageStore {
  return {
    kind: 'database',
    async save(buffer, filename, contentType) {
      try {
        await db.execute('INSERT INTO blog_images (filename, content_type, size, data) VALUES (?, ?, ?, ?)', [filename, contentType, buffer.length, buffer]);
      } catch (err) {
        // The database's max_allowed_packet is smaller than the image.
        if ((err as { code?: string }).code === 'ER_NET_PACKET_TOO_LARGE') throw new HttpError(413, 'That image is too large to store. Use a smaller image.');
        throw err;
      }
      return `${baseUrl}/${filename}`;
    },
    async read(filename) {
      if (!isImageName(filename)) return null;
      const [rows] = await db.execute<RowDataPacket[]>('SELECT content_type, data FROM blog_images WHERE filename = ? LIMIT 1', [filename]);
      const row = rows[0];
      return row ? { data: row.data as Buffer, contentType: row.content_type as string } : null;
    },
    async remove(filename) {
      if (!isImageName(filename)) return false;
      const [res] = await db.execute<ResultSetHeader>('DELETE FROM blog_images WHERE filename = ?', [filename]);
      return res.affectedRows > 0;
    },
  };
}

/** The image store for this configuration; `db` is the MySQL pool when the blog uses one. */
export function createImageStore(cfg: Config, db?: ImageDb | null): ImageStore {
  const remote = isObjectStorageConfigured(cfg.storage);
  if (!remote && db) return databaseImageStore(db, cfg.uploads.baseUrl);
  return {
    kind: remote ? 'object-storage' : 'local',
    async save(buffer, filename, contentType) {
      if (remote) {
        const key = `blogs/${filename}`;
        await putObject(cfg.storage, key, buffer, contentType);
        return `${cfg.storage.publicUrl}/${key}`;
      }
      await mkdir(cfg.uploads.dir, { recursive: true });
      await writeFile(path.join(cfg.uploads.dir, filename), buffer, { flag: 'wx' });
      return `${cfg.uploads.baseUrl}/${filename}`;
    },
    read: () => Promise.resolve(null),
    async remove(filename) {
      if (remote || !isImageName(filename)) return false;
      try {
        await unlink(path.join(cfg.uploads.dir, filename));
        return true;
      } catch {
        return false;
      }
    },
  };
}
