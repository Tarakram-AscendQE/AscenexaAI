/**
 * Serves dist/ the way production (nginx, see ../nginx.conf) does: clean URLs, 301 from old .html
 * addresses, a real 404 page and the same security headers. Used by `npm run preview` and the
 * Playwright tests. Not a production server.
 *
 * Like nginx, /blogs/login is the studio (/studio redirects there), every other /blogs/<slug> address is served the article shell, and with API_ORIGIN set
 * (for example http://localhost:4000) /api/ and /uploads/ are forwarded to the backend.
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, request, type IncomingMessage, type ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECURITY_HEADERS } from './security-headers.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const port = Number(process.env.PORT ?? 4173);
const apiOrigin = process.env.API_ORIGIN?.replace(/\/+$/, '') ?? '';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.map': 'application/json',
};

async function isFile(p: string): Promise<boolean> {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

/** Forwards a request to the API unchanged (method, headers, body) and streams the answer back. */
function proxy(req: IncomingMessage, res: ServerResponse) {
  const upstream = request(apiOrigin + (req.url ?? '/'), { method: req.method, headers: req.headers }, (up) => {
    res.writeHead(up.statusCode ?? 502, up.headers);
    up.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end('{"success":false,"message":"The blog API is not running."}');
  });
  req.pipe(upstream);
}

createServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (/^\/(api|uploads)\//.test(url.pathname)) {
      if (apiOrigin) proxy(req, res);
      else res.writeHead(404, { 'Content-Type': 'application/json' }).end('{"success":false,"message":"Not found."}');
      return;
    }
    let pathname = decodeURIComponent(url.pathname);

    // Old addresses: /index.html -> /, /solutions.html -> /solutions
    if (pathname.endsWith('.html') && pathname !== '/404.html') {
      const to = pathname === '/index.html' ? '/' : pathname.slice(0, -5);
      res.writeHead(301, { Location: to + url.search }).end();
      return;
    }
    if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
    if (pathname === '/studio') {
      res.writeHead(301, { Location: '/blogs/login' + url.search }).end();
      return;
    }

    const candidates = pathname === '/' ? ['/index.html'] : [pathname, pathname + '.html'];
    // Every article is served the same static shell, which loads the article by its slug.
    if (/^\/blogs\/[^/]+$/.test(pathname)) candidates.push('/blog-article.html');
    let file: string | null = null;
    for (const c of candidates) {
      const p = path.join(root, path.normalize(c));
      if (p.startsWith(root) && (await isFile(p))) {
        file = p;
        break;
      }
    }
    const status = file ? 200 : 404;
    file ??= path.join(root, '404.html');
    const headers: Record<string, string> = { ...SECURITY_HEADERS, 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' };
    if (pathname.startsWith('/static/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    res.writeHead(status, headers);
    createReadStream(file).pipe(res);
  })();
}).listen(port, () => {
  console.log(`Serving dist/ at http://localhost:${port}${apiOrigin ? `, API from ${apiOrigin}` : ''}`);
});
