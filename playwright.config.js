import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

dotenv.config();

const root = path.dirname(fileURLToPath(import.meta.url));
const authFile = path.join(root, 'auth.json');

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: process.env.CI ? 1 : undefined,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  timeout: 60_000,
  globalSetup: path.join(root, 'global-setup.js'),
  use: {
    actionTimeout: 15_000,
    trace: 'on-first-retry',
    video: 'on-first-retry',
    screenshot: 'only-on-failure',
    headless: process.env.CI ? true : false,
    baseURL: process.env.BASE_URL,
    testIdAttribute: 'data-test',
    ignoreHTTPSErrors: true,
    ...devices['Desktop Chrome'],
  },
  expect: {
    timeout: 12_000,
  },
  projects: [
    {
      name: 'login',
      testMatch: '**/LoginPage/**/*.spec.js',
      use: {
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'chromium',
      testIgnore: '**/LoginPage/**',
      use: {
        storageState: authFile,
      },
    },
  ],
});