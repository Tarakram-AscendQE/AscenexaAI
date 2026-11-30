/**
 * `npm run build`. Hosts such as GoDaddy Node.js Hosting run `npm install` with dependencies only
 * (no devDependencies), then `npm run build`, then `npm start`. The build needs Vite, TypeScript and
 * Tailwind (devDependencies), so they are installed here first when they are missing.
 * Locally and in CI they are already installed and this step is skipped.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (args) => execFileSync(npm, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });

const buildTools = ['vite', 'typescript', '@tailwindcss/vite', '@vitejs/plugin-react'];
const missing = buildTools.filter((p) => !existsSync(path.join(root, 'node_modules', p, 'package.json')));
if (missing.length) {
  console.log(`> Build tools not installed (${missing.join(', ')}): installing devDependencies`);
  run(['install', '--include=dev', '--no-audit', '--no-fund']);
}

run(['run', 'build', '--workspaces']);
