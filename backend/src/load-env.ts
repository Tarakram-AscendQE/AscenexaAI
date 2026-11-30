/**
 * Loads backend/.env (or .env next to the deployed server/ folder) when it exists. Values already
 * set in the environment win, so hosting control panels (cPanel's environment variables) and
 * docker compose override the file. Imported first by server.ts and the scripts.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(file)) process.loadEnvFile(file);
