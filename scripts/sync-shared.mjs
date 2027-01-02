#!/usr/bin/env node
// shared/<name>.js（または .css）を、教材の「shared:<name> begin」と「shared:end」の目印の間へ書き写す。
//   node scripts/sync-shared.mjs          書き写す
//   node scripts/sync-shared.mjs --check  食い違いがあればエラー（書き換えない）
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const check = process.argv.includes('--check');
const lf = s => s.replace(/\r\n/g, '\n');
let used = 0, stale = 0;

for (const id of readdirSync(new URL('lessons/', root))) {
  const file = new URL(`lessons/${id}/index.html`, root);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  if (!html.includes('/* shared:')) continue;
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  let blocks = 0;
  const next = lf(html).replace(/(\/\* shared:([a-z]+(?:-[a-z]+)*) begin \*\/\n)[\s\S]*?(\/\* shared:end \*\/)/g, (_, begin, name, end) => {
    blocks++;
    const file = [`shared/${name}.js`, `shared/${name}.css`].map(p => new URL(p, root)).find(existsSync);
    if (!file) throw new Error(`shared/${name}.js も shared/${name}.css もありません (${fileURLToPath(file ?? new URL(`shared/${name}.js`, root))})`);
    return begin + lf(readFileSync(file, 'utf8')) + end;
  });
  if (!blocks) {
    console.error(`ERROR ${id}: shared の目印が壊れています (${fileURLToPath(file)})`);
    stale++;
    continue;
  }
  used++;
  if (next === lf(html)) continue;
  if (check) {
    console.error(`ERROR ${id}: 共通部品と食い違っています。node scripts/sync-shared.mjs を実行してください`);
    stale++;
  } else {
    writeFileSync(file, next.replace(/\n/g, eol));
    console.log(`updated ${id}`);
  }
}
console.log(`${stale ? 'FAILED' : 'OK'}: shared ${used} lessons`);
process.exitCode = stale ? 1 : 0;
