import { defineConfig, devices } from '@playwright/test';
import fs from 'node:fs';

// Use a preinstalled Chromium when present (e.g., in CI/cloud containers); otherwise Playwright's own.
const preinstalled = '/opt/pw-browsers/chromium';
const launchOptions = fs.existsSync(preinstalled) ? { executablePath: preinstalled } : {};

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:5199', launchOptions },
  webServer: { command: 'npx vite --port 5199 --strictPort --host 127.0.0.1', url: 'http://127.0.0.1:5199', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions } },
  ],
});
