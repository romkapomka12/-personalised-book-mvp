import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:3100', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', testIgnore: '**/studio-production.spec.ts', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testIgnore: '**/studio-production.spec.ts', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
    { name: 'production-guard', testMatch: '**/studio-production.spec.ts', use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:3101' } },
  ],
  webServer: [{
    command: 'npm run start -- --hostname 127.0.0.1 --port 3100',
    url: 'http://127.0.0.1:3100', reuseExistingServer: false,
    timeout: 120_000, env: { REQUESTS_ENABLED: 'false', APP_ENV: 'preview',
      SUPABASE_SECRET_KEY: '', SUPABASE_URL: '', RATE_LIMIT_SECRET: '', FORMSPREE_ENDPOINT: '' },
  }, {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3101',
    url: 'http://127.0.0.1:3101', reuseExistingServer: false, timeout: 120_000,
    env: { REQUESTS_ENABLED: 'false', APP_ENV: 'preview', VERCEL: '1', VERCEL_ENV: 'production',
      SUPABASE_SECRET_KEY: '', SUPABASE_URL: '', RATE_LIMIT_SECRET: '', FORMSPREE_ENDPOINT: '' },
  }],
});
