#!/usr/bin/env node
// README.md と docs/roadmap-it-ai.md の現行件数を catalog.jsonl から自動生成します。
// 数字は <!-- counts:start --> と <!-- counts:end --> の間だけを書き換えます（それ以外は手で直してよい）。
// 使い方:
//   node scripts/update-counts.mjs           # 書き換える
//   node scripts/update-counts.mjs --check   # ズレがあればエラーにする（npm run verify で実行）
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

const targets = [
  {
    file: 'README.md',
    generated: `現在の教材は **${total}本**です（${trackParts.join('、')}）。最新の一覧は[サイト](https://edu-sim.to4kawa.dev/)で確認できます。`,
  },
  {
    file: 'docs/roadmap-it-ai.md',
    generated: `${total}本`,
  },
];

let failed = false;
for (const { file, generated } of targets) {
  const doc = fs.readFileSync(file, 'utf8');
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  if (a < 0 || b < a) {
    console.error(`${file}: <!-- counts:start --> / <!-- counts:end --> が見つかりません`);
    failed = true;
    continue;
  }
  const current = doc.slice(a + START.length, b).trim();
  if (current === generated) continue;
  if (checkOnly) {
    console.error(`${file}: 件数が古くなっています。node scripts/update-counts.mjs で更新してください（現在: ${current.slice(0, 80)}）`);
    failed = true;
  } else {
    const eol = doc.includes('\r\n') ? '\r\n' : '\n';
    const pad = generated.includes('\n') || file === 'README.md' ? `${eol}` : '';
    const next = doc.slice(0, a + START.length) + pad + generated + pad + doc.slice(b);
    fs.writeFileSync(file, next);
    console.log(`${file}: 件数を更新しました（${total}本）`);
  }
}
if (failed) process.exit(1);
if (checkOnly) console.log(`OK: counts ${total} entries`);
