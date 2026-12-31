import { defineConfig } from '@playwright/test';

// Browser tests open the built lessons in dist/ via file:// (see
// tests/browser.spec.mjs). Run `npm run build` first, and install the
// browser once with `npx playwright install chromium`
// (CI uses `npx playwright install --with-deps chromium`).
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    // 375px is the narrow width the lessons must not overflow sideways.
    viewport: { width: 375, height: 800 },
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
