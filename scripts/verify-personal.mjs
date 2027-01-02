#!/usr/bin/env node
// catalog.jsonl に載せない教材(個人用)を、載せた教材と同じ npm run verify にかける。
//   npm run verify:personal -- <id> <track>
// 一時の git worktree に今の作業ツリーを写し、そこだけで catalog とコースに足して verify を回す。
// 手元の catalog.jsonl と site/courses.json は書き換えない。
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'js-yaml';

// カードの見た目だけの欄(tag, color, minutes)は仮の値。level は spec.yaml から取る。
export function register(catalogText, courses, spec, id, track) {
  const ids = catalogText.split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')).map(l => JSON.parse(l).id);
  if (ids.includes(id)) throw new Error(`${id} は catalog.jsonl にあります。npm run verify を使ってください`);
  const tasks = spec.tasks?.length ?? 0;
  const entry = {
    id, path: `${id}/`, file: 'index.html', tag: '入門', title: spec.title, desc: spec.summary,
    color: '#58a6ff', updated: new Date().toISOString().slice(0, 10), version: spec.version,
    track, level: spec.level, prereq: [], tasks, minutes: tasks * 2 || 1,
  };
  const [first, ...rest] = courses.courses;
  return {
    catalog: `${catalogText.replace(/\n*$/, '\n')}${JSON.stringify(entry)}\n`,
    courses: { ...courses, courses: [{ ...first, lessons: [...first.lessons, id] }, ...rest] },
  };
}

function main() {
  const [id, track] = process.argv.slice(2);
  const root = fileURLToPath(new URL('../', import.meta.url));
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id ?? '') || !track || !existsSync(path.join(root, 'lessons', id, 'spec.yaml'))) {
    console.error('使い方: npm run verify:personal -- <id> <track>  (lessons/<id>/ があること。track は site/tracks.json の id)');
    process.exit(1);
  }
  const git = (...a) => execFileSync('git', a, { cwd: root, stdio: 'inherit' });
  const tmp = mkdtempSync(path.join(tmpdir(), 'edu-sim-personal-'));
  const modules = path.join(tmp, 'node_modules');
  let status;
  try {
    git('worktree', 'add', '--quiet', '--detach', tmp, 'HEAD');
    // 未コミットの教材も検査できるように、作業ツリーを上から写す。
    const skip = new Set(['.git', 'node_modules', 'dist', 'test-results', 'playwright-report', '.wrangler']);
    cpSync(root, tmp, { recursive: true, filter: src => !skip.has(path.relative(root, src)) });
    symlinkSync(path.join(root, 'node_modules'), modules, 'junction');
    const file = p => path.join(tmp, p);
    const read = p => readFileSync(file(p), 'utf8');
    const added = register(read('catalog.jsonl'), JSON.parse(read('site/courses.json')),
      load(read(`lessons/${id}/spec.yaml`)), id, track);
    writeFileSync(file('catalog.jsonl'), added.catalog);
    writeFileSync(file('site/courses.json'), JSON.stringify(added.courses, null, 2) + '\n');
    status = spawnSync(process.execPath, ['scripts/verify.mjs'], { cwd: tmp, stdio: 'inherit' }).status ?? 1;
  } finally {
    // 先にリンクだけを外す。残したまま消すと、本物の node_modules まで消えることがある。
    if (existsSync(modules)) unlinkSync(modules);
    rmSync(tmp, { recursive: true, force: true });
    git('worktree', 'prune');
  }
  process.exitCode = status;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
