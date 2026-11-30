# AscenexaAI

Website and the free **Decision Grade** tool for AscenexaAI (AI development and engineering).

- **Frontend**: React 19, TypeScript, Vite, React Router, Tailwind CSS v4. Every page is pre-rendered to static HTML at build time, then hydrated in the browser, so pages are fast, indexable and readable without JavaScript.
- **Backend**: not built yet. `backend/` is reserved for it (see [backend/README.md](backend/README.md)).
- **Hosting**: any static host, or the included Docker image (non-root nginx with a strict security policy).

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
├── backend/               Reserved for the future API
├── docs/                  Architecture and launch checklist
├── docker-compose.yml
└── .github/               CI and Dependabot
```

## Getting started

Requires Node.js 22.18 or later (24 recommended, see `.nvmrc`).

```bash
npm install          # installs all workspaces
npm run dev          # http://localhost:5173 with hot reload
```

| Command                 | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `npm run dev`           | Development server                                                          |
| `npm run build`         | Type-check, build, and pre-render every page into `frontend/dist/`          |
| `npm run preview`       | Serve `frontend/dist/` like production (clean URLs, 404, security headers) |
| `npm run lint`          | ESLint (strict type-checked rules, React hooks, accessibility)              |
| `npm run typecheck`     | TypeScript, all projects                                                    |
| `npm test`              | Unit and component tests (Vitest)                                           |
| `npm run test:e2e`      | Browser and accessibility tests (Playwright + axe) against the build       |
| `npm run format`        | Prettier                                                                    |
| `npm run verify`        | Everything CI runs, in order                                                |

First time running browser tests: `cd frontend && npx playwright install chromium`.

## Configuration

Settings are build-time environment variables. Copy `frontend/.env.example` to `frontend/.env.local`, or set them in CI or the Docker build.

| Variable             | Purpose                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`      | Public address. Adds canonical links and absolute social-preview URLs, writes `sitemap.xml`. |
| `VITE_CONTACT_EMAIL` | Shows an email address and "Open in email" on the contact page. Empty means LinkedIn only.   |
| `VITE_LINKEDIN_URL`  | Founder's LinkedIn profile.                                                                   |

These replace v1's `config.js` and `set-domain.py`.

## Deploying

**Static host** (Netlify, Cloudflare Pages, S3 + CloudFront, any web server): run `npm run build` and publish `frontend/dist/`. Netlify and Cloudflare Pages read `public/_headers` for the security headers. Serve `404.html` for unknown paths and map `/page` to `page.html` (both hosts do this by default).

**Docker**:

```bash
docker compose up --build                       # http://localhost:8080
# or
docker build -f frontend/Dockerfile -t ascenexaai-frontend \
  --build-arg VITE_SITE_URL=https://www.example.com .
```

The image runs nginx as a non-root user on port 8080, works with a read-only filesystem, exposes `/healthz`, redirects the old `.html` addresses to the clean ones and sets the security headers. Terminate TLS in front of it.

## Quality gates

CI (`.github/workflows/ci.yml`) runs on every push and pull request:

1. Prettier, ESLint, TypeScript
2. Unit and component tests with coverage, including a **parity test** that runs the original v1 decision rules and the TypeScript port side by side on 4,000 random bets
3. Production build and pre-render
4. Playwright on desktop and phone: every page renders and hydrates without console errors or CSP violations, no horizontal overflow, the main flows work, pages work without JavaScript, and **axe reports no WCAG 2.2 AA violations** on any page or tool step
5. Docker image build and a smoke test of the hardened container

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it fits together and [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) for what to settle before going live.
