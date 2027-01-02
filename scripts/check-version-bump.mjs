#!/usr/bin/env node
// Version-bump check, compared against a base commit.
//
//   node scripts/check-version-bump.mjs [base-commit]
//
// base-commit defaults to origin/master. In CI the workflow passes the
// pre-push commit (github.event.before).
//
// Rules (common-spec.yaml: version_and_progress):
//   - a lesson's index.html or spec.yaml changed, but its version did not
//     increase  -> error
//   - its version increased, but catalog.jsonl `updated` did not change
//     -> error
// catalog.jsonl is the version source (check-catalog.mjs already requires
// spec.yaml / data-version to match it). Lessons that only exist on one
// side (newly added or removed) have nothing to compare and are skipped.
// A pure rename (e.g. moving a lesson under lessons/<id>/) does not count
// as a content change, so a move alone never requires a version bump;
// a rename that also edits the file (similarity < 100%) still does.
// If the base commit does not exist locally (first push, shallow clone,
// empty / all-zero CI value, ...), the check is skipped entirely.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));

// Lesson sources live under lessons/<id>/ (catalog `path` stays "<id>/").
const LESSONS_DIR = 'lessons';

const rawArgs = process.argv.slice(2);
const positional = [];
let baseArg;
for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg.startsWith('--base=')) {
    baseArg = arg.slice('--base='.length);
  } else if (arg === '--base') {
    baseArg = rawArgs[++i] ?? '';
  } else if (arg.startsWith('-')) {
    console.error(`ERROR unknown option: ${arg}`);
    console.error('使い方: node scripts/check-version-bump.mjs [--base <基準コミット> | <基準コミット>]');
    process.exit(1);
  } else {
    positional.push(arg);
  }
}
if (positional.length > 1 || (positional.length && baseArg !== undefined)) {
  console.error('使い方: node scripts/check-version-bump.mjs [--base <基準コミット> | <基準コミット>]');
  process.exit(1);
}
baseArg = baseArg ?? (positional.length ? positional[0] : undefined);
// An explicitly empty argument (e.g. workflow_dispatch has no
// github.event.before) or the all-zero SHA GitHub uses for a brand-new
// ref both mean "no base commit": skip instead of falling back.
const noBase = baseArg !== undefined && (baseArg.trim() === '' || /^0+$/.test(baseArg.trim()));
const base = noBase ? null : (baseArg ?? 'origin/master');

function skip(reason) {
  console.log(`SKIP: version-bump check skipped (${reason})`);
  process.exit(0);
}

function git(...gitArgs) {
  return execFileSync('git', gitArgs, { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

if (noBase) {
  skip(`基準コミットが指定されていません: ${JSON.stringify(baseArg)}`);
}

let baseCommit = null;
try {
  baseCommit = git('rev-parse', '--verify', `${base}^{commit}`).trim();
} catch {
  skip(`基準コミット ${base} がローカルにありません（初回など）`);
}

function parseCatalog(text, where) {
  const byId = new Map();
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    let item;
    try {
      item = JSON.parse(line);
    } catch (e) {
      throw new Error(`${where}:${index + 1}: JSON を解析できません: ${e.message}`, { cause: e });
    }
    if (item && typeof item.id === 'string') byId.set(item.id, item);
  });
  return byId;
}

let baseCatalog;
try {
  baseCatalog = parseCatalog(git('show', `${baseCommit}:catalog.jsonl`), 'catalog.jsonl@base');
} catch (e) {
  skip(`基準コミットに catalog.jsonl がありません: ${e.message}`);
}

const catalogPath = join(rootDir, 'catalog.jsonl');
if (!existsSync(catalogPath)) {
  console.error('ERROR catalog.jsonl: 読み込めません');
  process.exit(1);
}
let currentCatalog;
try {
  currentCatalog = parseCatalog(readFileSync(catalogPath, 'utf8'), 'catalog.jsonl');
} catch (e) {
  console.error('ERROR ' + e.message);
  process.exit(1);
}

// Changed paths vs the base commit: tracked worktree changes (this covers
// both committed changes since the base in CI and uncommitted local edits)
// plus untracked files (a lesson folder not yet added). Parsed from
// name-status so that pure renames (R100: identical content moved, e.g.
// into lessons/<id>/) are excluded -- a move alone is not a change that
// needs a version bump. Renames with edits (R<100) keep their new path.
function changedPaths() {
  const changed = new Set();
  const tokens = git('diff', '--name-status', '-z', '--find-renames', baseCommit).split('\0');
  for (let i = 0; i < tokens.length; i++) {
    const status = tokens[i];
    if (!status) continue;
    if (/^[RC]\d+$/.test(status)) {
      const score = Number(status.slice(1));
      const oldPath = tokens[++i];
      const newPath = tokens[++i];
      if (status[0] === 'R' && score === 100) continue; // move only
      if (newPath) changed.add(newPath);
      else if (oldPath) changed.add(oldPath);
    } else {
      const rel = tokens[++i];
      if (rel) changed.add(rel);
    }
  }
  for (const rel of git('ls-files', '--others', '--exclude-standard', '-z').split('\0')) {
    if (rel) changed.add(rel);
  }
  return changed;
}

function compareVersions(a, b) {
  const parse = v => (typeof v === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v))
    ? v.split('.').map(Number) : null;
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

const changed = changedPaths();
const errors = [];

for (const [id, current] of currentCatalog) {
  const before = baseCatalog.get(id);
  if (!before) continue; // newly added lesson: nothing to compare against
  const folders = [...new Set([current.path, before.path].filter(p => typeof p === 'string'))];
  const sourceFolders = folders.map(folder => LESSONS_DIR + '/' + folder);
  const lessonChanged = [...changed].some(rel =>
    sourceFolders.some(folder => rel === folder + 'index.html' || rel === folder + 'spec.yaml'));

  const cmp = compareVersions(current.version, before.version);
  if (cmp === null) {
    errors.push(`${id}: version が MAJOR.MINOR.PATCH 形式ではありません (基準 ${JSON.stringify(before.version)} -> 現在 ${JSON.stringify(current.version)})`);
    continue;
  }
  if (lessonChanged && cmp <= 0) {
    errors.push(`${id}: index.html か spec.yaml が変わりましたが version が上がっていません (${before.version} -> ${current.version})`);
  }
  // 版を上げた日が前回の updated と同じ日なら、updated は変えようがないので今日（UTC）の日付なら可とする
  const todayUtc = new Date().toISOString().slice(0, 10);
  if (cmp > 0 && current.updated === before.updated && current.updated !== todayUtc) {
    errors.push(`${id}: version が上がりました (${before.version} -> ${current.version}) が catalog.jsonl の updated が変わっていません (${JSON.stringify(current.updated)}。版を上げた日の日付 ${todayUtc} にしてください)`);
  }
}

if (errors.length) {
  for (const message of errors) console.error('ERROR ' + message);
  console.error(`FAILED: ${errors.length} errors (base: ${base} = ${baseCommit.slice(0, 7)})`);
  process.exitCode = 1;
} else {
  console.log(`OK: version-bump check passed (base: ${base} = ${baseCommit.slice(0, 7)}, ${changed.size} changed paths)`);
}
