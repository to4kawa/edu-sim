#!/usr/bin/env node
// Decide which lessons the browser tests need to cover, relative to a base
// commit (more precisely: the point where this branch left it), and print one line for the EDU_LESSONS environment variable:
//   all            the base is unknown
//   none           no lesson changed (the top page is still tested)
//   id1,id2,...    only these lessons changed
//
//   node scripts/changed-lessons.mjs [base-commit]   (default: origin/master)
//
// The reason goes to stderr.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const LESSONS_DIR = 'lessons';
// The build step can change every published lesson. It does not widen the
// scope by itself (a one-line edit would run every lesson); we only say so.
const SHARED = [/^scripts\/build-dist\.mjs$/];

function finish(value, reason) {
  console.error(`browser test scope: ${value === 'all' || value === 'none' ? value : value.split(',').length + ' lessons'} (${reason})`);
  console.log(value);
  process.exit(0);
}
const git = (...args) => execFileSync('git', args, { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });

const base = (process.argv[2] ?? 'origin/master').trim();
if (!base || /^0+$/.test(base)) finish('all', 'no base commit');
let commit;
// merge-base: a branch behind master must not count master's changes as its own.
try { commit = git('merge-base', base, 'HEAD').trim(); }
catch { finish('all', `base ${base} not found`); }

const parse = text => new Map(text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  .map(l => { const item = JSON.parse(l); return [item.id, item]; }));
let before, now;
try {
  before = parse(git('show', `${commit}:catalog.jsonl`));
  now = parse(readFileSync(join(rootDir, 'catalog.jsonl'), 'utf8'));
} catch (e) { finish('all', `catalog.jsonl not comparable: ${e.message}`); }

// --no-renames: a move is listed as delete + add, so both places count.
const paths = new Set([
  ...git('diff', '--name-only', '--no-renames', '-z', commit).split('\0'),
  ...git('ls-files', '--others', '--exclude-standard', '-z').split('\0'),
].filter(Boolean));

const shared = [...paths].find(p => SHARED.some(re => re.test(p)));
if (shared) console.error(`note: ${shared} changed. If the published files change, run npm run verify:all.`);

const ids = [...now.values()].filter(item =>
  JSON.stringify(item) !== JSON.stringify(before.get(item.id))
  || [...paths].some(p => p.startsWith(`${LESSONS_DIR}/${item.path}`))).map(item => item.id);
finish(ids.length ? ids.join(',') : 'none', `base ${commit.slice(0, 7)}`);
