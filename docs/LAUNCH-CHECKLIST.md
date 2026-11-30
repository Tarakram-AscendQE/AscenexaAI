# Launch checklist

These items are carried over from the v1 handover (26 November 2026), plus what the move to React adds. None of them is a code change unless noted.

## Decisions to confirm

- [ ] **Domain.** Set `VITE_SITE_URL` (CI variable or Docker build argument). Without it there are no canonical links and no `sitemap.xml`.
- [ ] **Contact route.** LinkedIn is the only verified contact. To offer email, set `VITE_CONTACT_EMAIL`.
- [ ] **Privacy page.** It states the site sets no cookies and loads nothing from third parties. That is true today. If analytics or a chat widget is added, update `PrivacyPage.tsx`, the footer line and the CSP in `scripts/security-headers.ts` (a test keeps nginx and `_headers` in step).
- [ ] **Brand kit consistency.** The brand guide (brand kit v1.0, kept outside this repository) still names small and medium US IT services firms as the third audience. The site says enterprise IT. Update the guide.
- [ ] **Names.** "Decision Grade", "Qivvera" and "Pursuit Desk" have not been through trademark clearance.

## Before going live

- [x] Put the project under version control: github.com/Tarakram-AscendQE/AscenexaAI (branch `main`).
- [ ] Choose hosting: a static host with `frontend/dist/`, or the Docker image behind TLS.
- [ ] Test in Safari and Firefox, on a real phone and with a real screen reader. Automated tests cover Chromium only, at desktop and phone sizes.
- [ ] After DNS is live, check the security headers with a scanner such as securityheaders.com, and confirm old `.html` links redirect.

## Already verified (automated, on every CI run)

- Decision rules identical to v1 (4,000 random bets plus the samples).
- Every page renders, hydrates and stays within the CSP, with no console errors and no horizontal overflow, on desktop and phone.
- Pages work with JavaScript turned off.
- axe: no WCAG 2.2 A/AA or best-practice violations on any page or Decision Grade step.
- Docker image: routing, 404, redirects, headers and health check, running read-only as a non-root user.
