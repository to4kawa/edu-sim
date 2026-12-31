import { defineConfig } from '@playwright/test';

// Browser tests open the built lessons in dist/ via file:// (see
// tests/browser.spec.mjs). Run `npm run build` first, and install the
// browser once with `npx playwright install chromium`
// (CI uses `npx playwright install --with-deps chromium`).
// When PW_CDP_ENDPOINT is set, tests connect to that browser over CDP
// instead of launching Chromium (see `npm run test:browser:local`);
// the worker count and the 375px viewport below apply either way.
// Local runs pick up Blood Browser automatically: outside CI, if nothing
// is set and a CDP browser answers on 127.0.0.1:9222, use it. Set
// PW_CDP_ENDPOINT=off to force the bundled Chromium.
if (!process.env.CI && !process.env.PW_CDP_ENDPOINT) {
  const local = 'http://127.0.0.1:9222';
  try {
    const res = await fetch(local + '/json/version', { signal: AbortSignal.timeout(800) });
    if (res.ok) process.env.PW_CDP_ENDPOINT = local;
  } catch { /* not running: fall back to the bundled Chromium */ }
}
if (process.env.PW_CDP_ENDPOINT === 'off') delete process.env.PW_CDP_ENDPOINT;
if (!process.env.PLAYWRIGHT_EDU_SIM_NOTICE) {
  process.env.PLAYWRIGHT_EDU_SIM_NOTICE = '1';
  console.log(process.env.PW_CDP_ENDPOINT ? `browser: CDP ${process.env.PW_CDP_ENDPOINT}` : 'browser: bundled Chromium');
}

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  // Tests are independent (fresh context per test), so let the workers
  // share them; without this the single spec file would run on 1 worker.
  fullyParallel: true,
  workers: 4,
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
