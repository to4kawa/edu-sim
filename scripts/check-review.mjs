#!/usr/bin/env node
// 解き直しの一部を機械で確かめる(spec.yaml だけで分かるもの)。画面を使う検査は tests/review.spec.mjs。
//   node scripts/check-review.mjs [--all | id1,id2,...]   引数なしは origin/master から変えた教材
//   新しい教材(origin/master の catalog にない id)だけを見て、次はエラーにする。
//     どのコースにもない / spec.yaml の review 欄が書かれていない / value 型で前の問の答えが後の問の正解になる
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

const REVIEW = ['compared_with', 'screen', 'not_checked'];
const errors = [];
const norm = v => String(v).normalize('NFKC').replace(/[\s,]/g, '').toLowerCase();
for (const entry of targets) {
  if (before?.has(entry.id)) continue;
  if (!inCourse.has(entry.id)) errors.push(`${entry.id}: site/courses.json のどのコースにもありません`);
  const spec = load(read(`lessons/${entry.path}spec.yaml`));
  const empty = REVIEW.filter(k => !String(spec?.review?.[k] ?? '').trim());
  if (empty.length) errors.push(`${entry.id}: spec.yaml の review に ${empty.join(', ')} を書いてください(AGENTS.md の解き直し)`);
  const tasks = spec?.tasks ?? [];
  tasks.forEach((task, i) => {
    if (task.type !== 'value') return;
    const hit = tasks.slice(0, i).find(p => p.type === 'value' && task.accept.map(norm).includes(norm(p.accept[0])));
    if (hit) errors.push(`${entry.id}: ${hit.id} の答えを貼ると ${task.id} も正解になります`);
  });
}
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length ? 'FAILED' : 'OK'}: review ${targets.filter(e => !before?.has(e.id)).length} new lessons, ${errors.length} errors`);
process.exitCode = errors.length ? 1 : 0;
