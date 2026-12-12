import { defineConfig, devices } from '@playwright/test';

const APP_PORT = 3110;
const MOCK_PORT = 4100;

export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.spec\.ts$/,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: 'on-first-retry',
    // Most specs don't need to watch the envelope animation; the motion spec
    // opts back in.
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      // No Postgres/S3 needed: a tiny in-process stand-in for the backend's
      // public invite endpoints, so the real proxy.ts / route handlers / SSR
      // run end to end.
      command: 'node e2e/mock-backend.mts',
      url: `http://localhost:${MOCK_PORT}/v1/invite/valid-token-0001`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `npm run build && npm run start -- -p ${APP_PORT}`,
      url: `http://localhost:${APP_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        API_BASE_URL: `http://localhost:${MOCK_PORT}/v1`,
        SITE_URL: `http://localhost:${APP_PORT}`,
        INTERNAL_API_KEY: 'e2e-internal-key-not-a-secret',
        ADMIN_ORIGIN: 'https://admin.example.test',
        WELCOME_TEMPLATES: 'amaya-kavin=garden,amaya-kavin-homecoming=garden',
      },
    },
  ],
});
