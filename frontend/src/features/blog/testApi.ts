/** A fake blog API for unit tests: answers fetch('/api/...') from an in-memory list. */
import { vi } from 'vitest';
import type { Blog } from './types';

export function makeBlog(over: Partial<Blog> = {}): Blog {
  const id = over.blog_id ?? 1;
  return {
    blog_id: id,
    author_id: 1,
    title: `Article ${id}`,
    slug: `article-${id}`,
    excerpt: `Summary ${id}`,
    content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Body of article ${id}` }] }] },
    cover_image_url: null,
    tags: [],
    topic: 'AI-DLC',
    type: 'Field note',
    author_name: 'editor',
    created_at: '2026-11-0' + String((id % 9) + 1) + 'T10:00:00Z',
    updated_at: '2026-11-0' + String((id % 9) + 1) + 'T10:00:00Z',
    published_at: '2026-11-0' + String((id % 9) + 1) + 'T10:00:00Z',
    ...over,
  };
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export function fakeApi(initial: Blog[]) {
  const blogs = [...initial];
  const calls: { method: string; url: string; auth: string | null; body: unknown }[] = [];
  const fetchMock = vi.fn((input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = input instanceof Request ? input.url : input.toString();
    const method = init.method ?? 'GET';
    const headers = new Headers(init.headers);
    const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
    calls.push({ method, url, auth: headers.get('Authorization'), body });
    const path = url.replace(/\?.*$/, '');
    if (path === '/api/auth/login') {
      const b = body as { username: string; password: string };
      return Promise.resolve(
        b.password === 'right'
          ? json(200, { success: true, session: { id: 1, username: b.username, displayName: 'Editor', token: 'tok' } })
          : json(401, { success: false, message: 'That username and password do not match.' }),
      );
    }
    if (path === '/api/blogs' && method === 'GET') return Promise.resolve(json(200, { success: true, data: blogs }));
    const m = /^\/api\/blogs\/(.+)$/.exec(path);
    if (m && method === 'GET') {
      const b = blogs.find((x) => x.slug === decodeURIComponent(m[1]!) || String(x.blog_id) === m[1]);
      return Promise.resolve(b ? json(200, { success: true, data: b }) : json(404, { success: false, message: 'That article was not found.' }));
    }
    const authed = headers.get('Authorization') === 'Bearer tok';
    if (path === '/api/upload' && method === 'POST') {
      return Promise.resolve(
        authed ? json(200, { success: true, url: '/uploads/blogs/blog_1_x.png' }) : json(401, { success: false, message: 'Please sign in.' }),
      );
    }
    if (path === '/api/blogs' && method === 'POST') {
      const created = makeBlog({ ...(body as Partial<Blog>), blog_id: blogs.length + 100 });
      blogs.unshift(created);
      return Promise.resolve(json(201, { success: true, data: created }));
    }
    if (m && method === 'PUT') {
      const b = blogs.find((x) => String(x.blog_id) === m[1]);
      if (!b) return Promise.resolve(json(404, { success: false, message: 'That article was not found.' }));
      Object.assign(b, body);
      return Promise.resolve(json(200, { success: true, data: b }));
    }
    if (m && method === 'DELETE') {
      if (headers.get('Authorization') !== 'Bearer tok') return Promise.resolve(json(401, { success: false, message: 'Please sign in.' }));
      const i = blogs.findIndex((x) => String(x.blog_id) === m[1]);
      blogs.splice(i, 1);
      return Promise.resolve(json(200, { success: true }));
    }
    return Promise.resolve(json(404, { success: false, message: 'Not found.' }));
  });
  vi.stubGlobal('fetch', fetchMock);
  return { blogs, calls, fetchMock };
}
