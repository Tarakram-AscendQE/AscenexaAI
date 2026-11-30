/**
 * /api/upload: article images, studio sign-in required.
 *   POST /api/upload          multipart form, field "image"
 *   POST /api/upload/base64   JSON { base64Data: "data:image/png;base64,...", filename? }
 * The file type is read from the file's own bytes, not from its name or the browser's claim, and
 * only PNG, JPEG, WebP and GIF are accepted. SVG is refused: it can carry script.
 */
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import type { Config } from '../config.ts';
import { requireAuth } from '../auth/auth.ts';
import { HttpError, badRequest } from '../http/errors.ts';
import type { ImageStore } from './storage.ts';

const TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
} as const;
type Ext = keyof typeof TYPES;

/** Recognises an image from its first bytes. */
export function sniffImage(b: Buffer): Ext | null {
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length >= 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (b.length >= 6 && /^GIF8[79]a$/.test(b.toString('ascii', 0, 6))) return 'gif';
  return null;
}

/** blog_<time>_<random>[_<original name>].<ext>: unique and URL-safe. */
export function imageFilename(ext: Ext, originalName = ''): string {
  const stem = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^\w-]/g, '')
    .slice(0, 60);
  return `blog_${Date.now()}_${randomBytes(4).toString('hex')}${stem ? `_${stem}` : ''}.${ext}`;
}

export function uploadRouter(cfg: Config, images: ImageStore): Router {
  const router = Router();
  const auth = requireAuth(cfg);
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: cfg.uploads.maxBytes, files: 1 } });

  async function store(buffer: Buffer, originalName?: string) {
    const ext = sniffImage(buffer);
    if (!ext) throw new HttpError(415, 'Only PNG, JPEG, WebP and GIF images can be uploaded.');
    const filename = imageFilename(ext, originalName);
    const url = await images.save(buffer, filename, TYPES[ext]);
    return { success: true, message: 'Image uploaded.', filename, url, size: buffer.length, mimetype: TYPES[ext] };
  }

  router.post('/', auth, upload.single('image'), async (req, res) => {
    if (!req.file) throw badRequest('Choose an image to upload.');
    res.json(await store(req.file.buffer, req.file.originalname));
  });

  router.post('/base64', auth, async (req, res) => {
    const body = (req.body ?? {}) as { base64Data?: unknown; filename?: unknown };
    if (typeof body.base64Data !== 'string' || !body.base64Data) throw badRequest('Send the image as base64Data.');
    const m = /^data:image\/[a-z0-9.+-]+;base64,(.+)$/i.exec(body.base64Data);
    const buffer = Buffer.from(m ? m[1]! : body.base64Data, 'base64');
    if (buffer.length > cfg.uploads.maxBytes) throw new HttpError(413, 'That image is too large.');
    res.json(await store(buffer, typeof body.filename === 'string' ? body.filename : undefined));
  });

  return router;
}
