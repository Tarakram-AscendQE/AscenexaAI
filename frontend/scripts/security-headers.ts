/**
 * The site's HTTP security headers: the single reference list.
 * nginx/security-headers.conf (Docker) and public/_headers (Netlify, Cloudflare Pages) must match it;
 * src/test/security-headers.test.ts fails the build if they drift.
 *
 * The Content-Security-Policy allows this site's own files and /api (the blog), plus Google Tag Manager
 * and Google Analytics (index.html; consent defaults in public/gtm-consent.js), following Google's
 * recommended policy for GA4 through GTM, with Google Signals. Any other third party (a chat
 * widget, a form service, a tag added inside the GTM container) has to be added here (and in the two
 * files above) or the browser will block it, and the privacy and cookie pages must be updated. Blog images stored in object storage (backend STORAGE_PUBLIC_URL)
 * need that host added to img-src.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com; font-src 'self'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};
