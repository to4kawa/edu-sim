#!/usr/bin/env node
// Export lessons for an independent answer review.
//   node scripts/review-export.mjs <out-dir> <id>...
// Writes <out>/<id>/question.md (what a learner sees, without answers or
// explanations) and <out>/.keys/<id>.md (answers and explanations).
import { chromium } from '@playwright/test';
import { load } from 'js-yaml';
import fs from 'node:fs';
import path from 'node:path';

const [out, ...ids] = process.argv.slice(2);
if (!out || !ids.length) { console.error('usage: review-export.mjs <out-dir> <id>...'); process.exit(1); }
fs.mkdirSync(path.join(out, '.keys'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
for (const id of ids) {
  const spec = load(fs.readFileSync(`lessons/${id}/spec.yaml`, 'utf8'));
  await page.goto('file://' + path.resolve(`lessons/${id}/index.html`));
  // Closed <details> (answers, hints) are not part of innerText.
  const screen = await page.evaluate(() => {
    document.querySelectorAll('details[open]').forEach(d => {
      if (/答|解説|ヒント/.test(d.querySelector('summary')?.textContent ?? '')) d.open = false;
    });
    return document.body.innerText;
  });
  const tasks = spec.tasks.map(t => {
    const q = { id: t.id, type: t.type, prompt: t.prompt };
    if (t.type === 'choice') Object.assign(q, { multiple: t.multiple, choices: t.choices.map(c => ({ key: c.key, text: c.text })) });
    if (t.type === 'scenario') q.steps = t.steps.map(s => ({ id: s.id, text: s.text, options: s.options.map(o => ({ id: o.id, text: o.text, next: o.next })) }));
    if (t.type === 'label') Object.assign(q, { categories: t.categories.map(c => ({ id: c.id, text: c.text })), items: t.items.map(c => ({ id: c.id, text: c.text })) });
    if (t.type === 'order') Object.assign(q, { items: t.initial.map(id => ({ id, text: t.items.find(c => c.id === id).text })) });
    return q;
  });
  fs.mkdirSync(path.join(out, id), { recursive: true });
  fs.writeFileSync(path.join(out, id, 'question.md'), `# ${spec.title}\n\n## 画面に出ている内容\n\n${screen}\n\n## 問題\n\n\`\`\`json\n${JSON.stringify(tasks, null, 1)}\n\`\`\`\n`);
  fs.writeFileSync(path.join(out, '.keys', id + '.md'), fs.readFileSync(`lessons/${id}/spec.yaml`, 'utf8'));
}
await browser.close();
console.log(`exported ${ids.length}`);
