#!/usr/bin/env node
// Rebuild the lesson table in docs/opencode-sessions.md from catalog.jsonl
// and `opencode session list`. Run by scripts/run-batch.sh on every batch.
// Lessons added by PR from another tool have no session; they are marked as such.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const DOC = 'docs/opencode-sessions.md', START = '<!-- lessons:start -->', END = '<!-- lessons:end -->';
const REVIEW = process.env.EDU_REVIEW ?? path.join(process.env.HOME, 'work/edu-review');
const lessons = fs.readFileSync('catalog.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
// Sessions are listed per project, so this works from any worktree of the repo.
const sessions = new Map(JSON.parse(execFileSync('opencode', ['session', 'list', '-n', '100000', '--format', 'json'],
  { encoding: 'utf8', maxBuffer: 1 << 28 })).map(s => [s.id, s]));
const day = ms => new Date(ms).toISOString().slice(0, 10);
const missing = [];
const rows = lessons.map(e => {
  const s = sessions.get(`ses_${e.id}`);
  if (!s) missing.push(e.id);
  const reviewed = fs.existsSync(path.join(REVIEW, e.id, 'review.json'));
  const fixed = sessions.has(`ses_fix-${e.id}`);
  return `| ${s ? `\`ses_${e.id}\`` : 'PR（opencode 以外）'} | \`lessons/${e.id}/\` | ${s ? day(s.created) : '-'} | v${e.version}（${e.updated}） | ${reviewed ? '済' : '-'} | ${fixed ? `\`ses_fix-${e.id}\`` : '-'} |`;
});
const doc = fs.readFileSync(DOC, 'utf8');
const a = doc.indexOf(START), b = doc.indexOf(END);
if (a < 0 || b < a) throw new Error(`${DOC}: markers not found`);
fs.writeFileSync(DOC, doc.slice(0, a) + `${START}\n\n教材 ${lessons.length} 本（日付は UTC）\n\n| 作成セッション | 担当 | 作成日 | 現在の版（更新日） | 解き直し | 修正セッション |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\n` + doc.slice(b));
console.log(`session table: ${lessons.length} lessons, ${missing.length} without a session${missing.length ? ': ' + missing.join(' ') : ''}`);
