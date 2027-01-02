#!/usr/bin/env node
// contact-queue.mjs の自己テスト: wrangler を偽物に差し替えて list を実行する（KV には触れない）。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = mkdtempSync(path.join(tmpdir(), 'contact-queue-'));
try {
  const fake = path.join(dir, 'fake-wrangler.cjs');
  writeFileSync(fake, `
const args = process.argv.slice(2);
require('node:fs').appendFileSync(${JSON.stringify(path.join(dir, 'calls'))}, JSON.stringify(args) + '\\n');
console.log(JSON.stringify(args[2] === 'list' ? [{ name: 'contact:t:1' }]
  : { kind: 'request', lesson: 'target-lesson', title: 'a\\nFAKE\\u001b[2J' }));
`);
  const state = path.join(dir, 'state.json');
  const out = execFileSync(process.execPath, [
    fileURLToPath(new URL('contact-queue.mjs', import.meta.url)), 'list', '--state', state, '--namespace-id', 'test',
  ], { encoding: 'utf8', env: { ...process.env, CONTACT_WRANGLER_JS: fake } });

  const calls = readFileSync(path.join(dir, 'calls'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
  assert.deepEqual(calls.map(args => args[2]), ['list', 'get']);
  assert.ok(calls.every(args => args.includes('--remote')), '--remote が渡っていません');
  assert.equal(JSON.parse(readFileSync(state, 'utf8')).entries['contact:t:1'].lessonId, '');
  assert.match(out, /lesson=- target=target-lesson a FAKE \[2J\n/);
  console.log('OK: contact-queue self-test');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
