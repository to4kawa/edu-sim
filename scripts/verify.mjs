#!/usr/bin/env node
// Run once after making or changing a lesson: catalog, version bump and
// build for everything; browser tests and the 375px check only for lessons
// changed since origin/master. `npm run verify:all` tests every lesson.
import { execFileSync, spawnSync } from 'node:child_process';

function run(cmd, args, env = {}, options = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env }, ...options });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
run('node', ['scripts/check-catalog.mjs']);
run('node', ['scripts/sync-shared.mjs', '--check']);
run('npm', ['run', '--silent', 'lint'], {}, { shell: process.platform === 'win32' });
run('node', ['scripts/check-version-bump.mjs']);
run('node', ['scripts/build-dist.mjs']);
const scope = process.argv.includes('--all') ? 'all'
  : execFileSync('node', ['scripts/changed-lessons.mjs'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
run('node', ['scripts/check-review.mjs', ...(scope === 'all' ? ['--all'] : [scope])]);
// npx はそのままでは Windows の spawnSync で起動できないので、node で直接呼ぶ。
run(process.execPath, ['node_modules/@playwright/test/cli.js', 'test'], { EDU_LESSONS: scope });
if (scope !== 'none') run('node', ['scripts/check-overflow.mjs', ...(scope === 'all' ? [] : scope.split(','))]);
