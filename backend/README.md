# Backend (reserved)

There is no backend yet. The website and Decision Grade run entirely in the browser by design: the privacy page promises that nothing a visitor types is sent anywhere.

This folder holds the future API so the repository layout does not have to change when it arrives.

## When it is added

- **Register it as a workspace** in the root `package.json` (`"workspaces": ["frontend", "backend"]`) if it is a Node service. A service in another language keeps its own toolchain here.
- **Serve it under `/api/` on the same origin as the site.** The frontend's Content-Security-Policy then only needs `connect-src 'self'` instead of `'none'`. Change `frontend/scripts/security-headers.ts`, and the security-headers test will show what else to update.
- **Add it to `docker-compose.yml`** and proxy `/api/` to it from `frontend/nginx/default.conf`.
- **Update the privacy page** (`frontend/src/pages/PrivacyPage.tsx`) and the footer line before anything a visitor types is sent to it.
- **Add a CI job** in `.github/workflows/ci.yml` for its lint, tests and image.

Likely first uses: a contact form that replaces the copy-and-paste note builder, and optional saving of Decision Grade bets across devices. Each needs a decision on data retention and an update to the privacy notice.
