// Browser tests for the built top page (dist/index.html) and course pages
// (dist/courses/<id>/index.html). Run `npm run build` first.
//
// The built pages embed the catalog/tracks/courses data, so they must list
// every lesson over file:// (offline) as well as over HTTP. These tests also
// cover the track filter buttons and search (the visible count changes),
// the 375px no-overflow rule, console errors, and the zip downloads whose
// entry counts must match the catalog.
//
// Browser selection mirrors tests/browser.spec.mjs: PW_CDP_ENDPOINT connects
// to an already-running Chromium over CDP, otherwise the bundled Chromium
// is launched. Every test gets a fresh context closed afterwards.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, test as baseTest } from '@playwright/test';

const test = baseTest.extend({
  browser: [async ({ launchOptions }, use) => {
    const endpoint = process.env.PW_CDP_ENDPOINT;
    let browser;
    if (endpoint) {
      try {
        browser = await chromium.connectOverCDP(endpoint);
      } catch (e) {
        throw new Error(
          `PW_CDP_ENDPOINT=${endpoint} に接続できません: ${e?.message ?? String(e)}`,
          { cause: e },
        );
      }
    } else {
      browser = await chromium.launch(launchOptions);
    }
    await use(browser);
    await browser.close();
  }, { scope: 'worker' }],
  context: async ({ browser, viewport }, use) => {
    const context = await browser.newContext({ viewport });
    await use(context);
    await context.close();
  },
  page: async ({ context }, use) => {
    const page = await context.newPage();
    await use(page);
    await page.close();
  },
});

const rootDir = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(path.join(distDir, 'catalog.jsonl'))) {
  throw new Error('dist/catalog.jsonl がありません。先に `npm run build` を実行してください。');
}

function readCatalog(file) {
  return fs.readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .map(line => JSON.parse(line));
}

const catalog = readCatalog(path.join(distDir, 'catalog.jsonl'));
const tracks = JSON.parse(fs.readFileSync(path.join(distDir, 'tracks.json'), 'utf8')).tracks;
const courses = JSON.parse(fs.readFileSync(path.join(distDir, 'courses.json'), 'utf8')).courses;
const byId = new Map(catalog.map(item => [item.id, item]));

// Local HTTP server for dist/ (the "served over HTTP" half of the checks).
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jsonl': 'application/json; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.zip': 'application/zip',
};
let server;
let baseUrl;
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      let target = path.join(distDir, pathname);
      if (!target.startsWith(distDir)) { res.writeHead(403); res.end(); return; }
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      }
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'content-type': MIME[path.extname(target)] ?? 'application/octet-stream' });
      res.end(fs.readFileSync(target));
    } catch (e) {
      res.writeHead(500); res.end(String(e));
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
test.afterAll(async () => {
  await new Promise(resolve => server.close(resolve));
});

function trackErrors(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
  return errors;
}

async function expectNoHorizontalOverflow(page, label) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body?.scrollWidth ?? 0,
    ),
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, `${label}: 幅 ${innerWidth}px で横はみ出し (scrollWidth=${scrollWidth})`).toBeLessThanOrEqual(innerWidth);
}

function embeddedReferenceDate() {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const match = /<script id="embedded-data" type="application\/json">([\s\S]*?)<\/script>/.exec(html);
  if (!match) throw new Error('dist/index.html に埋め込みデータがありません');
  return JSON.parse(match[1]).referenceDate;
}

function expectedNewCount() {
  // Badge rule: updated within 14 days of the build date (embedded at build
  // time), limited to the last 8 such lessons in catalog order.
  const reference = embeddedReferenceDate();
  const day = value => Date.parse(value + 'T00:00:00Z') / 86400000;
  return catalog.filter(item => {
    const diff = day(reference) - day(item.updated);
    return diff >= 0 && diff <= 14;
  }).slice(-8).length;
}

function countInStatus(text) {
  const match = /(\d+)\s*本の教材を表示/.exec(text ?? '');
  return match ? Number(match[1]) : null;
}

const cards = page => page.locator('.card[data-id]');
const visibleCards = page => page.locator('.card[data-id]:visible');

async function openTopFile(page) {
  const errors = trackErrors(page);
  await page.goto(pathToFileURL(path.join(distDir, 'index.html')).href, { waitUntil: 'domcontentloaded' });
  await expect(cards(page)).toHaveCount(catalog.length);
  return errors;
}

test.describe('(top) file://', () => {
  test('埋め込みデータで全教材の一覧・コース・ダウンロードリンクが出てエラーがない', async ({ page }) => {
    const errors = await openTopFile(page);
    expect(await page.locator('[role="status"]').count(), 'role="status" は 1 か所').toBe(1);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(catalog.length);
    const badgeCount = await page.locator('.badge').count();
    expect(badgeCount, '新着・更新バッジは最大8本').toBeLessThanOrEqual(8);
    expect(badgeCount, '新着・更新バッジの件数').toBe(expectedNewCount());

    const courseHrefs = await page.locator('#course-links a').evaluateAll(els => els.map(el => el.getAttribute('href')));
    expect(courseHrefs).toEqual(courses.map(course => `courses/${course.id}/`));

    const startHrefs = await page.locator('#start-box a').evaluateAll(els => els.map(el => el.getAttribute('href')));
    expect(startHrefs.length).toBeGreaterThan(0);
    for (const href of startHrefs) expect(courseHrefs, '「ここから」の行き先').toContain(href);

    const downloadHrefs = await page.locator('#download-box a').evaluateAll(els => els.map(el => el.getAttribute('href')));
    expect(downloadHrefs).toContain('downloads/edu-sim-all.zip');
    for (const track of tracks) expect(downloadHrefs).toContain(`downloads/${track.id}.zip`);
    await expect(page.locator('#download-links a:visible')).toHaveCount(1);
    expect(await page.locator('#track-downloads').evaluate(el => el.open), '分野ごとのzipは初期は閉じる').toBe(false);
    await expect(page.locator('#track-download-links a')).toHaveCount(tracks.length);

    const sample = page.locator('.card[data-id="sec-acl"]');
    await expect(sample.locator('.tag')).toHaveText(byId.get('sec-acl').tag);
    expect(await sample.locator('.track-badge').count(), 'カードに track 名は重ねて出さない').toBe(0);
    await expect(sample).toContainText('レベル 2');
    await expect(sample).toContainText('問題 8問');
    await expect(sample).toContainText('目安 20分');
    await expect(sample.locator('.prereq a')).toHaveText([byId.get('subnet').title, byId.get('cisco-router').title]);

    await expectNoHorizontalOverflow(page, '(top)');
    expect(errors, '(top): コンソールエラーがありました').toEqual([]);
  });

  test('h1 と title が edu-sim — IT・AI 学習シミュレータ', async ({ page }) => {
    const errors = await openTopFile(page);
    await expect(page.locator('h1')).toHaveText('edu-sim — IT・AI 学習シミュレータ');
    expect(await page.title()).toBe('edu-sim — IT・AI 学習シミュレータ');
    const notFound = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');
    expect(notFound).toContain('>トップページ（edu-sim — IT・AI 学習シミュレータ）に戻る<');
    expect(errors, '(top): コンソールエラーがありました').toEqual([]);
  });

  test('見出しの折りたたみボタンで分野を開閉できる', async ({ page }) => {
    const errors = await openTopFile(page);
    const section = page.locator('section.sec[data-track="fe"]');
    const toggle = section.locator('.sec-toggle');
    await expect(toggle.locator('.chev')).toHaveText('');
    await expect(toggle.locator('.chev')).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(section.locator('.grid')).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(section.locator('.grid')).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(section.locator('.grid')).toBeHidden();
    expect(errors, '(top): コンソールエラーがありました').toEqual([]);
  });
});

test.describe('(top) HTTP', () => {
  test('HTTP でも全教材の一覧が出てエラーがない', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded' });
    await expect(cards(page)).toHaveCount(catalog.length);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(catalog.length);
    await expectNoHorizontalOverflow(page, '(top http)');
    expect(errors, '(top http): コンソールエラーがありました').toEqual([]);
  });
});

test.describe('(top) 絞り込みと検索', () => {
  test('分野ボタン（複数選択）で件数が変わる', async ({ page }) => {
    const errors = await openTopFile(page);
    const feCount = catalog.filter(item => item.track === 'fe').length;
    const networkCount = catalog.filter(item => item.track === 'network').length;
    const feButton = page.locator('button.filter-btn[data-track="fe"]');
    const networkButton = page.locator('button.filter-btn[data-track="network"]');
    await expect(feButton).toHaveAttribute('aria-pressed', 'false');

    await feButton.focus();
    await page.keyboard.press('Enter');
    await expect(feButton).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleCards(page)).toHaveCount(feCount);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(feCount);

    await networkButton.click();
    await expect(networkButton).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleCards(page)).toHaveCount(feCount + networkCount);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(feCount + networkCount);

    await feButton.click();
    await networkButton.click();
    await expect(feButton).toHaveAttribute('aria-pressed', 'false');
    // 絞り込みを外すと初期状態（折りたたみ）に戻る
    await expect(visibleCards(page)).toHaveCount(0);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(catalog.length);
    expect(errors, '(top): コンソールエラーがありました').toEqual([]);
  });

  test('検索で件数が変わる', async ({ page }) => {
    const errors = await openTopFile(page);
    await page.locator('#search').fill('ACLの評価');
    await expect(visibleCards(page)).toHaveCount(1);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(1);
    expect(await visibleCards(page).first().getAttribute('data-id')).toBe('sec-acl');

    await page.locator('#search').fill('存在しない教材タイトルzz');
    await expect(visibleCards(page)).toHaveCount(0);
    expect(countInStatus(await page.locator('#count').textContent())).toBe(0);
    await expect(page.locator('#empty')).toBeVisible();

    await page.locator('#search').fill('');
    // 検索を空にすると初期状態（折りたたみ）に戻る
    await expect(visibleCards(page)).toHaveCount(0);
    expect(errors, '(top): コンソールエラーがありました').toEqual([]);
  });
});

for (const course of courses) {
  test.describe(`course ${course.id}`, () => {
    test('file:// でコースの教材が順番に並び前提も出てエラーがない', async ({ page }) => {
      const errors = trackErrors(page);
      const url = pathToFileURL(path.join(distDir, 'courses', course.id, 'index.html')).href;
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const lessons = page.locator('ol.lessons > li');
      await expect(lessons).toHaveCount(course.lessons.length);
      const titles = await page.locator('ol.lessons > li h2 a').allTextContents();
      expect(titles).toEqual(course.lessons.map(id => byId.get(id).title));
      await expect(page.locator('a.back')).toHaveText('トップページ（edu-sim — IT・AI 学習シミュレータ）に戻る');
      const withPrereq = page.locator('ol.lessons > li .prereq a');
      expect(await withPrereq.count()).toBeGreaterThan(0);
      await expectNoHorizontalOverflow(page, `course ${course.id}`);
      expect(errors, `course ${course.id}: コンソールエラーがありました`).toEqual([]);
    });
  });
}

test.describe('course HTTP', () => {
  test('HTTP でもコースが出てエラーがない', async ({ page }) => {
    const errors = trackErrors(page);
    const first = courses[0];
    await page.goto(`${baseUrl}/courses/${first.id}/`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('ol.lessons > li')).toHaveCount(first.lessons.length);
    await expectNoHorizontalOverflow(page, `course ${first.id} http`);
    expect(errors, `course ${first.id} http: コンソールエラーがありました`).toEqual([]);
  });
});

// Read a zip's central directory (the build writes stored entries only).
function zipEntryNames(file) {
  const buf = fs.readFileSync(file);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error(`${file}: 終端レコードが見つかりません`);
  const count = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  const names = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) throw new Error(`${file}: 中央ディレクトリの署名が違います`);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    names.push(buf.toString('utf8', offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

test.describe('downloads', () => {
  test('zip の中身の件数がカタログと一致する', async () => {
    const allNames = zipEntryNames(path.join(distDir, 'downloads', 'edu-sim-all.zip'));
    expect(allNames.length).toBe(catalog.length);
    expect([...allNames].sort()).toEqual(catalog.map(item => `${item.id}.html`).sort());
    for (const track of tracks) {
      const names = zipEntryNames(path.join(distDir, 'downloads', `${track.id}.zip`));
      const expected = catalog.filter(item => item.track === track.id).map(item => `${item.id}.html`);
      expect([...names].sort(), `downloads/${track.id}.zip`).toEqual([...expected].sort());
    }
  });
});
