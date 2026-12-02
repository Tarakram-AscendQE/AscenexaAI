# Backend: blog API

The API behind the AscenexaAI blog: articles, studio sign-in and image uploads. Express 5 and TypeScript (run directly by Node 22.18+, compiled for production), MySQL through `mysql2`.

It is served under `/api/` on the same origin as the site: the frontend's nginx forwards `/api/` and `/uploads/` here (port 4000), and so does Vite's dev server. The site needs no CORS and its Content-Security-Policy only allows `connect-src 'self'`.

## Endpoints

| Method and path               | Access    | What it does                                                                                           |
| ----------------------------- | --------- | ------------------------------------------------------------------------------------------------------ |
| `GET /api/blogs`              | public    | All articles, newest first. Optional `?search=`, `?topic=`, `?type=`.                                  |
| `GET /api/blogs/:idOrSlug`    | public    | One article by slug or numeric id.                                                                     |
| `POST /api/blogs`             | signed in | Create. Body: `title`, `content` (TipTap JSON), `excerpt`, `cover_image_url`, `topic`, `type`, `tags`. |
| `PUT /api/blogs/:id`          | signed in | Update. Fields left out stay as they are.                                                              |
| `DELETE /api/blogs/:id`       | signed in | Delete, and remove its uploaded images (database or local disk).                                       |
| `POST /api/upload`            | signed in | Upload an image (multipart, field `image`). Returns its `url`.                                         |
| `POST /api/upload/base64`     | signed in | Upload an image as a data URL (`base64Data`).                                                          |
| `POST /api/auth/login`        | public    | `{ username, password }` → `{ session: { id, username, displayName, token } }`.                        |
| `POST /api/auth/logout`       | public    | No-op: the browser discards the token.                                                                 |
| `GET /api/auth/me`            | signed in | The signed-in account.                                                                                 |
| `GET /api/health`, `/healthz` | public    | Health checks.                                                                                         |

Responses are JSON: `{ success: true, data, … }` or `{ success: false, message }`. "Signed in" means `Authorization: Bearer <token>` from the login response.

## Running it

```bash
cp backend/.env.example backend/.env     # then edit
npm run dev                              # from the repository root: site on :5173 and this API on :4000
```

**Before the database exists**, set `BLOG_STORE=memory` and a `STUDIO_DEV_USERNAME` / `STUDIO_DEV_PASSWORD` in `.env`. Articles live in memory and are lost on restart. This mode is refused when `NODE_ENV=production`.

## Database

Configure MySQL with `DATABASE_URL` (`mysql://user:password@host:3306/name`) or `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (hosting platforms' `MYSQL_*` / `MYSQL*` names are read too; `DB_SSL=true` for TLS). Without one, blog routes answer 503 and the rest of the site works normally.

At start-up, in the background and retrying until the database answers, the server:

1. creates the `admin_users` and `blogs` tables ([db/schema.sql](db/schema.sql)) if they are missing (`CREATE TABLE IF NOT EXISTS`: existing tables and rows are never changed; `DB_AUTO_MIGRATE=false` turns this off);
2. for each studio account set in the environment, `STUDIO_ADMIN_USERNAME` / `STUDIO_ADMIN_PASSWORD` and then any numbered ones (`STUDIO_ADMIN_2_USERNAME` / `STUDIO_ADMIN_2_PASSWORD`, `STUDIO_ADMIN_3_…`), creates the account or resets its password to that value. Passwords need 12+ characters; an account with a shorter one is skipped with an error in the log.

More accounts: `npm run admin:create -w backend -- <username>` (with database access), or `npm run admin:sql -w backend -- <username>`, which prints the SQL with the bcrypt hash for a database console. `npm run db:migrate -w backend` creates the tables by hand.

The schema is the one the previous site used, unchanged, so an existing blog database can be pointed at directly: article bodies are TipTap JSON with the topic and type stored inside it, and `tags` is a JSON array. Unlike the previous site, the API never deletes or rewrites accounts or seeds articles at start-up.

## Single-app hosting

`npm run build`, then `npm start` from the repository root, runs one server that also serves the built website (`src/site.ts`, from `frontend/dist` or `SITE_DIR`) with the same rules as nginx: clean URLs, redirects, the 404 page, the article shell and the security headers from the build's `_headers` file. The server reads `backend/.env` itself when present; values set in the environment win. Guide: [docs/DEPLOY-GODADDY.md](../docs/DEPLOY-GODADDY.md).

## Images

With MySQL, uploads are stored in the database (table `blog_images`) and served by the API at `/uploads/blogs/…`, so they survive redeploys. With `BLOG_STORE=memory` (development) they are written to `UPLOAD_DIR` instead; files already there are still served in MySQL mode. Set the five `STORAGE_*` variables to send them to S3-compatible storage (Cloudflare R2, AWS S3) instead, and add that public host to `img-src` in `frontend/scripts/security-headers.ts`.

Uploads are identified by their content, not their name: PNG, JPEG, WebP and GIF only, 15 MB by default. SVG is refused because it can carry script.

## Security notes

- Passwords are bcrypt hashes. Unknown usernames take as long to reject as wrong passwords, and failed sign-ins are rate-limited per client address (10 per 15 minutes; set `TRUST_PROXY=1` behind nginx so the real address is used).
- Tokens are HS256 JWTs signed with `JWT_SECRET` (required, at least 32 characters, in production). Without one in development a random secret is used, so sign-ins reset on restart.
- Every write is validated: field lengths, and only `http(s)`, `mailto` and site-relative links and images in article content.
- The author of a new article is the signed-in account, never a value sent by the browser.
- API responses carry `X-Content-Type-Options: nosniff`, a `default-src 'none'` CSP and `Cache-Control: no-store`.

## Layout

```
src/
├── server.ts          Start-up: picks MySQL or memory, listens
├── app.ts             The Express app, built from its dependencies (tests use the memory store)
├── config.ts          Environment variables, validated
├── auth/auth.ts       Sign-in, JWT, auth guard, rate limit
├── blogs/             Routes, content validation and parsing, repositories (MySQL and memory)
├── uploads/           Upload routes; database, local disk or S3-compatible storage
├── http/errors.ts     Error responses
├── db/pool.ts         MySQL pool (lazy)
└── scripts/           db:migrate, admin:create
```

`npm test -w backend` runs the API end to end over HTTP against the memory store. The site's Playwright tests start this API too, so the blog is tested through the real backend.
