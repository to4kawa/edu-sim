#!/usr/bin/env node
// デプロイ後の全教材URLが200で返るか確認する。
//   node scripts/check-urls.mjs [--base <url>] [--concurrency <n>]
// 既定の base は本番 https://edu-sim.to4kawa.dev。catalog.jsonl の各行の
// path+file を順に確認し、200以外を列挙する。WAF等で落とされる教材を
// デプロイ直後に検出するための検査（GitHub Actions の deploy ワークフローから実行）。
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const base = option('--base', 'https://edu-sim.to4kawa.dev').replace(/\/?$/, '/');
const concurrency = Math.max(1, Number(option('--concurrency', '8')) || 8);

const rows = readFileSync(new URL('../catalog.jsonl', import.meta.url), 'utf8')
  .split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => JSON.parse(l));
const urls = rows.map(r => new URL(r.path + r.file, base).href);

async function check(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000) });
    return { url, status: res.status };
  } catch (e) {
    return { url, status: `ERR ${(e?.cause?.code ?? e?.name ?? 'unknown')}` };
  }
}

const failures = [];
for (let i = 0; i < urls.length; i += concurrency) {
  const chunk = urls.slice(i, i + concurrency);
  const results = await Promise.all(chunk.map(check));
  for (const r of results) if (r.status !== 200) failures.push(r);
}
for (const f of failures) console.log(`NG ${f.status} ${f.url}`);
console.log(`${failures.length ? 'FAILED' : 'OK'}: urls ${urls.length} lessons, ${failures.length} failures`);
process.exitCode = failures.length ? 1 : 0;
