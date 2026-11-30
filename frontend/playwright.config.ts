import { defineConfig, devices } from '@playwright/test';
import { STUDIO_USER } from './e2e/studio-user.ts';

const PORT = 4173;
const API_PORT = 4100;
/** Set E2E_BASE_URL to test a running deployment (for example the Docker image on :8080) instead of dist/. */
const external = process.env.E2E_BASE_URL;

/**
 * End-to-end tests run against the production build (npm run build), served like production, with
 * the real blog API (backend/) behind /api/ using its in-memory store.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: external ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: external
    ? undefined
    : [
        {
          command: 'node ../backend/src/server.ts',
          env: {
            PORT: String(API_PORT),
            BLOG_STORE: 'memory',
            NODE_ENV: 'test',
            UPLOAD_DIR: 'test-results/uploads',
            STUDIO_DEV_USERNAME: STUDIO_USER.username,
            STUDIO_DEV_PASSWORD: STUDIO_USER.password,
          },
          url: `http://127.0.0.1:${API_PORT}/healthz`,
          reuseExistingServer: !process.env.CI,
        },
        {
          command: 'node scripts/serve-dist.ts',
          env: { PORT: String(PORT), API_ORIGIN: `http://127.0.0.1:${API_PORT}` },
          url: `http://localhost:${PORT}`,
          reuseExistingServer: !process.env.CI,
        },
      ],
});
