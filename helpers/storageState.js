import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { env } from '../test-data/env.js';
import { users } from '../test-data/users.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const authFile = path.join(root, 'auth.json');

export const authFilePath = authFile;

export const createAuthStorage = async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    baseURL: env.baseURL,
    testIdAttribute: 'data-test',
  });
  const page = await context.newPage();

  await page.goto('/');
  await page.locator('[data-test="username"]').fill(users.standard.username);
  await page.locator('[data-test="password"]').fill(users.standard.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/inventory\.html/);

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
  await browser.close();
};