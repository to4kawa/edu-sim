// 解き直しの一部を画面で確かめる(spec.yaml だけで分かるものは scripts/check-review.mjs)。
//   error: 前の問の回答で後の問も達成になる / Python で期待する出力を print するだけで達成になる
//          (新しい教材だけ。公開済みの教材は warn)
//   warn : value・command の正解の文字列が、解く前の画面に出ている
// 対象は EDU_LESSONS(browser.spec.mjs と同じ)。接続先は playwright.config.mjs と PW_CDP_ENDPOINT。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { load } from 'js-yaml';
import { chromium, expect, test as baseTest } from '@playwright/test';

const test = baseTest.extend({
  browser: [async ({ launchOptions }, use) => {
    const endpoint = process.env.PW_CDP_ENDPOINT;
    const browser = endpoint && endpoint !== 'off' ? await chromium.connectOverCDP(endpoint) : await chromium.launch(launchOptions);
    await use(browser);
    await browser.close();
  }, { scope: 'worker' }],
  context: async ({ browser, viewport }, use) => {
    const context = await browser.newContext({ viewport });
    await use(context);
    await context.close();
  },
});

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const scope = (process.env.EDU_LESSONS ?? 'all').trim() || 'all';
const catalog = fs.readFileSync(path.join(root, 'dist', 'catalog.jsonl'), 'utf8').split(/\r?\n/)
  .filter(l => l.trim() && !l.startsWith('#')).map(l => JSON.parse(l))
  .filter(e => scope === 'all' || scope.split(',').includes(e.id));

let published = new Set();
try {
  published = new Set(execFileSync('git', ['show', 'origin/master:catalog.jsonl'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    .split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')).map(l => JSON.parse(l).id));
} catch { /* 基準がなければ全部を新しい教材として扱う */ }

async function run(page, url, code) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  // Python の教材は、判定で print された内容を控える。
  await page.evaluate(() => {
    const real = window.runPython;
    window.__printed = [];
    if (real) window.runPython = (...a) => { const r = real(...a); window.__printed.push(r.printed); return r; };
  });
  let input = page.locator('#sql');
  if (await input.count() !== 1) input = page.locator('textarea');
  if (await input.count() !== 1) input = page.locator('input:not([type="checkbox"]):not([type="hidden"])').first();
  await input.fill(code);
  let button = page.locator('#run');
  if (await button.count() !== 1) button = page.getByRole('button', { name: /実行|検索|RUN/i }).first();
  await button.click();
  return page.evaluate(() => ({
    done: [...document.querySelectorAll('#tasks > li')].map(li => li.classList.contains('done')),
    printed: [...new Set(window.__printed)].filter(Boolean),
  }));
}

// 正解そのものが「決まった文字を print するだけ」なら、print で達成できて当然。
const literalOnly = code => code.split('\n').filter(l => l.trim())
  .every(l => /^print\(\s*(?:"[^"]*"|'[^']*'|-?[\d.]+)\s*\)$/.test(l.trim()));

for (const entry of catalog) {
  const specFile = path.join(root, 'lessons', entry.path, 'spec.yaml');
  const tasks = load(fs.readFileSync(specFile, 'utf8'))?.tasks;
  if (!Array.isArray(tasks)) continue;
  const typed = tasks.filter(t => t.type === 'value' || t.type === 'command');
  if (!typed.length) continue;
  const url = pathToFileURL(path.join(root, 'dist', entry.path, entry.file)).href;

  test(`review ${entry.id}: 正解が画面に出ていない`, async ({ page }) => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const flat = s => s.normalize('NFKC').replace(/\s+/g, ' ');
    const text = flat(await page.locator('body').innerText());
    for (const task of typed) {
      const shown = task.accept.find(a => String(a).trim().length >= 4 && text.includes(flat(String(a))));
      if (shown) console.log(`WARN  ${entry.id}: ${task.id} の正解 ${JSON.stringify(shown)} が解く前の画面にあります`);
    }
  });

  if (tasks.every(t => t.type === 'command')) {
    test(`review ${entry.id}: 使い回しと print の直書き`, async ({ page }) => {
      test.setTimeout(120_000);
      const found = [];
      for (const [i, task] of tasks.entries()) {
        const first = await run(page, url, task.accept[0]);
        first.done.forEach((done, j) => { if (done && j > i) found.push(`${task.id} の回答で ${tasks[j].id} も達成`); });
        // 「用意されたコードを実行する」問は、print で達成できてよい。
        const starter = task.starter_code ?? task.starter;
        if (literalOnly(task.accept[0]) || starter?.trim() === String(task.accept[0]).trim()) continue;
        for (const printed of first.printed) {
          const cheat = printed.replace(/\n$/, '').split('\n').map(l => `print(${JSON.stringify(l)})`).join('\n');
          if ((await run(page, url, cheat)).done[i]) { found.push(`${task.id} は出力を print するだけで達成`); break; }
        }
      }
      if (published.has(entry.id)) found.forEach(f => console.log(`WARN  ${entry.id}: ${f}`));
      else expect(found, entry.id).toEqual([]);
    });
  }
}
