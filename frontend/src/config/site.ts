/**
 * Site configuration, resolved at build time from VITE_* environment variables (see .env.example).
 * Replaces the old assets/js/config.js and set-domain.py: change a value, rebuild, redeploy.
 */

const env = import.meta.env;

const clean = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i;
const HTTPS_URL_RE = /^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\/[A-Za-z0-9._~/-]*)?$/;

function validEmail(v: string): string {
  return EMAIL_RE.test(v) ? v : '';
}

function validUrl(v: string, fallback = ''): string {
  return HTTPS_URL_RE.test(v) ? v.replace(/\/+$/, '') : fallback;
}

export interface SiteConfig {
  name: string;
  descriptor: string;
  brandLine: string;
  /**
   * Public address of the site, for canonical links, og:url and sitemap.xml. Kept in the code so the
   * build never depends on the host passing VITE_SITE_URL to it; VITE_SITE_URL overrides it.
   */
  siteUrl: string;
  linkedin: string;
  /** Leave empty to show LinkedIn only on the contact page. */
  email: string;
  founder: string;
  year: number;
}

export const site: SiteConfig = {
  name: 'AscenexaAI',
  descriptor: 'AI development and engineering',
  brandLine: 'Useful AI. Dependable engineering.',
  siteUrl: validUrl(clean(env.VITE_SITE_URL), 'https://ascenexaai.com'),
  linkedin: validUrl(clean(env.VITE_LINKEDIN_URL), 'https://www.linkedin.com/in/nag-pusuluri'),
  email: validEmail(clean(env.VITE_CONTACT_EMAIL)),
  founder: 'NAG Pusuluri',
  year: 2026,
};

/** LinkedIn profile with a trailing slash, as LinkedIn itself links it. */
export const linkedinUrl = site.linkedin + '/';
