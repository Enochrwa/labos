import { defineConfig, devices } from '@playwright/test';

/**
 * Runs against a built web app (vite preview) that proxies /api to a running API.
 * In CI the API and PostgreSQL are started by the workflow; locally use `pnpm dev` or docker compose.
 */
const WEB_URL = process.env.E2E_BASE_URL ?? 'http://localhost:4173';
const API_TARGET = process.env.VITE_DEV_API_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: WEB_URL,
    // Optional: use an already installed Chromium (for example in restricted sandboxes).
    launchOptions: process.env.E2E_CHROMIUM_PATH
      ? { executablePath: process.env.E2E_CHROMIUM_PATH }
      : undefined,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    // Low-end Android phone profile: the main target device class.
    { name: 'chromium-mobile', use: { ...devices['Pixel 5'] } },
  ],
  webServer: process.env.E2E_SKIP_WEBSERVER
    ? undefined
    : {
        command: 'pnpm --filter @labos/web preview',
        url: WEB_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
        env: { VITE_DEV_API_TARGET: API_TARGET },
      },
});
