// Browser tests for the built site in dist/ (run `npm run build` first).
//
// Every catalog lesson is opened via file://, which is how a downloaded
// single HTML file is used: no server and no network. Non-file requests
// are blocked and recorded, so any external dependency fails the test.
//
// For every lesson: no console errors / page errors, and no horizontal
// overflow at 375px width.
//
// For non-legacy lessons (common-spec.yaml scope.legacy.lessons keeps the
// pre-existing lessons out of task checks) the tasks in spec.yaml are
// exercised in the browser:
//   - value:   each accept must show "○ 正解" in that task's own verdict
//              area, each reject must show "✕ 不正解" there.
//   - command: each accept must mark that task "○ 達成", each reject must
//              NOT mark that task. (A reject result can still match a
//              different task's expected result and achieve that other
//              task; command grading in these lessons is by execution
//              result, so only the target task is asserted.)
//   - choice:  each accept selection must show "○ 正解" in the task's
//              data-result element, each reject selection "✕ 不正解".
//              The task is operated via common-spec.yaml's dom promise:
//              [data-task="<id>"] container, [data-choice="<key>"] controls
//              and its 「回答」 button.
//   - scenario: each accept path (option ids joined by ">") must end with
//              "○ 達成" in data-result, each reject path with "✕ 未達成".
//              Options are the [data-option="<id>"] buttons in data-task.
//   - record_contract (common-spec.yaml): after an accept, the task's
//              #tasks > li must carry class "done" (and not "done-after"
//              when answered without peeking); after a reject it must not
//              carry "done". One extra test per lesson peeks at the first
//              task's answer first, then answers accept and expects both
//              "done" and "done-after", and expects reset to clear both
//              from every li.
//
// Lesson DOMs differ (verdict element is .msg in most value lessons but
// .verdict in fe-availability; inputs/buttons are generated per lesson),
// so the helpers below locate the task card generically: the nearest
// ancestor of the nth answer input that contains both a 「回答」 button
// and a verdict element. Command lessons locate their single query input
// (#sql in fe-sql, else a lone textarea/text input) and run button
// (#run, else a 実行/検索 button), and read the task mark from the
// #tasks list item (.mark / .st / .tstate).
//
// Browser selection: by default Playwright launches its own Chromium
// (what CI does). When PW_CDP_ENDPOINT is set (e.g. a locally running
// Blood Browser at http://127.0.0.1:9222), the standard browser/context/
// page fixtures below are replaced so tests instead connect to that
// browser over CDP and no Chromium is launched. The test bodies are
// unchanged. Every test still gets a fresh context (with the configured
// viewport, 375px in playwright.config.mjs) which is closed afterwards;
// the connected browser's own pre-existing contexts/tabs are never used
// or closed, and closing the worker's browser only disconnects the CDP
// session. Worker count and viewport from the config apply in both modes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { load as parseYaml } from 'js-yaml';
import { chromium, expect, test as baseTest } from '@playwright/test';

const test = baseTest.extend({
  // Worker-scoped: one browser (launched or CDP-connected) per worker.
  browser: [async ({ launchOptions }, use) => {
    const endpoint = process.env.PW_CDP_ENDPOINT;
    let browser;
    if (endpoint) {
      try {
        browser = await chromium.connectOverCDP(endpoint);
      } catch (e) {
        throw new Error(
          `PW_CDP_ENDPOINT=${endpoint} に接続できません`
          + '（Blood Browser などの Chromium がその CDP エンドポイントで起動しているか確認してください）: '
          + (e?.message ?? String(e)),
          { cause: e },
        );
      }
    } else {
      browser = await chromium.launch(launchOptions);
    }
    await use(browser);
    // For a launched browser this closes it; for a CDP connection it only
    // disconnects the session -- the remote browser keeps running.
    await browser.close();
  }, { scope: 'worker' }],
  // Test-scoped: a fresh context per test, closed after the test. The
  // remote browser's pre-existing (default) context is never reused.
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
// Lesson sources (spec.yaml) live under lessons/<id>/; the built site
// under dist/ keeps the published <id>/ layout, so lessonUrl is unchanged.
const LESSONS_DIR = 'lessons';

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

const fullCatalog = readCatalog(path.join(distDir, 'catalog.jsonl'));
// EDU_LESSONS (from scripts/changed-lessons.mjs) limits the lesson tests:
// unset or "all" = every lesson, "none" = no lesson, else a list of ids.
const scope = (process.env.EDU_LESSONS ?? 'all').trim() || 'all';
const scopeIds = scope === 'all' || scope === 'none' ? [] : scope.split(',').map(id => id.trim());
for (const id of scopeIds) {
  if (!fullCatalog.some(entry => entry.id === id)) throw new Error(`EDU_LESSONS: catalog にない id です: ${id}`);
}
const catalog = scope === 'all' ? fullCatalog : fullCatalog.filter(entry => scopeIds.includes(entry.id));
const commonSpec = parseYaml(fs.readFileSync(path.join(rootDir, 'common-spec.yaml'), 'utf8'));
const legacyLessons = new Set(commonSpec?.scope?.legacy?.lessons ?? []);

// Lessons whose index.html contains no "done-after" string at all (old
// lessons predating the record contract's done-after class). In the peek
// test below only the done-after expectation is waived for these ids;
// "done" and the reset behaviour are still asserted. This is a snapshot
// list of pre-existing lessons: do NOT add new lessons to it -- new
// lessons must implement done-after.
// 新しい教材は一覧に足さないこと。
const NO_DONE_AFTER_LESSONS = new Set([
  'cisco-router', 'wireshark', 'splunk', 'windows-eventlog', 'fe-sql',
  'intro-spreadsheet', 'intro-csv', 'data-csv-select', 'data-aggregate',
  'py-pandas-filter', 'sec-acl', 'sec-log-correlation', 'py-pandas-groupby',
  'cloud-cli-sandbox', 'agent-log-triage', 'ap-txn-lock', 'agent-policy',
  'net-routing', 'net-vlan', 'net-dns', 'cloud-healthcheck', 'data-join',
  'pro-ops-automation', 'py-pandas-clean', 'net-dhcp-nat', 'sec-web-log',
  'cloud-iam-policy', 'net-tcp-session', 'sec-mail-log', 'cloud-network',
  'data-time-series', 'net-bgp-path', 'cloud-k8s-basics', 'py-pandas-window',
  'net-tls-handshake', 'net-http-request', 'net-ndp', 'cloud-logging-basics',
  'net-lb-algorithm', 'cloud-tag-policy', 'fe-sql-setops', 'net-ospf-area',
  'net-snmp-monitor', 'net-multicast', 'net-switching-fdb', 'cloud-event-driven',
  'py-pandas-reshape', 'data-text-count', 'sec-secure-baseline', 'soc-sigma-rules',
  'soc-hunting-query', 'ir-disk-image', 'ir-network-forensic', 'vuln-lab-web-sqli-lab',
  'vuln-lab-xss-lab', 'appsec-secret-management', 'cloudsec-workload-protection',
  'db-index-tuning', 'sw-cicd-pipeline', 'mlops-model-registry',
]);

function lessonUrl(entry) {
  return pathToFileURL(path.join(distDir, entry.path, entry.file)).href;
}

function readSpec(entry) {
  const specPath = path.join(rootDir, LESSONS_DIR, entry.path, 'spec.yaml');
  const specLabel = `${LESSONS_DIR}/${entry.path}spec.yaml`;
  const spec = parseYaml(fs.readFileSync(specPath, 'utf8'));
  if (!Array.isArray(spec?.tasks) || spec.tasks.length === 0) {
    throw new Error(`${specLabel} に tasks がありません`);
  }
  for (const task of spec.tasks) {
    if (!['value', 'command', 'choice', 'scenario', 'order', 'label'].includes(task.type)) {
      throw new Error(`${specLabel} task ${task.id}: type が value/command/choice/scenario/order/label ではありません: ${JSON.stringify(task.type)}`);
    }
    for (const key of ['accept', 'reject']) {
      if (!Array.isArray(task[key]) || task[key].length === 0) {
        throw new Error(`${specLabel} task ${task.id}: ${key} が空です`);
      }
    }
    if (task.type === 'choice') {
      if (!Array.isArray(task.choices) || task.choices.length < 2
        || !task.choices.every(c => c && typeof c.key === 'string' && typeof c.text === 'string')) {
        throw new Error(`${specLabel} task ${task.id}: choices が不正です`);
      }
      if (typeof task.multiple !== 'boolean') {
        throw new Error(`${specLabel} task ${task.id}: multiple が真偽ではありません`);
      }
    } else if (task.type === 'scenario') {
      if (!Array.isArray(task.steps) || task.steps.length === 0
        || !Array.isArray(task.required) || !Array.isArray(task.forbidden)) {
        throw new Error(`${specLabel} task ${task.id}: steps / required / forbidden が不正です`);
      }
    } else if (task.type === 'label') {
      if (!Array.isArray(task.categories) || task.categories.length < 2
        || !task.categories.every(c => c && typeof c.id === 'string' && typeof c.text === 'string')
        || !Array.isArray(task.items) || task.items.length < 2
        || !task.items.every(c => c && typeof c.id === 'string' && typeof c.text === 'string')) {
        throw new Error(`${specLabel} task ${task.id}: categories / items が不正です`);
      }
    } else if (task.type === 'order') {
      if (!Array.isArray(task.items) || task.items.length < 2
        || !task.items.every(c => c && typeof c.id === 'string' && typeof c.text === 'string')
        || !Array.isArray(task.initial)) {
        throw new Error(`${specLabel} task ${task.id}: items / initial が不正です`);
      }
    }
  }
  return spec;
}

// Collect console errors and uncaught exceptions, and block/record any
// non-file request so the offline (file://) run cannot use the network.
async function openOffline(page, url) {
  const errors = [];
  const external = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
  await page.route('**/*', route => {
    const target = route.request().url();
    if (target.startsWith('file:')) return route.continue();
    external.push(target);
    return route.abort();
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return { errors, external };
}

function expectClean({ errors, external }, entry) {
  expect(external, `${entry.id}: file:// 以外へのリクエストがありました`).toEqual([]);
  expect(errors, `${entry.id}: コンソールエラーがありました`).toEqual([]);
}

async function expectNoHorizontalOverflow(page, entry) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body?.scrollWidth ?? 0,
    ),
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, `${entry.id}: 幅 ${innerWidth}px で横はみ出し (scrollWidth=${scrollWidth})`).toBeLessThanOrEqual(innerWidth);
}

// Nearest ancestor containing both a 「回答」 button and a verdict element
// (.msg in most lessons, .verdict in fe-availability).
const VALUE_CARD_XPATH = 'xpath=ancestor::*['
  + './/button[normalize-space(.)="回答"]'
  + ' and .//*[contains(concat(" ",normalize-space(@class)," ")," msg ")'
  + ' or contains(concat(" ",normalize-space(@class)," ")," verdict ")]'
  + '][1]';

async function answerValueTask(page, taskIndex, answer) {
  const inputs = page.locator('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"])');
  const input = inputs.nth(taskIndex);
  const card = input.locator(VALUE_CARD_XPATH);
  expect(await card.count(), `task #${taskIndex + 1}: 「回答」ボタンと判定欄を持つカードが見つかりません`).toBe(1);
  await input.fill(answer);
  await card.getByRole('button', { name: '回答', exact: true }).click();
  const verdict = card.locator('.msg, .verdict');
  expect(await verdict.count(), `task #${taskIndex + 1}: .msg/.verdict 判定欄が 1 つではありません`).toBe(1);
  return verdict;
}

// choice / scenario tasks follow the dom promise in common-spec.yaml:
// the task container is [data-task="<id>"], choices are [data-choice] /
// [data-option] controls inside it, and the verdict is [data-result].
function taskCard(page, taskId) {
  return page.locator(`[data-task="${taskId}"]`);
}

async function answerChoiceTask(page, task, answer) {
  const card = taskCard(page, task.id);
  expect(await card.count(), `task ${task.id}: data-task の容器が 1 つではありません`).toBe(1);
  for (const key of answer.split(',').map(part => part.trim()).filter(Boolean)) {
    const choice = card.locator(`[data-choice="${key}"]`);
    expect(await choice.count(), `task ${task.id}: data-choice="${key}" が 1 つではありません`).toBe(1);
    await choice.click();
  }
  await card.getByRole('button', { name: '回答', exact: true }).click();
  const result = card.locator('[data-result]');
  expect(await result.count(), `task ${task.id}: data-result が 1 つではありません`).toBe(1);
  return result;
}

async function answerScenarioTask(page, task, path) {
  const card = taskCard(page, task.id);
  expect(await card.count(), `task ${task.id}: data-task の容器が 1 つではありません`).toBe(1);
  for (const optionId of path.split('>').map(part => part.trim()).filter(Boolean)) {
    const option = card.locator(`[data-option="${optionId}"]`);
    expect(await option.count(), `task ${task.id}: data-option="${optionId}" が 1 つではありません`).toBe(1);
    await option.click();
  }
  const result = card.locator('[data-result]');
  expect(await result.count(), `task ${task.id}: data-result が 1 つではありません`).toBe(1);
  return result;
}

async function answerOrderTask(page, task, answer) {
  const card = taskCard(page, task.id);
  expect(await card.count(), `task ${task.id}: data-task の容器が 1 つではありません`).toBe(1);
  const target = answer.split('>').map(part => part.trim()).filter(Boolean);
  const readOrder = async () => card.locator('[data-item]').evaluateAll(els => els.map(el => el.dataset.item));
  for (let pos = 0; pos < target.length; pos++) {
    let guard = target.length + 2;
    while (guard-- > 0) {
      const current = await readOrder();
      if (current[pos] === target[pos]) break;
      const itemEl = card.locator(`[data-item="${target[pos]}"]`);
      expect(await itemEl.count(), `task ${task.id}: data-item="${target[pos]}" が 1 つではありません`).toBe(1);
      await itemEl.locator('[data-move="up"]').click();
    }
    expect((await readOrder())[pos], `task ${task.id}: ${pos + 1}番目を ${target[pos]} にできませんでした`).toBe(target[pos]);
  }
  await card.getByRole('button', { name: '回答', exact: true }).click();
  const result = card.locator('[data-result]');
  expect(await result.count(), `task ${task.id}: data-result が 1 つではありません`).toBe(1);
  return result;
}

async function answerLabelTask(page, task, answer) {
  const card = taskCard(page, task.id);
  expect(await card.count(), `task ${task.id}: data-task の容器が 1 つではありません`).toBe(1);
  for (const part of answer.split(',').map(p => p.trim()).filter(Boolean)) {
    const eq = part.indexOf('=');
    const itemId = part.slice(0, eq);
    const categoryId = part.slice(eq + 1);
    const radio = card.locator(`[data-item="${itemId}"] [data-category="${categoryId}"]`);
    expect(await radio.count(), `task ${task.id}: data-item="${itemId}" の data-category="${categoryId}" が 1 つではありません`).toBe(1);
    await radio.click();
  }
  await card.getByRole('button', { name: '回答', exact: true }).click();
  const result = card.locator('[data-result]');
  expect(await result.count(), `task ${task.id}: data-result が 1 つではありません`).toBe(1);
  return result;
}

// The single query box + run button of a command lesson. fe-sql uses
// #sql / #run; fall back to a lone textarea/text input and a 実行/検索 button.
async function commandControls(page) {
  let input = page.locator('#sql');
  if (await input.count() !== 1) {
    const textarea = page.locator('textarea');
    if (await textarea.count() === 1) {
      input = textarea;
    } else {
      const textInputs = page.locator('input:not([type="checkbox"]):not([type="hidden"])');
      expect(await textInputs.count(), 'command 教材の入力欄が 1 つに定まりません').toBe(1);
      input = textInputs;
    }
  }
  let run = page.locator('#run');
  if (await run.count() !== 1) {
    run = page.getByRole('button', { name: /実行|検索|RUN/i }).first();
  }
  return { input, run };
}

async function taskMark(page, taskIndex, taskCount) {
  const items = page.locator('#tasks > li');
  expect(await items.count(), '#tasks > li の数が spec.yaml の tasks 数と一致しません').toBe(taskCount);
  const li = items.nth(taskIndex);
  const marks = li.locator('.mark, .st, .tstate, [class*="state"]');
  return (await marks.count()) >= 1 ? marks.first() : li;
}

// record_contract: the nth #tasks > li carries class "done" after an
// accept (and not "done-after" when answered without peeking first), and
// does not carry "done" after a reject.
async function expectRecorded(page, taskIndex, taskCount, achieved) {
  const items = page.locator('#tasks > li');
  expect(await items.count(), '#tasks > li の数が spec.yaml の tasks 数と一致しません').toBe(taskCount);
  const li = items.nth(taskIndex);
  const hasClass = cls => li.evaluate((el, c) => el.classList.contains(c), cls);
  if (achieved) {
    await expect.poll(() => hasClass('done'), { message: `task #${taskIndex + 1}: accept 後に #tasks > li に done が付きません` }).toBe(true);
    await expect.poll(() => hasClass('done-after'), { message: `task #${taskIndex + 1}: 解答を見ずに accept したのに done-after が付いています` }).toBe(false);
  } else {
    await expect.poll(() => hasClass('done'), { message: `task #${taskIndex + 1}: reject なのに #tasks > li に done が付いています` }).toBe(false);
  }
}

// Click the first task's 「解答を見る」 button, wherever the lesson puts
// it: in the task card for value/choice/scenario lessons, in the first
// #tasks li (or as the first such button) for command lessons.
async function peekFirstTask(page, firstTask) {
  if (firstTask.type === 'value') {
    const inputs = page.locator('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"])');
    const card = inputs.nth(0).locator(VALUE_CARD_XPATH);
    expect(await card.count(), 'task #1: 「回答」ボタンと判定欄を持つカードが見つかりません').toBe(1);
    await card.getByRole('button', { name: '解答を見る', exact: true }).click();
  } else if (firstTask.type === 'choice' || firstTask.type === 'scenario' || firstTask.type === 'order' || firstTask.type === 'label') {
    const card = taskCard(page, firstTask.id);
    expect(await card.count(), `task ${firstTask.id}: data-task の容器が 1 つではありません`).toBe(1);
    await card.getByRole('button', { name: '解答を見る', exact: true }).click();
  } else {
    const li = page.locator('#tasks > li').nth(0);
    let peek = li.getByRole('button', { name: '解答を見る', exact: true });
    if (await peek.count() !== 1) peek = page.getByRole('button', { name: '解答を見る', exact: true }).first();
    await peek.click();
  }
}

for (const entry of catalog) {
  const url = lessonUrl(entry);
  const isLegacy = legacyLessons.has(entry.id);

  test.describe(entry.id, () => {
    test('file:// で開きコンソールエラーなし・375px で横はみ出しなし', async ({ page }) => {
      const tracked = await openOffline(page, url);
      await expectNoHorizontalOverflow(page, entry);
      expectClean(tracked, entry);
    });

    if (isLegacy) return;

    let spec = null;
    let specError = null;
    try {
      spec = readSpec(entry);
    } catch (e) {
      specError = e;
    }
    if (specError) {
      test('spec.yaml の tasks を読めます', () => {
        throw specError;
      });
      return;
    }

    const inputsDescription = spec.tasks.map(t => t.type).join(', ');
    test(`spec.yaml の tasks (${spec.tasks.length}: ${inputsDescription})`, async ({ page }) => {
      const tracked = await openOffline(page, url);
      if (spec.tasks.some(t => t.type === 'value')) {
        const count = await page.locator('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"])').count();
        const valueCount = spec.tasks.filter(t => t.type === 'value').length;
        expect(count, '回答入力欄の数が value 型タスクの数と一致しません').toBe(valueCount);
        // 入力例 (placeholder) が正解そのものだと、解く前に答えが見える。
        const norm = v => String(v).normalize('NFKC').replace(/^\s*例\s*[:：]?\s*/, '').replace(/[\s,]/g, '').toLowerCase();
        for (const task of spec.tasks.filter(t => t.type === 'value')) {
          const field = page.locator(`[data-task="${task.id}"] input, [data-task="${task.id}"] textarea`).first();
          if (!await field.count()) continue;
          const example = norm(await field.getAttribute('placeholder') ?? '');
          if (example) expect(task.accept.map(norm), `${task.id} の入力例が正解と同じです`).not.toContain(example);
        }
      }
      expectClean(tracked, entry);
    });

    spec.tasks.forEach((task, taskIndex) => {
      for (const kind of ['accept', 'reject']) {
        task[kind].forEach(answer => {
          test(`${task.type} ${task.id} ${kind}: ${JSON.stringify(answer)}`, async ({ page }) => {
            const tracked = await openOffline(page, url);
            if (task.type === 'value') {
              const valueOrdinal = spec.tasks.slice(0, taskIndex).filter(t => t.type === 'value').length;
              const verdict = await answerValueTask(page, valueOrdinal, answer);
              if (kind === 'accept') {
                await expect(verdict).toContainText('○ 正解');
                await expect(verdict).not.toContainText('✕ 不正解');
              } else {
                await expect(verdict).toContainText('✕ 不正解');
                await expect(verdict).not.toContainText('○ 正解');
              }
            } else if (task.type === 'choice') {
              const result = await answerChoiceTask(page, task, answer);
              if (kind === 'accept') {
                await expect(result).toContainText('○ 正解');
                await expect(result).not.toContainText('✕ 不正解');
              } else {
                await expect(result).toContainText('✕ 不正解');
                await expect(result).not.toContainText('○ 正解');
              }
            } else if (task.type === 'scenario') {
              const result = await answerScenarioTask(page, task, answer);
              if (kind === 'accept') {
                await expect(result).toContainText('○ 達成');
                await expect(result).not.toContainText('未達成');
              } else {
                await expect(result).toContainText('✕ 未達成');
                await expect(result).not.toContainText('○ 達成');
              }
            } else if (task.type === 'label') {
              const result = await answerLabelTask(page, task, answer);
              if (kind === 'accept') {
                await expect(result).toContainText('○ 正解');
                await expect(result).not.toContainText('✕ 不正解');
              } else {
                await expect(result).toContainText('✕ 不正解');
                await expect(result).not.toContainText('○ 正解');
              }
            } else if (task.type === 'order') {
              const result = await answerOrderTask(page, task, answer);
              if (kind === 'accept') {
                await expect(result).toContainText('○ 正解');
                await expect(result).not.toContainText('✕ 不正解');
              } else {
                await expect(result).toContainText('✕ 不正解');
                await expect(result).not.toContainText('○ 正解');
              }
            } else {
              const { input, run } = await commandControls(page);
              await input.fill(answer);
              await run.click();
              // The run must have produced a status message before the
              // (negative) mark assertion below is meaningful.
              const status = page.locator('[role="status"]').first();
              await expect.poll(async () => ((await status.textContent()) ?? '').trim().length)
                .toBeGreaterThan(0);
              const mark = await taskMark(page, taskIndex, spec.tasks.length);
              if (kind === 'accept') {
                await expect(mark).toContainText('○ 達成');
              } else {
                await expect(mark).not.toContainText('○ 達成');
              }
            }
            await expectRecorded(page, taskIndex, spec.tasks.length, kind === 'accept');
            expectClean(tracked, entry);
          });
        });
      }
    });

    const orderTask = spec.tasks.find(t => t.type === 'order');
    if (orderTask) {
      test('order: 移動後のフォーカスと通知、端の無効表示、違う位置、判定の消去、リセット', async ({ page }) => {
        const tracked = await openOffline(page, url);
        const card = taskCard(page, orderTask.id);
        const items = card.locator('[data-item]');
        const order = () => items.evaluateAll(els => els.map(el => el.dataset.item));
        const move = (id, dir) => card.locator(`[data-item="${id}"] [data-move="${dir}"]`);
        const [a, b, ...rest] = orderTask.initial;
        await expect(items.first().locator('[data-move="up"]')).toHaveAttribute('aria-disabled', 'true');
        await expect(items.last().locator('[data-move="down"]')).toHaveAttribute('aria-disabled', 'true');

        await move(a, 'down').click();
        expect(await order()).toEqual([b, a, ...rest]);
        await expect(move(a, 'down')).toBeFocused();
        await expect(page.locator('#live')).toContainText('2番目に移動しました');
        // 端まで動かしても、フォーカスは同じボタンに残る。
        await move(a, 'up').click();
        await expect(move(a, 'up')).toBeFocused();
        await expect(move(a, 'up')).toHaveAttribute('aria-disabled', 'true');

        const result = await answerOrderTask(page, orderTask, orderTask.reject[0]);
        const expected = orderTask.accept[0].split('>');
        const wrong = orderTask.reject[0].split('>')
          .map((id, i) => (id === expected[i] ? null : `${i + 1}番目`)).filter(Boolean).join('、');
        await expect(card.locator('.whybox')).toContainText(`正しい順序と違う位置: ${wrong}。`);
        await expect(page.locator('#live')).toContainText(`正しい順序と違う位置: ${wrong}。`);

        await move((await order())[0], 'down').click();
        await expect(result).toHaveText('');
        await expect(card.locator('.whybox')).toHaveText('');

        await page.locator('#reset').click();
        expect(await order()).toEqual(orderTask.initial);
        expectClean(tracked, entry);
      });
    }

    const labelTask = spec.tasks.find(t => t.type === 'label');
    if (labelTask) {
      test('label: 未回答の通知、誤った項目だけの why、判定の消去、リセット', async ({ page }) => {
        const tracked = await openOffline(page, url);
        const card = taskCard(page, labelTask.id);
        const result = card.locator('[data-result]');
        const why = card.locator('.whybox p');
        const live = page.locator('#live');
        const answerButton = card.getByRole('button', { name: '回答', exact: true });
        const pairs = text => new Map(text.split(',').map(p => p.split('=')));
        const accept = pairs(labelTask.accept[0]);
        const reject = pairs(labelTask.reject[0]);
        const wrong = labelTask.items.filter(item => reject.get(item.id) !== accept.get(item.id));
        const right = labelTask.items.filter(item => reject.get(item.id) === accept.get(item.id));

        await answerButton.click();
        await expect(result).toContainText('未回答の項目があります');
        await expect(result).not.toContainText('正解');
        for (const item of labelTask.items) await expect(live).toContainText(item.text);

        await answerLabelTask(page, labelTask, labelTask.reject[0]);
        await expect(result).toContainText('✕ 不正解');
        await expect(live).toContainText('✕ 不正解');
        await expect(why).toHaveCount(wrong.length);
        for (const [i, item] of wrong.entries()) {
          await expect(why.nth(i)).toContainText(item.text);
          await expect(why.nth(i)).not.toContainText(labelTask.categories.find(c => c.id === accept.get(item.id)).text.split('（')[0]);
          await expect(live).toContainText(item.text);
        }
        for (const item of right) await expect(live).not.toContainText(item.text);

        const item = wrong[0];
        await card.locator(`[data-item="${item.id}"] [data-category="${accept.get(item.id)}"]`).click();
        await expect(result).toHaveText('');
        await expect(why).toHaveCount(0);
        await expect(live).toHaveText('');

        await page.locator('#reset').click();
        await expect(card.locator('input:checked')).toHaveCount(0);
        expectClean(tracked, entry);
      });
    }

    // record_contract, once per lesson: peek at the first task's answer,
    // then answer it correctly. The first #tasks > li must carry "done"
    // (and "done-after", unless the lesson is a pre-existing one without
    // done-after -- see NO_DONE_AFTER_LESSONS), and reset must clear both
    // classes from every li.
    const firstTask = spec.tasks[0];
    const waiveDoneAfter = NO_DONE_AFTER_LESSONS.has(entry.id);
    test(`record_contract: 解答を見てから accept で done${waiveDoneAfter ? '' : ' + done-after'}、リセットで外れる`, async ({ page }) => {
      const tracked = await openOffline(page, url);
      const answer = firstTask.accept[0];
      await peekFirstTask(page, firstTask);
      if (firstTask.type === 'value') {
        const verdict = await answerValueTask(page, 0, answer);
        await expect(verdict).toContainText('○ 正解');
      } else if (firstTask.type === 'choice') {
        const result = await answerChoiceTask(page, firstTask, answer);
        await expect(result).toContainText('○ 正解');
      } else if (firstTask.type === 'label') {
        const result = await answerLabelTask(page, firstTask, answer);
        await expect(result).toContainText('○ 正解');
      } else if (firstTask.type === 'order') {
        const result = await answerOrderTask(page, firstTask, answer);
        await expect(result).toContainText('○ 正解');
      } else if (firstTask.type === 'scenario') {
        const result = await answerScenarioTask(page, firstTask, answer);
        await expect(result).toContainText('○ 達成');
      } else {
        const { input, run } = await commandControls(page);
        await input.fill(answer);
        await run.click();
        const status = page.locator('[role="status"]').first();
        await expect.poll(async () => ((await status.textContent()) ?? '').trim().length)
          .toBeGreaterThan(0);
        const mark = await taskMark(page, 0, spec.tasks.length);
        await expect(mark).toContainText('○ 達成');
      }
      const firstLi = page.locator('#tasks > li').nth(0);
      const hasClass = cls => firstLi.evaluate((el, c) => el.classList.contains(c), cls);
      await expect.poll(() => hasClass('done'), { message: '解答を見てから accept したのに先頭の li に done が付きません' }).toBe(true);
      if (!waiveDoneAfter) {
        await expect.poll(() => hasClass('done-after'), { message: '解答を見てから accept したのに先頭の li に done-after が付きません' }).toBe(true);
      }
      let reset = page.locator('#reset');
      if (await reset.count() !== 1) reset = page.getByRole('button', { name: 'リセット', exact: true }).first();
      await reset.click();
      await expect.poll(async () => page.evaluate(() =>
        [...document.querySelectorAll('#tasks > li')]
          .filter(el => el.classList.contains('done') || el.classList.contains('done-after')).length),
      { message: 'リセット後も done / done-after が付いた li が残っています' }).toBe(0);
      expectClean(tracked, entry);
    });
  });
}

// The top page fetches catalog.jsonl, which browsers refuse on file://
// (see CONTRIBUTING.md: serve the top page over HTTP). Its lessons are the
// file://-openable part, tested above; here only the layout at 375px and
// freedom from uncaught exceptions are checked on file://.
test.describe('(top)', () => {
  test('dist/index.html: 375px で横はみ出しなし', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    await page.goto(pathToFileURL(path.join(distDir, 'index.html')).href, { waitUntil: 'domcontentloaded' });
    await expectNoHorizontalOverflow(page, { id: '(top)' });
    expect(pageErrors, '(top): 未捕捉の例外がありました').toEqual([]);
  });
});
