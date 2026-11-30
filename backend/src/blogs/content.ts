/** Pure helpers for article content: slugs, parsing stored rows, validating input. No I/O. */
import { badRequest } from '../http/errors.ts';
import type { Blog, BlogRecord, BlogRow, DocNode } from './types.ts';

export const LIMITS = { title: 300, slug: 200, excerpt: 600, tag: 60, tags: 20, topic: 80, url: 2000, contentBytes: 2_000_000 } as const;

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug)
    .replace(/-+$/, '');
}

const iso = (v: Date | string | null | undefined): string => {
  if (!v) return '';
  if (v instanceof Date) return v.toISOString();
  // MySQL DATETIME strings come back as "YYYY-MM-DD HH:MM:SS" in UTC (the pool runs in UTC).
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(v) ? v.replace(' ', 'T') + 'Z' : v;
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A plain paragraph document, used when stored content is not TipTap JSON. */
export const textDoc = (text: string): DocNode => ({ type: 'doc', content: text ? [{ type: 'paragraph', content: [{ type: 'text', text }] }] : [] });

function parseContent(raw: unknown): DocNode {
  let value = raw;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return textDoc(value as string);
    }
  }
  return isObject(value) && typeof value.type === 'string' ? (value as unknown as DocNode) : textDoc('');
}

function parseTags(raw: unknown): string[] {
  let value = raw;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      value = [value];
    }
  }
  return Array.isArray(value) ? value.filter((t): t is string => typeof t === 'string' && t.trim() !== '' && t.toLowerCase() !== 'doc') : [];
}

/** A database row as the API returns it. */
export function toBlog(row: BlogRow): Blog {
  const content = parseContent(row.content);
  const topic = typeof content.topic === 'string' ? content.topic : '';
  const type = typeof content.blogType === 'string' && content.blogType.toLowerCase() !== 'doc' ? content.blogType : '';
  return {
    blog_id: Number(row.blog_id),
    author_id: row.author_id === null ? null : Number(row.author_id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt ?? '',
    content,
    cover_image_url: row.cover_image_url || null,
    tags: parseTags(row.tags),
    topic,
    type,
    author_name: row.author_name || 'AscenexaAI',
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    published_at: iso(row.published_at),
  };
}

// ---- Input validation -------------------------------------------------------

function text(body: Record<string, unknown>, key: string, max: number): string | undefined {
  const v = body[key];
  if (v === undefined) return undefined;
  if (v === null) return '';
  if (typeof v !== 'string') throw badRequest(`${key} must be text.`);
  const t = v.trim();
  if (t.length > max) throw badRequest(`${key} is too long (at most ${max} characters).`);
  return t;
}

/** Only site-relative paths and http(s) URLs: never javascript: or other schemes. */
export function safeImageUrl(v: string): string {
  if (!v) return '';
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)) return v;
  throw badRequest('Images must be uploaded files or http(s) addresses.');
}

const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

/** Walks the TipTap document and rejects unsafe links and images. Returns the node unchanged. */
function checkDoc(node: unknown, depth = 0): DocNode {
  if (depth > 40) throw badRequest('The article content is nested too deeply.');
  if (!isObject(node) || typeof node.type !== 'string') throw badRequest('The article content is not valid.');
  if (Array.isArray(node.marks)) {
    for (const m of node.marks as unknown[]) {
      if (isObject(m) && m.type === 'link') {
        const href = isObject(m.attrs) ? m.attrs.href : undefined;
        if (typeof href !== 'string' || !SAFE_HREF.test(href.trim())) throw badRequest('Links must start with http://, https:// or mailto:.');
      }
    }
  }
  if (node.type === 'image') {
    const src = isObject(node.attrs) ? node.attrs.src : undefined;
    if (typeof src !== 'string') throw badRequest('An image in the article has no address.');
    safeImageUrl(src.trim());
  }
  if (node.content !== undefined) {
    if (!Array.isArray(node.content)) throw badRequest('The article content is not valid.');
    for (const child of node.content) checkDoc(child, depth + 1);
  }
  return node as unknown as DocNode;
}

export interface BlogInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: DocNode;
  cover_image_url?: string;
  topic?: string;
  type?: string;
  tags?: string[];
}

/** Validates a create or update body. Fields that are absent stay undefined (left unchanged on update). */
export function parseBlogInput(body: unknown): BlogInput {
  if (!isObject(body)) throw badRequest('Send the article as JSON.');
  const out: BlogInput = {
    title: text(body, 'title', LIMITS.title),
    slug: text(body, 'slug', LIMITS.slug),
    excerpt: text(body, 'excerpt', LIMITS.excerpt),
    topic: text(body, 'topic', LIMITS.topic),
    type: text(body, 'type', LIMITS.topic),
  };
  const cover = text(body, 'cover_image_url', LIMITS.url * 1000);
  if (cover !== undefined) out.cover_image_url = safeImageUrl(cover);

  if (body.content !== undefined) {
    let content: unknown = body.content;
    if (typeof content === 'string') content = parseContent(content);
    if (JSON.stringify(content).length > LIMITS.contentBytes) throw badRequest('The article is too long.');
    out.content = checkDoc(content);
  }
  if (body.tags !== undefined) {
    const raw: unknown[] = Array.isArray(body.tags) ? body.tags : typeof body.tags === 'string' ? [body.tags] : [];
    const tags = raw
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim().slice(0, LIMITS.tag))
      .filter(Boolean);
    out.tags = [...new Set(tags)].slice(0, LIMITS.tags);
  }
  return out;
}

/** Builds the stored record from validated input, merged over the existing article on update. */
export function toRecord(input: BlogInput, slug: string, existing?: Blog): BlogRecord {
  const content: DocNode = { ...(input.content ?? existing?.content ?? textDoc('')) };
  const topic = input.topic ?? existing?.topic ?? '';
  const type = input.type ?? existing?.type ?? '';
  if (topic) content.topic = topic;
  else delete content.topic;
  if (type) content.blogType = type;
  else delete content.blogType;

  const tags = [...(input.tags ?? existing?.tags.filter((t) => t !== existing.topic && t !== existing.type) ?? [])];
  for (const t of [topic, type]) if (t && !tags.includes(t)) tags.push(t);

  const excerpt = input.excerpt ?? existing?.excerpt ?? '';
  return {
    title: input.title ?? existing?.title ?? '',
    slug,
    excerpt: excerpt || null,
    content: JSON.stringify(content),
    cover_image_url: (input.cover_image_url ?? existing?.cover_image_url ?? '') || null,
    tags: JSON.stringify(tags),
  };
}

/** Uploaded-image file names (under the uploads base URL) referenced by an article. */
export function uploadedImageNames(blog: Pick<Blog, 'cover_image_url' | 'content'>, baseUrl: string): string[] {
  const names = new Set<string>();
  const prefix = baseUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${prefix}/([A-Za-z0-9_.-]+\\.(?:png|jpe?g|webp|gif))`, 'gi');
  const haystack = `${blog.cover_image_url ?? ''} ${JSON.stringify(blog.content)}`;
  for (const m of haystack.matchAll(re)) if (m[1]) names.add(m[1]);
  return [...names];
}
