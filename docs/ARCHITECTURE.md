# Architecture

## Rendering: pre-rendered pages, hydrated in the browser

The site is marketing content plus one interactive tool, so it is built as a static site generated with React rather than as a single-page app that renders in the browser.

`npm run build` runs three steps:

1. `vite build` builds the browser bundle into `frontend/dist/`.
2. `vite build --ssr src/entry-server.tsx` builds a Node version of the same app into `dist-ssr/` (temporary).
3. `scripts/prerender.ts` renders every route in `src/app/routes.tsx` to `dist/<page>.html`, with that page's `<title>`, description and social tags. It also writes `sitemap.xml` and a `robots.txt` that points to it, for the site address in `src/config/site.ts` (`https://ascenexaai.com`, or `VITE_SITE_URL` when set).

In the browser, `src/entry-client.tsx` hydrates the pre-rendered HTML. Later navigation is client-side through React Router. `SiteLayout` updates the `<head>`, scrolls to the top or to the `#anchor`, and moves focus to the new page's `<main>` for screen-reader users.

Details that matter:

- **No inline scripts.** The CSP forbids them. Rendering uses `renderToString` after a first pass that loads code-split routes. React's streaming output can move large sections into hidden blocks revealed by inline scripts, so it is not used for the final HTML.
- **No hydration mismatches.** Anything that depends on the browser (stored bets, session answers, `?topic=`) is applied after hydration. Use `useHydrated()` for that.
- **No-JavaScript fallback.** The `js:` and `no-js:` variants hide interactive-only controls when JavaScript is off. `public/boot.js`, a tiny external script, swaps the class to `js` before first paint.
- **Code splitting.** React and the router are a separately cached `vendor` chunk. The Decision Grade tool loads only on its page.

## Routes and URLs

| URL               | Source                        | File written                                           |
| ----------------- | ----------------------------- | ------------------------------------------------------ |
| `/`               | `pages/HomePage.tsx`          | `index.html`                                           |
| `/solutions`      | `pages/SolutionsPage.tsx`     | `solutions.html`                                       |
| `/ai-dlc`         | `pages/AiDlcPage.tsx`         | `ai-dlc.html`                                          |
| `/services`       | `pages/ServicesPage.tsx`      | `services.html`                                        |
| `/decision-grade` | `pages/DecisionGradePage.tsx` | `decision-grade.html`                                  |
| `/blogs`          | `pages/BlogsPage.tsx`         | `blogs.html`                                           |
| `/blogs/:slug`    | `pages/BlogArticlePage.tsx`   | `blog-article.html` (one shell for every article)      |
| `/blogs/login`    | `pages/StudioPage.tsx`        | `blogs/login.html` (noindex; `/studio` redirects here) |
| `/about`          | `pages/AboutPage.tsx`         | `about.html`                                           |
| `/contact`        | `pages/ContactPage.tsx`       | `contact.html`                                         |
| `/privacy`        | `pages/PrivacyPage.tsx`       | `privacy.html`                                         |
| anything else     | `pages/NotFoundPage.tsx`      | `404.html` (status 404)                                |

v1 addresses such as `/solutions.html` redirect permanently to `/solutions`. Links shared before the upgrade keep working, including `#anchors`, `/contact?topic=…` and the Decision Grade deep links.

Every `/blogs/<slug>` address except `/blogs/login` is served `blog-article.html` (by nginx and the preview server); the page then loads the article from the API by its slug. A route with a parameter sets `renderAt`, the address it is pre-rendered at.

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
- **Nothing leaves the browser.** Bets are kept in `localStorage` under `decision-grade-v2`, the v1 key, so existing visitors keep their bets. Every bet read from storage, a backup or a colleague passes through `sanitize()`. The page makes no network requests (the CSP allows connections only to the site's own `/api`, which the tool never calls).
- **Deep links:** `/decision-grade#triage=yypyyyp` (seven y/p/n answers), `#sample=claims&view=brief`, or a step name such as `#score`.

## Security

- Content-Security-Policy allows only the site's own files: no inline scripts, network requests only to the site's own `/api` (`connect-src 'self'`), no framing. It is defined once in `scripts/security-headers.ts` and mirrored in `nginx/security-headers.conf` and `public/_headers`, and a unit test fails if they drift.
- No cookies, analytics or third-party requests. If that changes, update the CSP, `PrivacyPage.tsx` and the footer line together.
- The Docker image runs as a non-root user, works with a read-only filesystem and drops all capabilities in `docker-compose.yml`.
- No source maps are published.

## Styling

Styling is **Tailwind CSS v4**, utility-first.

- **Tokens.** `src/styles/index.css` defines the brand palette, font and animations in `@theme`. Tailwind's default colours are switched off, so only brand colours exist (`bg-navy`, `text-lime`, `border-line`, `text-go`/`hold`/`stop` for verdicts). The values match `brand-tokens.css` in the brand kit (kept outside this repository).
- **Navy and light sections.** A section on navy adds `theme-navy`. Headings, leads, "more" links, plain links and focus rings read CSS variables set by the theme, so they turn white or lime without per-element overrides. A white card on navy resets with `theme-light`.
- **Typography roles.** `text-display`, `text-title`, `text-subtitle` and `text-lead` are custom utilities for the brand guide's type scale.
- **Repeated patterns are components, not classes.** `Band` / `BandHead`, `PageHead` / `ClosingBand`, `Entry`, `Status`, `Stamp`, `Harness` (in `src/components/ui/`). Shared class sets (buttons, lists, layout grids) live in `src/components/ui/classes.ts`, and Decision Grade's in `src/features/decision-grade/tool/ui.ts`.
- **Variants used:** `max-[Npx]:` for v1's breakpoints, `js:` / `no-js:` for the no-JavaScript fallback, `print:` for the printed brief, `forced-colors:` for Windows high-contrast, `motion-safe:` for the stamp animation.
- **Class order** is enforced by `prettier-plugin-tailwindcss`.

Visual parity with v1 is checked by diffing full-page screenshots of every page, every Decision Grade step, the brief in print mode and key interactions, at 1280 px and 390 px, plus a comparison of all visible text. Everything matches pixel for pixel except one intentional difference: the privacy and not-found pages keep their side padding on phones (v1 lost it to a CSS override, so text touched the screen edge).

## Blog and backend

The blog is the only part of the site that talks to a server. Everything else stays static.

```
browser ──► nginx (frontend image, :8080)
              ├─ pages, /static, /assets        served from the pre-rendered build
              ├─ /blogs/<slug>                   blog-article.html (static shell)
              └─ /api/*, /uploads/*  ──proxy──►  backend (Express, :4000) ──► MySQL
                                                             └──► images: volume, or S3/R2
```

- **Same origin.** The API sits behind the site's own nginx (and Vite's dev proxy, and the preview server's `API_ORIGIN`), so there is no CORS and the CSP only adds `connect-src 'self'`. If the backend is down, the static site still serves; blog pages show a retry message.
- **Public pages** (`/blogs`, `/blogs/:slug`) are pre-rendered shells that fetch articles in the browser. Article bodies are TipTap JSON, rendered by `features/blog/RichText.tsx` into plain React elements (no HTML injection, unsafe links and images dropped), so readers never download the editor.
- **The studio** (`/blogs/login`, noindex, not linked) signs in against `/api/auth/login` and keeps the JWT in `sessionStorage` for the tab. The TipTap editor is its own lazy chunk (about 135 kB gzipped), loaded only when an author opens it.
- **The API** (`backend/`) validates every write (lengths, safe link and image schemes), checks uploads by their bytes (PNG, JPEG, WebP, GIF; no SVG), rate-limits failed sign-ins and runs against MySQL. The schema is the previous site's (`backend/db/schema.sql`), so its existing data can be reused. See [backend/README.md](../backend/README.md).
- **No database yet.** Without `DB_HOST` the API starts and answers 503 on blog routes. `BLOG_STORE=memory` runs it without a database for development; the Playwright tests use that mode, so they exercise the real API.
