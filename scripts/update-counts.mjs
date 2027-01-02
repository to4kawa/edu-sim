#!/usr/bin/env node
// README.md と docs/roadmap-it-ai.md の現行件数と、CONTRIBUTING.md の choice.js 使用教材数を catalog.jsonl から自動生成します。
// 数字は <!-- counts:start --> と <!-- counts:end --> の間だけを書き換えます（それ以外は手で直してよい）。
// 使い方:
//   node scripts/update-counts.mjs           # 書き換える
//   node scripts/update-counts.mjs --check   # ズレがあればエラーにする（手で確かめる時用）。書き換えは finish-merge.mjs が実行します
import fs from 'node:fs';

const START = '<!-- counts:start -->';
const END = '<!-- counts:end -->';
const checkOnly = process.argv.includes('--check');

const rows = fs.readFileSync('catalog.jsonl', 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const tracks = JSON.parse(fs.readFileSync('site/tracks.json', 'utf8')).tracks;
const byTrack = new Map();
for (const r of rows) byTrack.set(r.track, (byTrack.get(r.track) || 0) + 1);
const trackParts = tracks
  .filter((t) => byTrack.has(t.id))
  .map((t) => `${t.label} ${byTrack.get(t.id)}本`);
for (const [id, n] of byTrack) {
  if (!tracks.some((t) => t.id === id)) trackParts.push(`${id} ${n}本`);
}
const total = rows.length;
// shared/choice.js を埋め込んでいる教材の数（CONTRIBUTING.md の記述用）
const choiceLessons = rows.filter((r) => {
  try { return fs.readFileSync(`lessons/${r.path}index.html`, 'utf8').includes('shared:choice begin'); }
  catch { return false; }
}).length;
// shared/choice-css.css を埋め込んでいる教材の数（CONTRIBUTING.md の記述用）
const choiceCssLessons = rows.filter((r) => {
  try { return fs.readFileSync(`lessons/${r.path}index.html`, 'utf8').includes('shared:choice-css begin'); }
  catch { return false; }
}).length;
// shared/scenario.js を埋め込んでいる教材の数（CONTRIBUTING.md の記述用）
const scenarioLessons = rows.filter((r) => {
  try { return fs.readFileSync(`lessons/${r.path}index.html`, 'utf8').includes('shared:scenario begin'); }
  catch { return false; }
}).length;
// shared/order.js を埋め込んでいる教材の数（CONTRIBUTING.md の記述用）
const orderLessons = rows.filter((r) => {
  try { return fs.readFileSync(`lessons/${r.path}index.html`, 'utf8').includes('shared:order begin'); }
  catch { return false; }
}).length;

// shared/label.js を埋め込んでいる教材の数（CONTRIBUTING.md の記述用）
const labelLessons = rows.filter((r) => {
  try { return fs.readFileSync(`lessons/${r.path}index.html`, 'utf8').includes('shared:label begin'); }
  catch { return false; }
}).length;

const targets = [
  {
    file: 'README.md',
    start: START,
    end: END,
    generated: `現在の教材は **${total}本**です（${trackParts.join('、')}）。最新の一覧は[サイト](https://edu-sim.to4kawa.dev/)で確認できます。`,
  },
  {
    file: 'docs/roadmap-it-ai.md',
    start: START,
    end: END,
    generated: `${total}本`,
  },
  {
    file: 'CONTRIBUTING.md',
    start: '<!-- counts:choice:start -->',
    end: '<!-- counts:choice:end -->',
    generated: `${choiceLessons}本`,
  },
  {
    file: 'CONTRIBUTING.md',
    start: '<!-- counts:choice-css:start -->',
    end: '<!-- counts:choice-css:end -->',
    generated: `${choiceCssLessons}本`,
  },
  {
    file: 'CONTRIBUTING.md',
    start: '<!-- counts:scenario:start -->',
    end: '<!-- counts:scenario:end -->',
    generated: `${scenarioLessons}本`,
  },
  {
    file: 'CONTRIBUTING.md',
    start: '<!-- counts:order:start -->',
    end: '<!-- counts:order:end -->',
    generated: `${orderLessons}本`,
  },
  {
    file: 'CONTRIBUTING.md',
    start: '<!-- counts:label:start -->',
    end: '<!-- counts:label:end -->',
    generated: `${labelLessons}本`,
  },
];

let failed = false;
for (const { file, start, end, generated } of targets) {
  const doc = fs.readFileSync(file, 'utf8');
  const a = doc.indexOf(start);
  const b = doc.indexOf(end);
  if (a < 0 || b < a) {
    console.error(`${file}: ${start} / ${end} が見つかりません`);
    failed = true;
    continue;
  }
  const current = doc.slice(a + start.length, b).trim();
  if (current === generated) continue;
  if (checkOnly) {
    console.error(`${file}: 件数が古くなっています。node scripts/update-counts.mjs で更新してください（現在: ${current.slice(0, 80)}）`);
    failed = true;
  } else {
    const eol = doc.includes('\r\n') ? '\r\n' : '\n';
    const pad = generated.includes('\n') || file === 'README.md' ? `${eol}` : '';
    const next = doc.slice(0, a + start.length) + pad + generated + pad + doc.slice(b);
    fs.writeFileSync(file, next);
    console.log(`${file}: 件数を更新しました（${generated.slice(0, 40)}）`);
  }
}
if (failed) process.exit(1);
if (checkOnly) console.log(`OK: counts ${total} entries`);
