# AscenexaAI

Website, blog and the free **Decision Grade** tool for AscenexaAI (AI development and engineering).

- **Frontend**: React 19, TypeScript, Vite, React Router, Tailwind CSS v4. Every page is pre-rendered to static HTML at build time, then hydrated in the browser, so pages are fast, indexable and readable without JavaScript.
- **Backend**: the blog API in `backend/`: Express 5, TypeScript, MySQL (database not configured yet). See [backend/README.md](backend/README.md).
- **Hosting**: the included Docker images (non-root nginx serving the site and proxying `/api/` to the API). The site alone also runs on any static host, without the blog's data.

## Repository layout

```
.
├── frontend/              The website and Decision Grade (npm workspace)
│   ├── src/
│   │   ├── app/           Routes, layout, <head> management
│   │   ├── pages/         One component per page
│   │   ├── features/
│   │   │   ├── decision-grade/
│   │   │   │   ├── logic/ Decision rules: pure, typed, tested against the original
│   │   │   │   └── tool/  The tool's screens, state model and storage
│   │   │   ├── blog/      Blog API client, article renderer, studio (sign-in, list, editor)
│   │   │   ├── home/      Home-page triage, sample verdicts, context tabs
│   │   │   └── contact/   Contact note builder
│   │   ├── components/    Shared layout and UI pieces
│   │   ├── config/        Site settings from environment variables
│   │   ├── lib/           Small browser helpers (storage, clipboard)
│   │   └── styles/        Tailwind entry: brand tokens, theme switch, element defaults
│   ├── public/            Fonts, icons, social image, manifest, host headers
│   ├── e2e/               Playwright browser and accessibility tests
│   ├── scripts/           Pre-renderer, preview server, security headers
│   ├── nginx/             Production web server config (Docker)
│   └── Dockerfile
├── backend/               Blog API (npm workspace)
│   ├── src/               Express app: auth, blogs, uploads, config
│   ├── db/schema.sql      MySQL schema (applied with npm run db:migrate)
│   └── Dockerfile
├── docs/                  Architecture and launch checklist
├── docker-compose.yml
└── .github/               CI and Dependabot
```

## Getting started

Requires Node.js 22.18 or later (24 recommended, see `.nvmrc`).

```bash
npm install          # installs all workspaces
npm run dev          # the website (http://localhost:5175) and the blog API (:4000) together
```

The blog needs the API: `npm run dev` starts both, and Vite forwards `/api/` to it. (`npm run dev:web` and `npm run dev:api` start one each.)

Until the database is configured, run the API with its in-memory store: copy `backend/.env.example` to `backend/.env` and set `BLOG_STORE=memory`, `STUDIO_DEV_USERNAME` and `STUDIO_DEV_PASSWORD`. Then sign in at http://localhost:5175/blogs/login. Articles are lost when the API restarts.

| Command             | What it does                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Website and blog API together, with reload on change                                                  |
| `npm run dev:web`   | Website only (the blog shows "could not reach the blog service")                                      |
| `npm run dev:api`   | Blog API only                                                                                         |
| `npm run build`     | Type-check, build and pre-render the site into `frontend/dist/`; compile the API into `backend/dist/` |
| `npm start`         | Run the built site and API as one production server (single-app hosting)                              |
| `npm run preview`   | Serve `frontend/dist/` like production (clean URLs, 404, security headers)                            |
| `npm run lint`      | ESLint (strict type-checked rules, React hooks, accessibility)                                        |
| `npm run typecheck` | TypeScript, all projects                                                                              |
| `npm test`          | Unit, component and API tests (Vitest), both workspaces                                               |
| `npm run test:e2e`  | Browser and accessibility tests (Playwright + axe) against the build and the API                      |
| `npm run format`    | Prettier                                                                                              |
| `npm run verify`    | Everything CI runs, in order                                                                          |

First time running browser tests: `cd frontend && npx playwright install chromium`.

## Configuration

Settings are build-time environment variables. Copy `frontend/.env.example` to `frontend/.env.local`, or set them in CI or the Docker build.

| Variable             | Purpose                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`      | Public address for canonical links, social-preview URLs and `sitemap.xml`. Defaults to `https://ascenexaai.com`. |
| `VITE_CONTACT_EMAIL` | Shows an email address and "Open in email" on the contact page. Empty means LinkedIn only.                       |
| `VITE_LINKEDIN_URL`  | Founder's LinkedIn profile.                                                                                      |

These replace v1's `config.js` and `set-domain.py`. The API's runtime settings (database, sign-in secret, image storage) are in `backend/.env.example`.

## Deploying

**GoDaddy Node.js app hosting** (or any single Node.js app host): build with `npm ci --include=dev && npm run build`, start with `npm start`. One server serves the site and the blog API, uses the platform's MySQL database and creates the blog's tables itself. Settings and steps: [docs/DEPLOY-GODADDY.md](docs/DEPLOY-GODADDY.md).

**Static host** (Netlify, Cloudflare Pages, S3 + CloudFront, any web server): run `npm run build` and publish `frontend/dist/`. Netlify and Cloudflare Pages read `public/_headers` for the security headers. Serve `404.html` for unknown paths and map `/page` to `page.html` (both hosts do this by default).

**Docker**:

```bash
docker compose up --build                       # site and API, http://localhost:8080
# or
docker build -f frontend/Dockerfile -t ascenexaai-frontend \
  --build-arg VITE_SITE_URL=https://www.example.com .
```

The frontend image runs nginx as a non-root user on port 8080, works with a read-only filesystem, exposes `/healthz`, redirects the old `.html` addresses to the clean ones and sets the security headers. It forwards `/api/` and `/uploads/` to the `backend` service. The API image runs Node as a non-root user with a read-only filesystem; uploaded images go to the `blog-uploads` volume (or to S3/R2). Terminate TLS in front of the frontend.

**Static host**: the blog needs the API. A static host serves the pages, but `/api/` must be routed to the API on the same domain (for example a reverse-proxy rule), or the blog shows a "could not reach" message.

## Quality gates

CI (`.github/workflows/ci.yml`) runs on every push and pull request:

1. Prettier, ESLint, TypeScript (frontend and backend)
2. Unit, component and API tests (the API end to end over HTTP against its in-memory store), with coverage, including a **parity test** that runs the original v1 decision rules and the TypeScript port side by side on 4,000 random bets
3. Production build and pre-render
4. Playwright on desktop and phone, with the real API behind `/api/`: an author signs in, writes, publishes, edits and deletes an article; every page renders and hydrates without console errors or CSP violations, no horizontal overflow, the main flows work, pages work without JavaScript, and **axe reports no WCAG 2.2 AA violations** on any page or tool step
5. Both Docker images built and smoke-tested as hardened containers

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together and [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) for what to settle before going live.
