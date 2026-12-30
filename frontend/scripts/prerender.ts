/**
 * Writes a static HTML file for every route, using the server build of the app (dist-ssr/).
 * Also writes robots.txt and, when the site has an address (src/config/site.ts), sitemap.xml.
 * Run by `npm run build` after the client and server builds.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

interface Route {
  id: string;
  path: string;
  file: string;
  indexable: boolean;
}

interface ServerModule {
  ROUTES: readonly Route[];
  site: { siteUrl: string };
  render: (route: Route) => Promise<{ html: string; head: string }>;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssr = path.join(root, 'dist-ssr');

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
  throw new Error('dist/index.html is missing the <!--app-head--> or <!--app-html--> placeholder.');
}

const server = (await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href)) as ServerModule;

for (const route of server.ROUTES) {
  const { html, head } = await server.render(route);
  if (!html.trim()) throw new Error(`Route ${route.path} rendered no HTML.`);
  const page = template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
  await mkdir(path.dirname(path.join(dist, route.file)), { recursive: true });
  await writeFile(path.join(dist, route.file), page);
  console.log(`  prerendered ${route.path.padEnd(16)} -> dist/${route.file} (${(page.length / 1024).toFixed(1)} kB)`);
}

const base = server.site.siteUrl;
if (base) {
  const urls = server.ROUTES.filter((r) => r.indexable).map((r) => `  <url><loc>${base}${r.path === '/' ? '/' : r.path}</loc></url>`);
  await writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
  await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
  console.log(`  wrote sitemap.xml and robots.txt for ${base}`);
} else {
  await writeFile(path.join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  console.log('  No site address (src/config/site.ts): no canonical links or sitemap.xml.');
}

await rm(ssr, { recursive: true, force: true });
