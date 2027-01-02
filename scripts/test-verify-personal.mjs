#!/usr/bin/env node
// verify-personal.mjs の自己テスト: 一時登録の中身だけを確かめる(ファイルは触らない)。
import assert from 'node:assert/strict';
import { register } from './verify-personal.mjs';

const courses = { courses: [{ id: 'c', lessons: ['a'] }] };
const spec = { title: 't', summary: 's', version: '1.0.0', level: 2, tasks: [{}, {}] };
const out = register('{"id":"a"}\n', courses, spec, 'mine', 'security');
const added = JSON.parse(out.catalog.trim().split('\n').at(-1));
assert.deepEqual([added.id, added.track, added.level, added.tasks], ['mine', 'security', 2, 2]);
assert.deepEqual(out.courses.courses[0].lessons, ['a', 'mine']);
assert.deepEqual(courses.courses[0].lessons, ['a']);
assert.throws(() => register('{"id":"a"}\n', courses, spec, 'a', 'security'), /catalog\.jsonl にあります/);
console.log('OK: verify-personal self-test');
