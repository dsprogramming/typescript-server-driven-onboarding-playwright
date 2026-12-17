import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import viteConfig from './vite.config';

const siteBase =
  typeof viteConfig.base === 'string' ? viteConfig.base : '/';
const previewHost = '127.0.0.1';
const previewPort = 4173;
const previewOrigin = `http://${previewHost}:${String(previewPort)}`;
const appUrl = new URL(siteBase, `${previewOrigin}/`).toString();
const isCi = Boolean(process.env.CI);

// macOS 27 protects Firefox's default app-data directory, and its content
// sandbox denies the bundled test browser in this environment. Use a scratch
// CoreFoundation home and disable the test browser's content sandbox on macOS
// only; CI runs Firefox on Linux without this workaround.
const firefoxHome = join(process.cwd(), '.firefox-home');
if (process.platform === 'darwin') {
  mkdirSync(firefoxHome, { recursive: true });
}
const firefoxUse =
  process.platform === 'darwin'
    ? {
        ...devices['Desktop Firefox'],
        launchOptions: {
          env: {
            ...process.env,
            CFFIXED_USER_HOME: firefoxHome,
            MOZ_DISABLE_CONTENT_SANDBOX: '1',
          },
        },
      }
    : { ...devices['Desktop Firefox'] };

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL: appUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: firefoxUse },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run preview -- --host ${previewHost} --port ${String(previewPort)} --strictPort`,
    url: appUrl,
    reuseExistingServer: !isCi,
    timeout: 120_000,
  },
});
