import { defineConfig, devices } from '@playwright/test';

const firebaseConfig = JSON.stringify({
  apiKey: 'e2e-test-key',
  appId: '1:123456789:web:e2e',
  projectId: 'deq-enviro-e2e',
});

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.pw.js',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'app',
      testIgnore: '**/storybook/**',
      use: { baseURL: 'http://127.0.0.1:4173' },
    },
    {
      name: 'storybook',
      testMatch: '**/storybook/**/*.pw.js',
      use: { baseURL: 'http://127.0.0.1:6006' },
    },
  ],
  webServer: [
    {
      command:
        'pnpm exec vite --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: false,
      env: {
        VITE_FIREBASE_CONFIG: firebaseConfig,
        VITE_DISCOVER_KEY: '',
        VITE_WEB_API_KEY: '',
        VITE_DOWNLOAD_URL: 'http://127.0.0.1:5010',
      },
      timeout: 120_000,
    },
    {
      command:
        'pnpm exec storybook dev --host 127.0.0.1 --port 6006 --no-open --ci',
      url: 'http://127.0.0.1:6006',
      reuseExistingServer: false,
      env: {
        VITE_FIREBASE_CONFIG: firebaseConfig,
        VITE_DISCOVER_KEY: '',
        VITE_WEB_API_KEY: '',
        VITE_DOWNLOAD_URL: 'http://127.0.0.1:5010',
      },
      timeout: 120_000,
    },
  ],
});
