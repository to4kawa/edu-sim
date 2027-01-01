// Open built lessons in one bundled Chromium at 375px and report horizontal overflow.
// Usage: node scripts/check-overflow.mjs [id ...]   (no ids = all lessons + top page)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const dist = path.resolve('dist');
const cat = fs.readFileSync(path.join(dist, 'catalog.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const want = process.argv.slice(2);
const targets = want.length ? cat.filter(e => want.includes(e.id)).map(e => [e.id, e.path + e.file])
  : [['(top)', 'index.html'], ...cat.map(e => [e.id, e.path + e.file])];
// Same choice as tests/*.spec.mjs: connect to PW_CDP_ENDPOINT if set, else launch the bundled Chromium.
const endpoint = process.env.PW_CDP_ENDPOINT;
const browser = endpoint ? await chromium.connectOverCDP(endpoint) : await chromium.launch();
const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
const bad = [];
for (const [id, rel] of targets) {
  await page.goto('file://' + path.join(dist, rel));
  const w = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
  if (w > 375) bad.push(id), console.log(`OVERFLOW ${id} ${w}`);
}
await browser.close();
console.log(`overflow check: ${targets.length} pages, ${bad.length} overflow`);
process.exit(bad.length ? 1 : 0);
