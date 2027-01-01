#!/usr/bin/env node
// 解き直しの一部を機械で確かめる(spec.yaml だけで分かるもの)。画面を使う検査は tests/review.spec.mjs。
//   node scripts/check-review.mjs [--all | id1,id2,...]   引数なしは origin/master から変えた教材
//   error: 新しい教材がどのコースにもない / 新しい value 型教材で前の問の答えが後の問の正解になる
//   warn : 公開済み教材の同じ重なり(たまたま同じ数のことが多い) / choice の正解だけが目立って長い
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const jsonl = text => text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => JSON.parse(l));
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });

const scope = process.argv[2] === '--all' ? 'all'
  : process.argv[2] ?? execFileSync('node', ['scripts/changed-lessons.mjs'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const catalog = jsonl(read('catalog.jsonl'));
const targets = scope === 'all' ? catalog : catalog.filter(e => scope.split(',').includes(e.id));
let before = null;
try { before = new Set(jsonl(git('show', 'origin/master:catalog.jsonl')).map(e => e.id)); } catch { /* 基準がなければコースは全教材を見る */ }
const inCourse = new Set(JSON.parse(read('site/courses.json')).courses.flatMap(c => c.lessons));

const errors = [], warns = [];
const norm = v => String(v).normalize('NFKC').replace(/[\s,]/g, '').toLowerCase();
for (const entry of targets) {
  if (!inCourse.has(entry.id) && !before?.has(entry.id)) errors.push(`${entry.id}: site/courses.json のどのコースにもありません`);
  const tasks = load(read(`lessons/${entry.path}spec.yaml`))?.tasks ?? [];
  tasks.forEach((task, i) => {
    if (task.type === 'value') {
      const hit = tasks.slice(0, i).find(p => p.type === 'value' && task.accept.map(norm).includes(norm(p.accept[0])));
      if (hit) (before?.has(entry.id) ? warns : errors).push(`${entry.id}: ${hit.id} の答えを貼ると ${task.id} も正解になります`);
    }
    if (task.type === 'choice' && task.multiple === false) {
      const right = task.choices.find(c => c.key === task.accept[0]);
      const other = Math.max(...task.choices.filter(c => c !== right).map(c => c.text.length));
      if (right && right.text.length >= other + 10 && right.text.length >= other * 1.5) {
        warns.push(`${entry.id}: ${task.id} の正解だけが長いです (${right.text.length} 字、ほかは最長 ${other} 字)`);
      }
    }
  });
}
for (const w of warns) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length ? 'FAILED' : 'OK'}: review ${targets.length} lessons, ${errors.length} errors, ${warns.length} warnings`);
process.exitCode = errors.length ? 1 : 0;
