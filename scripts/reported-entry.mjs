#!/usr/bin/env node
// Print the last catalog line for <id> reported in a session log, in compact
// form. Accepts any JSON spacing. Usage: reported-entry.mjs <id> <log>
import fs from 'node:fs';
const [id, log] = process.argv.slice(2);
let found = '';
for (const m of fs.readFileSync(log, 'utf8').matchAll(/\{[^{}]*"id"[^{}]*\}/g)) {
  try { const e = JSON.parse(m[0]); if (e.id === id && e.path && e.version === '1.0.0') found = JSON.stringify(e); } catch { /* not a catalog line */ }
}
if (!found) process.exit(1);
console.log(found);
