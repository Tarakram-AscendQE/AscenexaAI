/**
 * Client for the blog API. Same origin: production nginx and the Vite dev server forward /api/ to
 * the backend, so the Content-Security-Policy only needs connect-src 'self'.
 */
import { clearSession, readSession } from './session';
import type { Blog, BlogInput, StudioSession } from './types';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const OFFLINE = 'Could not reach the blog service. Check your connection and try again.';

interface Envelope {
  success?: boolean;
  message?: string;
  data?: unknown;
  session?: unknown;
  url?: unknown;
}

async function request(method: string, path: string, body?: unknown, auth = false): Promise<Envelope> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (auth) {
    const token = readSession()?.token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch('/api' + path, { method, headers, body: payload, credentials: 'same-origin' });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
  let json: Envelope = {};
  try {
    json = (await res.json()) as Envelope;
  } catch {
    // Not JSON: the API is not running behind this address (static hosting, or a proxy error page).
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new ApiError(res.status || 502, OFFLINE);
  }
  if (!res.ok || json.success === false) {
    // An expired or invalid sign-in: forget it so the studio asks again.
    if (res.status === 401 && auth) clearSession();
    throw new ApiError(res.status, json.message ?? (res.status === 404 ? 'Not found.' : OFFLINE));
  }
  return json;
}

const isBlog = (v: unknown): v is Blog =>
  typeof v === 'object' && v !== null && typeof (v as Blog).blog_id === 'number' && typeof (v as Blog).title === 'string';

export const blogApi = {
  async list(filters: { search?: string; topic?: string } = {}): Promise<Blog[]> {
    const q = new URLSearchParams();
    if (filters.search) q.set('search', filters.search);
    if (filters.topic) q.set('topic', filters.topic);
    const { data } = await request('GET', `/blogs${q.size ? `?${q.toString()}` : ''}`);
    return Array.isArray(data) ? data.filter(isBlog) : [];
  },

  /** By slug or numeric id. Null when there is no such article. */
  async get(idOrSlug: string): Promise<Blog | null> {
    try {
      const { data } = await request('GET', `/blogs/${encodeURIComponent(idOrSlug)}`);
      return isBlog(data) ? data : null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  },

  async create(input: BlogInput): Promise<Blog> {
    const { data } = await request('POST', '/blogs', input, true);
    if (!isBlog(data)) throw new ApiError(500, OFFLINE);
    return data;
  },

  async update(id: number, input: Partial<BlogInput>): Promise<Blog> {
    const { data } = await request('PUT', `/blogs/${id}`, input, true);
    if (!isBlog(data)) throw new ApiError(500, OFFLINE);
    return data;
  },

  async remove(id: number): Promise<void> {
    await request('DELETE', `/blogs/${id}`, undefined, true);
  },

  /** Uploads an image and returns its public URL. */
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append('image', file);
    const { url } = await request('POST', '/upload', form, true);
    if (typeof url !== 'string') throw new ApiError(500, 'The image was not saved.');
    return url;
  },
};

export const authApi = {
  async login(username: string, password: string): Promise<StudioSession> {
    const { session } = await request('POST', '/auth/login', { username: username.trim(), password });
    const s = session as Partial<StudioSession> | undefined;
    if (!s || typeof s.token !== 'string' || typeof s.id !== 'number' || typeof s.username !== 'string') throw new ApiError(500, OFFLINE);
    return { id: s.id, username: s.username, displayName: s.displayName ?? s.username, token: s.token };
  },
};
