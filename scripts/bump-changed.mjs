#!/usr/bin/env node
// Bump the patch version and `updated` (UTC date) of every lesson whose
// files changed since origin/master but whose version did not.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const base = new Map(git('show', 'origin/master:catalog.jsonl').trim().split('\n').map(l => { const e = JSON.parse(l); return [e.id, e.version]; }));
const changed = new Set(git('diff', '--name-only', 'origin/master', '--', 'lessons').split('\n').map(p => p.split('/')[1]).filter(Boolean));
const today = new Date().toISOString().slice(0, 10);
const ids = [];
const lines = fs.readFileSync('catalog.jsonl', 'utf8').trim().split('\n').map(line => {
  const e = JSON.parse(line);
  if (!changed.has(e.id) || e.version !== base.get(e.id)) return line;
  const old = e.version; const [a, b, c] = old.split('.'); e.version = `${a}.${b}.${+c + 1}`; e.updated = today;
  const html = `lessons/${e.id}/index.html`, spec = `lessons/${e.id}/spec.yaml`;
  const h = fs.readFileSync(html, 'utf8'), s = fs.readFileSync(spec, 'utf8');
  const h2 = h.replaceAll(`data-version="${old}"`, `data-version="${e.version}"`).replaceAll(`v${old}<`, `v${e.version}<`);
  const s2 = s.replace(new RegExp(`^version: (["']?)${old.replaceAll('.', '\\.')}\\1`, 'm'), `version: "${e.version}"`);
  if (h2 === h || s2 === s) throw new Error(`${e.id}: version text not found`);
  fs.writeFileSync(html, h2); fs.writeFileSync(spec, s2); ids.push(e.id);
  return JSON.stringify(e);
});
fs.writeFileSync('catalog.jsonl', lines.join('\n') + '\n');
console.log(`bumped ${ids.length}: ${ids.join(' ')}`);
