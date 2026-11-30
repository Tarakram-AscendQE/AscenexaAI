/**
 * Where article images are kept. With STORAGE_* set they go to S3-compatible object storage
 * (Cloudflare R2, AWS S3: only the settings differ); otherwise to UPLOAD_DIR on local disk, served
 * by this API at UPLOAD_BASE_URL. Local disk is fine for development but is lost with the container
 * unless UPLOAD_DIR is a mounted volume.
 */
import { createHash, createHmac } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Config, StorageConfig } from '../config.ts';

export interface ImageStore {
  /** Saves the image and returns the public URL to store with the article. */
  save(buffer: Buffer, filename: string, contentType: string): Promise<string>;
  /** Deletes a locally stored image. Returns false if it was not on local disk. */
  removeLocal(filename: string): Promise<boolean>;
  readonly kind: 'local' | 'object-storage';
}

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

export function createImageStore(cfg: Config): ImageStore {
  const remote = isObjectStorageConfigured(cfg.storage);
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
    async removeLocal(filename) {
      const safe = path.basename(filename);
      if (!safe || safe !== filename) return false;
      try {
        await unlink(path.join(cfg.uploads.dir, safe));
        return true;
      } catch {
        return false;
      }
    },
  };
}
