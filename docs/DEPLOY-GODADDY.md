# Deploying to GoDaddy (Node.js app hosting)

The site runs as **one Node.js app**, deployed from GitHub: the server serves the pre-rendered website and the blog API from the same address. The blog uses the **MySQL database the platform creates for the app**: articles, studio accounts and uploaded images are all stored there, and the app creates its three tables by itself.

## 1. Build and start: nothing to set

GoDaddy Node.js Hosting has no command settings. On every deployment it runs, in order:

1. `npm install` (dependencies only, no devDependencies)
2. `npm run build`
3. `npm start`

This repository is set up for that: `npm run build` installs the build tools (Vite, TypeScript, Tailwind) when they are missing, builds the site and the API, and `npm start` runs the production server. Apps run on Node.js 22.

**Pushing to GitHub does not redeploy.** After merging into `main`, pull the branch again in the Node.js Hosting dashboard (or `gddy hosting source github --app-id <id> --repo OWNER/REPO --branch main`), check the preview, then publish (`gddy hosting deployment publish --app-id <id>`).

If the log shows `> ascenexaai@2.0.0 dev`, the platform is still running an old copy of the code: pull `main` again.

## 2. Environment variables

The database connection is normally added by the platform when it creates the database. The app recognises the usual names, so check the app's environment variables for one of these and leave them as they are:

- `DATABASE_URL` (or `MYSQL_URL`), like `mysql://user:password@host:3306/database`, or
- separate variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (also accepted: `MYSQL_HOST` / `MYSQLHOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `DB_USERNAME`, `DB_DATABASE`).

If the platform shows the database details but did not add them as variables, add `DATABASE_URL` yourself. Special characters in the password must be URL-encoded (`@` → `%40`, `:` → `%3A`, `/` → `%2F`, `#` → `%23`). If the database requires TLS, add `DB_SSL=true`.

Then add:

| Variable                | Value                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`              | `production`                                                                                                   |
| `TRUST_PROXY`           | `1`                                                                                                            |
| `JWT_SECRET`            | A long random string. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `STUDIO_ADMIN_USERNAME` | The first studio login, e.g. `nag@yourdomain.com`                                                              |
| `STUDIO_ADMIN_PASSWORD` | Its password, at least 12 characters                                                                           |

`PORT` is set by the platform; leave it alone. The site address used for canonical links and `sitemap.xml` (`https://ascenexaai.com`) is kept in `frontend/src/config/site.ts`, because the platform does not pass its variables to the build; a `VITE_SITE_URL` variable there has no effect. Values are never committed to git: `backend/.env` is for your computer only.

## 3. Deploy

Pull `main` again and publish (step 1). The log should show, in order:

```
[api] Listening on port … (store: mysql, images: database, site: …/frontend/dist).
[db] Tables checked (3 statements, existing data untouched).
[db] Studio account "nag@yourdomain.com" is ready.
```

If the database is not reachable yet, the log says `[db] Database not ready (…). Retrying in …s.` and the app keeps trying while the website is already up.

What happened in the database:

- **`admin_users`** was created and holds the studio account from `STUDIO_ADMIN_USERNAME` / `STUDIO_ADMIN_PASSWORD` (password stored as a bcrypt hash).
- **`blogs`** was created, empty. It is the blog management system's table: everything published in the studio is a row here, with `author_id` pointing to `admin_users.user_id`.
- **`blog_images`** was created, empty. Every image uploaded in the studio (covers and pictures in the text) is a row here, served at `/uploads/blogs/<filename>`. Deleting an article deletes its images.

Both statements are `CREATE TABLE IF NOT EXISTS`: every later start checks them and never changes existing tables or rows. To stop the check, set `DB_AUTO_MIGRATE=false`.

## 4. Check it

| Open           | Expect                                                   |
| -------------- | -------------------------------------------------------- |
| `/`            | The home page                                            |
| `/api/health`  | `"database":"configured"`                                |
| `/blogs`       | "The first articles are on their way" (no posts yet)     |
| `/blogs/login` | The studio sign-in: sign in with the account from step 2 |

Write and publish an article: it appears on `/blogs` at once.

## 5. Article images

Uploaded images are stored **in the MySQL database** (table `blog_images`), like the articles. GoDaddy rebuilds the app's disk on every deployment, and preview and live are separate apps, so images saved as files would disappear; in the database they survive redeploys and restarts. Nothing to set up.

- Images are limited to 15 MB each (`UPLOAD_MAX_MB`). The database's `max_allowed_packet` must be larger than that; MySQL 8's default (64 MB) is.
- Images uploaded before this change were saved as files and are gone: open those articles with **Edit article**, upload the cover or picture again and **Update**.
- Replacing a cover keeps the old image row; only deleting the article removes its images.
- **Object storage instead** (Cloudflare R2 or AWS S3), for many or large images: set `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` and `STORAGE_PUBLIC_URL`, and add the public URL's host to `img-src` in `frontend/scripts/security-headers.ts` (and the two files listed there), then redeploy. New uploads then go to the bucket.

## Studio accounts

- **Change an account's password:** change its `STUDIO_ADMIN_…_PASSWORD` and restart. Each account set in the environment is reset to its password on every start, and switched back on if it was switched off.
- **More accounts, without a database console:** add `STUDIO_ADMIN_2_USERNAME` and `STUDIO_ADMIN_2_PASSWORD` (12+ characters) in the app's environment variables, then `STUDIO_ADMIN_3_…` and so on, and redeploy. The log shows `[db] Studio account "<username>" is ready.` for each. Usernames are stored in lower case; sign-in ignores case.
- **More accounts**, from your computer: `npm run admin:sql -w backend -- name@yourdomain.com` asks for a password and prints one SQL statement with its bcrypt hash. Run it in the platform's database console (or any MySQL client connected to the database).
- **Or**, with a terminal on the platform: `npm run admin:create -w backend -- name@yourdomain.com`.
- **Switch an account off:** `UPDATE admin_users SET is_active = 0 WHERE username = 'name@yourdomain.com';`

## Moving articles from the previous site

The previous AscendQE blog used the same `blogs` columns. Export that table's data (SQL, data only) from the old database and run it against the new one; the old `uploads/blogs` image files are not imported: upload those images again in the studio (step 5). Articles whose `author_id` has no matching account show "AscenexaAI" as the author.

## Troubleshooting

| Log message                                                      | Fix                                                                               |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `JWT_SECRET must be set in production`                           | Add `JWT_SECRET` (step 2).                                                        |
| `No database configured`                                         | The platform's database variables are not visible to the app: add `DATABASE_URL`. |
| `Database not ready (Access denied …)`                           | Wrong user or password, or special characters not URL-encoded in `DATABASE_URL`.  |
| `Database not ready (… ECONNREFUSED / ETIMEDOUT)`                | Wrong host or port, or TLS required (`DB_SSL=true`).                              |
| `DATABASE_URL must be a MySQL URL`                               | The variable points at another database type.                                     |
| `Could not read package.json`                                    | The app's root folder is not the repository root.                                 |
| `ENOENT … watch '/app/backend/.env'` or `> ascenexaai@2.0.0 dev` | The platform is running an old copy of the code: pull `main` again and publish.   |
