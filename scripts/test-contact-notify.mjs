#!/usr/bin/env node
// contact-notify Worker の件数の数え方の自己テスト(KV は偽物)。
import assert from 'node:assert/strict';
import { summarize } from '../workers/contact-notify/worker.js';

const now = Date.parse('2027-01-11T00:00:00Z');
const pages = [
  [['contact:2026-12-01T00:00:00.000Z:old', 'request'], ['contact:2027-01-05T00:00:00.000Z:a', 'request']],
  [['contact:2027-01-10T00:00:00.000Z:b', 'bug']],
];
const kinds = new Map(pages.flat());
const kv = {
  list: async ({ cursor = 0 }) => ({ keys: pages[cursor].map(([name]) => ({ name })), list_complete: cursor === 1, cursor: 1 }),
  get: async name => ({ kind: kinds.get(name) }),
};
assert.equal((await summarize(kv, now)).subject, '【edu-sim】問い合わせ 2件(教材の要望 1件)');
assert.equal((await summarize({ list: async () => ({ keys: [], list_complete: true }) }, now)).subject, '【edu-sim】問い合わせはありません');
console.log('OK: contact-notify self-test');
