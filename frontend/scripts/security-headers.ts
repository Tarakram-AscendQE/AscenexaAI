/**
 * The site's HTTP security headers: the single reference list.
 * nginx/security-headers.conf (Docker) and public/_headers (Netlify, Cloudflare Pages) must match it;
 * src/test/security-headers.test.ts fails the build if they drift.
 *
 * The Content-Security-Policy allows only this site's own files. If analytics, a chat widget or a form
 * service is added later, its address has to be added here (and in the two files above) or the
 * browser will block it, and the privacy page must be updated.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};
