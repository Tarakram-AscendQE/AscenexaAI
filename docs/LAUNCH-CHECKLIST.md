# Launch checklist

These items are carried over from the v1 handover (26 November 2026), plus what the move to React adds. None of them is a code change unless noted.

## Decisions to confirm

- [ ] **Domain.** The site address for canonical links and `sitemap.xml` is `https://ascenexaai.com`, kept in `frontend/src/config/site.ts`. Change it there (or set `VITE_SITE_URL` at build time) if the domain changes.
- [ ] **Contact route.** LinkedIn is the only verified contact. To offer email, set `VITE_CONTACT_EMAIL`.
- [ ] **Privacy page.** It states the site sets no cookies and loads nothing from third parties. That is true today. If analytics or a chat widget is added, update `PrivacyPage.tsx`, the footer line and the CSP in `scripts/security-headers.ts` (a test keeps nginx and `_headers` in step).
- [ ] **Brand kit consistency.** The brand guide (brand kit v1.0, kept outside this repository) still names small and medium US IT services firms as the third audience. The site says enterprise IT. Update the guide.
- [ ] **Names.** "Decision Grade", "Qivvera" and "Pursuit Desk" have not been through trademark clearance.

## Before going live

- [x] Put the project under version control: github.com/Tarakram-AscendQE/AscenexaAI (branch `main`).
- [ ] Hosting: GoDaddy Node.js app ([DEPLOY-GODADDY.md](DEPLOY-GODADDY.md)), or the Docker images behind TLS.
- [ ] Test in Safari and Firefox, on a real phone and with a real screen reader. Automated tests cover Chromium only, at desktop and phone sizes.
- [ ] Blog database: point the app at MySQL (`DATABASE_URL` or `DB_*`), set `JWT_SECRET` and the first studio account (`STUDIO_ADMIN_USERNAME`, `STUDIO_ADMIN_PASSWORD`). The tables are created at start-up. Authors sign in at `/blogs/login`.
- [ ] Blog images are stored in MySQL (`blog_images`): include that table in database backups, or configure S3/R2 (`STORAGE_*`) and add its public host to `img-src` in the CSP.
- [ ] Blog topics: review the studio's topic and type lists in `frontend/src/features/blog/topics.ts`.
- [ ] Blog search visibility: articles load in the browser, so search engines see them only after rendering JavaScript, and they are not in `sitemap.xml`. If blog search traffic matters, add server-side rendering of articles or a sitemap generated from the API.
- [ ] After DNS is live, check the security headers with a scanner such as securityheaders.com, and confirm old `.html` links redirect.

## Already verified (automated, on every CI run)

- Decision rules identical to v1 (4,000 random bets plus the samples).
- Every page renders, hydrates and stays within the CSP, with no console errors and no horizontal overflow, on desktop and phone.
- Pages work with JavaScript turned off.
- axe: no WCAG 2.2 A/AA or best-practice violations on any page or Decision Grade step.
- Docker images: routing, 404, redirects, headers and health checks, running read-only as non-root users; the API answers 503 until a database is configured.
- Blog: against the real API, an author signs in, writes, uploads a cover, publishes, edits and deletes an article, and readers see it on the blog; the API's tests cover sign-in, permissions, validation, uploads and errors.
