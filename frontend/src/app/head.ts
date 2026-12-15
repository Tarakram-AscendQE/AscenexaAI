/**
 * Document head for each page. Used twice: the pre-renderer writes it into the static HTML,
 * and the browser updates it on client-side navigation. One source, so they cannot drift.
 */
import { site } from '@/config/site';
import type { AppRoute } from './routes';

const OG_IMAGE = '/assets/og-image.png';

/*export function canonicalUrl(route: AppRoute): string | null {
  if (!site.siteUrl || !route.indexable) return null;
  return site.siteUrl + (route.path === '/' ? '/' : route.path);
}*/
/*export function canonicalUrl(route: AppRoute): string | null {
  if (!site.siteUrl || !route.indexable) return null;
  return `${site.siteUrl}${route.path === '/' ? '/' : `${route.path}/`}`;
}*/
export function canonicalUrl(route: AppRoute): string | null {
  if (route.meta?.canonical) return route.meta.canonical;   // <-- add this
  if (!site.siteUrl || !route.indexable) return null;
  return `${site.siteUrl}${route.path === '/' ? '/' : `${route.path}/`}`;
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
  {/*if (route.noindex) tags.push('<meta name="robots" content="noindex, nofollow">');*/}
  if (route.noindex) {
  tags.push('<meta name="robots" content="noindex, nofollow">');
} else if (route.indexable) {
  tags.push('<meta name="robots" content="index, follow">');
}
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

/** Update the live document head after client-side navigation. */
export function applyHead(route: AppRoute): void {
  const { title, description } = route.meta;
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  // Pre-rendered only on the studio; added or removed as the visitor moves between pages.
  let robots = document.head.querySelector('meta[name="robots"]');
  if (route.noindex && !robots) {
    robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    robots.setAttribute('content', 'noindex, nofollow');
    document.head.append(robots);
  } else if (!route.noindex) robots?.remove();
  const canonical = canonicalUrl(route);
  if (canonical) {
    setMeta('link[rel="canonical"]', 'href', canonical);
    setMeta('meta[property="og:url"]', 'content', canonical);
  }
}
