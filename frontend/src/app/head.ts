/**
 * Document head for each page. Used twice: the pre-renderer writes it into the static HTML,
 * and the browser updates it on client-side navigation. One source, so they cannot drift.
 */
import { site } from '@/config/site';
import type { AppRoute } from './routes';

const OG_IMAGE = '/assets/og-image.png';

/**
 * The page's canonical address: the address the site serves it at, without a trailing slash
 * (the server redirects /about/ to /about). A route can name its own with meta.canonical.
 */
export function canonicalUrl(route: AppRoute): string | null {
  if (route.meta.canonical) return route.meta.canonical;
  if (!site.siteUrl || !route.indexable) return null;
  return site.siteUrl + (route.path === '/' ? '/' : route.path);
}

/** The robots meta tag's content: noindex for the studio, index for public pages, none otherwise. */
function robotsFor(route: AppRoute): string | null {
  if (route.noindex) return 'noindex, nofollow';
  return route.indexable ? 'index, follow' : null;
}

const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The <head> tags for a route, as an HTML string (pre-rendering). */
export function headHtml(route: AppRoute): string {
  const { title, description } = route.meta;
  const canonical = canonicalUrl(route);
  const image = (site.siteUrl || '') + OG_IMAGE;
  const tags = [
    `<title>${escAttr(title)}</title>`,
    `<meta name="description" content="${escAttr(description)}">`,
    `<meta property="og:site_name" content="${site.name}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escAttr(title)}">`,
    `<meta property="og:description" content="${escAttr(description)}">`,
    `<meta property="og:image" content="${escAttr(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${site.name}. Build useful AI. Make it dependable.">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ];
  const robots = robotsFor(route);
  if (robots) tags.push(`<meta name="robots" content="${robots}">`);
  if (canonical) tags.push(`<link rel="canonical" href="${escAttr(canonical)}">`, `<meta property="og:url" content="${escAttr(canonical)}">`);
  if (route.id === 'home') {
    const org: Record<string, string> = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: site.name,
      slogan: site.brandLine,
      description: `${site.name} is an AI development and engineering firm serving GCCs in India, startups and enterprise IT.`,
    };
    if (site.siteUrl) {
      org.url = site.siteUrl + '/';
      org.logo = site.siteUrl + '/assets/icons/ascenexaai-icon-512.png';
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(org).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('\n');
}

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** Sets a head tag's value, adding the tag when it is missing, or removes it when there is no value. */
function putTag(tag: 'meta' | 'link', key: [string, string], attr: 'content' | 'href', value: string | null) {
  let el = document.head.querySelector(`${tag}[${key[0]}="${key[1]}"]`);
  if (value === null) return el?.remove();
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(key[0], key[1]);
    document.head.append(el);
  }
  el.setAttribute(attr, value);
}

/** Update the live document head after client-side navigation. */
export function applyHead(route: AppRoute): void {
  const { title, description } = route.meta;
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  putTag('meta', ['name', 'robots'], 'content', robotsFor(route));
  const canonical = canonicalUrl(route);
  putTag('link', ['rel', 'canonical'], 'href', canonical);
  putTag('meta', ['property', 'og:url'], 'content', canonical);
}
