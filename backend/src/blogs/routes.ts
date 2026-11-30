/**
 * /api/blogs: anyone can read; creating, editing and deleting need a studio sign-in.
 *   GET    /api/blogs?search=&topic=&type=   newest first
 *   GET    /api/blogs/:idOrSlug
 *   POST   /api/blogs                        create
 *   PUT    /api/blogs/:id                    update (fields left out stay as they are)
 *   DELETE /api/blogs/:id                    delete, and remove its uploaded images from local disk
 */
import { Router, type Request } from 'express';
import type { Config } from '../config.ts';
import { requireAuth } from '../auth/auth.ts';
import { badRequest, notFound, unavailable } from '../http/errors.ts';
import type { ImageStore } from '../uploads/storage.ts';
import { LIMITS, parseBlogInput, slugify, toRecord, uploadedImageNames } from './content.ts';
import type { BlogRepository } from './repository.ts';

const query = (req: Request, key: string): string | undefined => {
  const v = req.query[key];
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : undefined;
};

function blogId(raw: string | undefined): number {
  const id = Number(raw);
  if (!raw || !/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) throw badRequest('A valid article id is required.');
  return id;
}

export function blogRouter(cfg: Config, blogs: BlogRepository | null, images: ImageStore): Router {
  const router = Router();
  const auth = requireAuth(cfg);
  const repo = (): BlogRepository => {
    if (!blogs) throw unavailable();
    return blogs;
  };

  /** A free slug: the base, or the base with a short suffix. */
  async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
    const root = base || `article-${Date.now().toString(36)}`;
    if (!(await repo().slugExists(root, excludeId))) return root;
    for (let i = 0; i < 8; i++) {
      const candidate = `${root.slice(0, LIMITS.slug - 6)}-${Math.random().toString(36).slice(2, 6)}`;
      if (!(await repo().slugExists(candidate, excludeId))) return candidate;
    }
    return `${root.slice(0, LIMITS.slug - 14)}-${Date.now().toString(36)}`;
  }

  router.get('/', async (req, res) => {
    const data = await repo().list({ search: query(req, 'search'), topic: query(req, 'topic'), type: query(req, 'type') });
    res.json({ success: true, data, total: data.length });
  });

  router.get('/:idOrSlug', async (req, res) => {
    const key = req.params.idOrSlug;
    const blog = /^\d+$/.test(key) ? await repo().findById(Number(key)) : await repo().findBySlug(key);
    if (!blog) throw notFound('That article was not found.');
    res.json({ success: true, data: blog });
  });

  router.post('/', auth, async (req, res) => {
    const input = parseBlogInput(req.body);
    if (!input.title) throw badRequest('Give the article a title.');
    const slug = await uniqueSlug(slugify(input.slug || input.title));
    const blog = await repo().create(toRecord(input, slug), res.locals.user!.id);
    res.status(201).json({ success: true, message: 'Article published.', data: blog });
  });

  router.put('/:id', auth, async (req, res) => {
    const id = blogId(String(req.params.id));
    const existing = await repo().findById(id);
    if (!existing) throw notFound('That article was not found.');
    const input = parseBlogInput(req.body);
    if (input.title === '') throw badRequest('Give the article a title.');
    const wanted = input.slug ? slugify(input.slug) : '';
    const slug = wanted && wanted !== existing.slug ? await uniqueSlug(wanted, id) : existing.slug;
    const blog = await repo().update(id, toRecord(input, slug, existing));
    if (!blog) throw notFound('That article was not found.');
    res.json({ success: true, message: 'Article updated.', data: blog });
  });

  router.delete('/:id', auth, async (req, res) => {
    const id = blogId(String(req.params.id));
    const existing = await repo().findById(id);
    if (!existing || !(await repo().remove(id))) throw notFound('That article was not found.');
    let deletedImages = 0;
    for (const name of uploadedImageNames(existing, cfg.uploads.baseUrl)) if (await images.removeLocal(name)) deletedImages++;
    res.json({ success: true, message: `“${existing.title}” was deleted.`, deleted_id: id, deleted_images_count: deletedImages });
  });

  return router;
}
