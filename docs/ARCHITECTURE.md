# Architecture

## Rendering: pre-rendered pages, hydrated in the browser

The site is marketing content plus one interactive tool, so it is built as a static site generated with React rather than as a single-page app that renders in the browser.

`npm run build` runs three steps:

1. `vite build` builds the browser bundle into `frontend/dist/`.
2. `vite build --ssr src/entry-server.tsx` builds a Node version of the same app into `dist-ssr/` (temporary).
3. `scripts/prerender.ts` renders every route in `src/app/routes.tsx` to `dist/<page>.html`, with that page's `<title>`, description and social tags. It also writes `robots.txt`, and `sitemap.xml` when `VITE_SITE_URL` is set.

In the browser, `src/entry-client.tsx` hydrates the pre-rendered HTML. Later navigation is client-side through React Router. `SiteLayout` updates the `<head>`, scrolls to the top or to the `#anchor`, and moves focus to the new page's `<main>` for screen-reader users.

Details that matter:

- **No inline scripts.** The CSP forbids them. Rendering uses `renderToString` after a first pass that loads code-split routes. React's streaming output can move large sections into hidden blocks revealed by inline scripts, so it is not used for the final HTML.
- **No hydration mismatches.** Anything that depends on the browser (stored bets, session answers, `?topic=`) is applied after hydration. Use `useHydrated()` for that.
- **No-JavaScript fallback.** CSS hides interactive-only controls under `html.no-js`. `public/boot.js`, a tiny external script, swaps the class to `js` before first paint.
- **Code splitting.** React and the router are a separately cached `vendor` chunk. The Decision Grade tool loads only on its page.

## Routes and URLs

| URL               | Source                         | File written           |
| ----------------- | ------------------------------ | ---------------------- |
| `/`               | `pages/HomePage.tsx`           | `index.html`           |
| `/solutions`      | `pages/SolutionsPage.tsx`      | `solutions.html`       |
| `/ai-dlc`         | `pages/AiDlcPage.tsx`          | `ai-dlc.html`          |
| `/services`       | `pages/ServicesPage.tsx`       | `services.html`        |
| `/decision-grade` | `pages/DecisionGradePage.tsx`  | `decision-grade.html`  |
| `/about`          | `pages/AboutPage.tsx`          | `about.html`           |
| `/contact`        | `pages/ContactPage.tsx`        | `contact.html`         |
| `/privacy`        | `pages/PrivacyPage.tsx`        | `privacy.html`         |
| anything else     | `pages/NotFoundPage.tsx`       | `404.html` (status 404) |

v1 addresses such as `/solutions.html` redirect permanently to `/solutions`. Links shared before the upgrade keep working, including `#anchors`, `/contact?topic=…` and the Decision Grade deep links.

**Adding a page:** create `src/pages/NewPage.tsx` (wrap it in `<Page>`), add an entry to `ROUTES` with its title and description, and link to it. Header and footer are shared components, so navigation changes happen once.

## Decision Grade

```
features/decision-grade/
├── logic/   Pure rules: verdicts, value, readiness, case check, import sanitising. No React, no browser.
└── tool/    The interface
    ├── model.ts            State as pure functions: storage, deep links, limits
    ├── brief.ts            Recommendation line, plain-text brief, "where we could help"
    ├── DecisionGradeTool   Owns state and side effects (storage, URL), provides ToolContext
    ├── controls.tsx        Score buttons, chips, fields, stamp, bars, heat strip
    └── views/              One component per screen, plus the rail and tool bar
```

- **The rules are a port, not a rewrite.** `logic/__tests__/parity.test.ts` runs the original `dg-logic.js` (kept as a fixture) and the TypeScript port side by side, on the samples and on 4,000 seeded random bets. It also compares money formatting, sanitising of hostile input and triage links. To change a rule on purpose, change both and say why in the commit.
- **Nothing leaves the browser.** Bets are kept in `localStorage` under `decision-grade-v2`, the v1 key, so existing visitors keep their bets. Every bet read from storage, a backup or a colleague passes through `sanitize()`. The CSP sets `connect-src 'none'`.
- **Deep links:** `/decision-grade#triage=yypyyyp` (seven y/p/n answers), `#sample=claims&view=brief`, or a step name such as `#score`.

## Security

- Content-Security-Policy allows only the site's own files: no inline scripts, no network calls, no framing. It is defined once in `scripts/security-headers.ts` and mirrored in `nginx/security-headers.conf` and `public/_headers`, and a unit test fails if they drift.
- No cookies, analytics or third-party requests. If that changes, update the CSP, `PrivacyPage.tsx` and the footer line together.
- The Docker image runs as a non-root user, works with a read-only filesystem and drops all capabilities in `docker-compose.yml`.
- No source maps are published.

## Styling

`src/styles/site.css` is the brand identity (navy, lime, green, AX Web Sans) carried over from v1 unchanged. Its tokens match `brand-tokens.css` in the brand kit (kept outside this repository). `tool.css` styles Decision Grade under `.dg`. Visual parity with v1 was checked by diffing full-page screenshots of every page at 1280 px and 390 px. The only difference was 0.001% of pixels on one page, which is anti-aliasing noise.

## Backend (future)

The frontend has no server dependency today. When an API is added (`backend/`), serve it under `/api/` from the same origin so the CSP only needs `connect-src 'self'`. Add the service to `docker-compose.yml` and a proxy rule to `nginx/default.conf`.
