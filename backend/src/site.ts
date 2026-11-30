/**
 * Serves the pre-rendered website (frontend/dist) from this API, for hosts that run a single Node
 * app, such as GoDaddy's cPanel "Setup Node.js App". It applies the same rules as
 * frontend/nginx/default.conf and frontend/scripts/serve-dist.ts:
 *   - clean URLs (/solutions serves solutions.html), 301 from old .html addresses and trailing slashes
 *   - /blogs/login is the studio, every other /blogs/<slug> the article shell, /studio redirects
 *   - the site's own 404 page with status 404
 *   - the security headers from the build's _headers file (one source: frontend/scripts/security-headers.ts)
 *   - long caching for hashed and stable files, no-cache for pages
 * Docker deployments do not use this: nginx serves the site there.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { Router, type Response } from 'express';

/** Reads the "/*" block of a Netlify-style _headers file into a header map. */
export function readSecurityHeaders(siteDir: string): Record<string, string> {
  const file = path.join(siteDir, '_headers');
  if (!existsSync(file)) throw new Error(`${file} is missing. Build the frontend first (npm run build).`);
  const headers: Record<string, string> = {};
  let inAll = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      inAll = line.trim() === '/*';
      continue;
    }
    const m = /^\s+([A-Za-z-]+):\s*(.+)$/.exec(line);
    if (inAll && m) headers[m[1]!] = m[2]!.trim();
  }
  if (!headers['Content-Security-Policy']) throw new Error(`${file} has no Content-Security-Policy for /*.`);
  return headers;
}

const isFile = (p: string) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};

export type SiteAnswer = { redirect: string } | { file: string; cache: string; status: number };

const PAGE = 'no-cache';
const YEAR = 'public, max-age=31536000, immutable';
const WEEK = 'public, max-age=604800';

/** What to send for a GET of `pathname` (decoded) with `query` ("" or "?..."), given the site files. */
export function resolveSitePath(pathname: string, query: string, exists: (rel: string) => boolean): SiteAnswer {
  const missing = { file: '404.html', cache: PAGE, status: 404 };
  if (pathname.includes('\0') || pathname.split('/').includes('..')) return missing;

  // Old addresses and trailing slashes.
  if (pathname === '/index.html') return { redirect: '/' + query };
  if (pathname.endsWith('.html')) return { redirect: pathname.slice(0, -5) + query };
  if (pathname.length > 1 && pathname.endsWith('/')) return { redirect: pathname.replace(/\/+$/, '') + query };
  if (pathname === '/studio') return { redirect: '/blogs/login' + query };
  if (pathname === '/') return { file: 'index.html', cache: PAGE, status: 200 };

  // Build output and public files.
  const rel = pathname.slice(1);
  if (pathname.startsWith('/static/') || pathname.startsWith('/assets/fonts/')) return exists(rel) ? { file: rel, cache: YEAR, status: 200 } : missing;
  if (pathname.startsWith('/assets/') || pathname === '/site.webmanifest') return exists(rel) ? { file: rel, cache: WEEK, status: 200 } : missing;
  if (rel !== '_headers' && exists(rel)) return { file: rel, cache: 'public, max-age=3600', status: 200 };

  // Pages: /solutions -> solutions.html; every article shares one shell.
  if (exists(rel + '.html')) return { file: rel + '.html', cache: PAGE, status: 200 };
  if (/^\/blogs\/[^/]+$/.test(pathname)) return { file: 'blog-article.html', cache: PAGE, status: 200 };
  return missing;
}

export function siteRouter(siteDir: string, opts: { hsts: boolean }): Router {
  const root = path.resolve(siteDir);
  const security = readSecurityHeaders(root);
  if (opts.hsts) security['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  const exists = (rel: string) => isFile(path.join(root, rel));
  const router = Router();

  router.use((req, res: Response, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    let pathname = '';
    try {
      pathname = decodeURIComponent(req.path);
    } catch {
      pathname = '/\0';
    }
    const q = req.originalUrl.indexOf('?');
    const answer = resolveSitePath(pathname, q >= 0 ? req.originalUrl.slice(q) : '', exists);
    if ('redirect' in answer) {
      res.redirect(301, answer.redirect);
      return;
    }
    res.status(answer.status);
    res.set({ ...security, 'Cache-Control': answer.cache });
    if (answer.file.endsWith('.webmanifest')) res.type('application/manifest+json');
    res.sendFile(answer.file, { root, dotfiles: 'deny', lastModified: true, etag: true }, (err) => {
      if (err && !res.headersSent) next(err);
    });
  });

  return router;
}
