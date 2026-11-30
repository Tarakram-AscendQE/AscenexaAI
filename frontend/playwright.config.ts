import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
/** Set E2E_BASE_URL to test a running deployment (for example the Docker image on :8080) instead of dist/. */
const external = process.env.E2E_BASE_URL;

/** End-to-end tests run against the production build (npm run build), served like production. */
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
    : {
        command: 'node scripts/serve-dist.ts',
        env: { PORT: String(PORT) },
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
      },
});
