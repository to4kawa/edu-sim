#!/usr/bin/env node
// マージ担当の定型作業を1コマンドにまとめます（教材のPRはマージしない。対象はマージ済みの教材）。
//
// 使い方:
//   node scripts/finish-merge.mjs <教材id>... [--course <コースid>] [--after <教材id>] [--dry-run] [--no-verify]
//     マージ済み教材の行を docs/proposals/next.tsv から消し、必要なら site/courses.json の指定コースへ登録します。
//     コースへの登録は、どのコースにも入っていない教材があるときだけ --course が要ります（--after を指定するとその教材の後ろへ入れます）。
//     既定では最後に `npm run verify` を実行します。実行しないときは --no-verify、書かずに内容だけ見るときは --dry-run を付けます。
//
//   node scripts/finish-merge.mjs --resolve-catalog [--verify]
//     master を取り込んで catalog.jsonl に競合や重複が残っているとき、両側の行を id で和集合にします。
//     catalog.jsonl は .gitattributes で merge=union なので、マーカーは出ずに同じ id の行が2本残る形が普通です。
//     その場合は version（次に updated）が新しい行を採用し、古い行を取り除きます。両方が同じ版・同じ updated で中身が違うときだけ、ファイルを変更せずエラーにします。
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const CATALOG = 'catalog.jsonl';
const NEXT_TSV = 'docs/proposals/next.tsv';
const COURSES = 'site/courses.json';

function fail(msg) {
  console.error(`finish-merge: ${msg}`);
  process.exit(1);
}

function usage() {
  console.error('使い方: node scripts/finish-merge.mjs <教材id>... [--course <コースid>] [--after <教材id>] [--dry-run] [--no-verify]');
  console.error('       node scripts/finish-merge.mjs --resolve-catalog [--verify]');
  process.exit(1);
}

function runVerify() {
  // Windows では npm(.cmd) を直接 spawnSync すると EINVAL になるため、npm run verify の中身である verify.mjs を node で直接実行します。
  const r = spawnSync(process.execPath, ['scripts/verify.mjs'], { stdio: 'inherit' });
  if (r.status !== 0) fail(`npm run verify（scripts/verify.mjs）が失敗しました（終了コード ${r.status ?? 1}）`);
}

// Windows の作業ツリーではファイルが CRLF になっていることがあります。
// 行末の CR を取り除いて処理し、書き戻すときは元の改行コードに戻すことで、差分がファイル全体に広がるのを防ぎます。
function splitLines(raw) {
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  return { lines: raw.split(/\r?\n/), eol };
}

function compareVersion(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

// catalog.jsonl から id の集合を読みます。壊れた行があればエラーにします。
function catalogIds() {
  const ids = new Set();
  const lines = splitLines(readFileSync(CATALOG, 'utf8')).lines;
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    let obj;
    try { obj = JSON.parse(line); } catch { fail(`${CATALOG} の ${i + 1} 行目が JSON ではありません`); }
    if (!obj.id) fail(`${CATALOG} の ${i + 1} 行目に id がありません`);
    ids.add(obj.id);
  });
  return ids;
}

// ---------- --resolve-catalog ----------

function resolveCatalog(dryRun) {
  const { lines, eol } = splitLines(readFileSync(CATALOG, 'utf8'));
  const entries = [];          // { line, obj } を出現順に集める
  let state = 'out';           // out | ours | theirs
  let sawMarker = false;

  for (const line of lines) {
    if (line.startsWith('<<<<<<<')) { sawMarker = true; state = 'ours'; continue; }
    if (line === '=======' && (state === 'ours' || state === 'theirs')) { state = 'theirs'; continue; }
    if (line.startsWith('>>>>>>>')) {
      if (state !== 'theirs' && state !== 'ours') fail(`${CATALOG} の競合マーカーの並びが壊れています`);
      state = 'out';
      continue;
    }
    if (!line.trim()) continue;
    let obj;
    try { obj = JSON.parse(line); } catch { fail(`${CATALOG} の行が JSON ではありません: ${line.slice(0, 80)}`); }
    if (!obj.id) fail(`${CATALOG} の行に id がありません: ${line.slice(0, 80)}`);
    entries.push({ line, obj });
  }
  if (state !== 'out') fail(`${CATALOG} の競合マーカーが閉じられていません`);

  // 同じ id の行は1本にします。中身が違うときは version、次に updated が新しい行を採用します（merge=union で両方の版が残った場合）。
  const winnerById = new Map();
  const conflicts = [];
  const resolvedIds = new Set();
  for (const entry of entries) {
    const cur = winnerById.get(entry.obj.id);
    if (!cur) { winnerById.set(entry.obj.id, entry); continue; }
    if (cur.line === entry.line) continue;
    const byVersion = compareVersion(cur.obj.version, entry.obj.version);
    const byUpdated = String(cur.obj.updated || '').localeCompare(String(entry.obj.updated || ''));
    if (byVersion === 0 && byUpdated === 0) { conflicts.push(entry.obj.id); continue; }
    const pickNew = byVersion > 0 ? cur : byUpdated > 0 && byVersion === 0 ? cur : entry;
    if (pickNew !== cur) winnerById.set(entry.obj.id, entry);
    resolvedIds.add(entry.obj.id);
  }
  if (conflicts.length) {
    fail(`同じ id で version も updated も同じなのに中身が違う行があるため自動では解消できません。どちらを正にするか確認してください: ${[...new Set(conflicts)].join(', ')}`);
  }
  // 採用する行は、採用した行そのものの出現位置の順に並べます。
  const out = entries.filter((e) => winnerById.get(e.obj.id) === e).map((e) => e.line);
  const removed = entries.length - out.length;

  if (!sawMarker && removed === 0) {
    console.log(`${CATALOG}: 競合マーカーも重複行もありません（${out.length} 行のまま）`);
    return;
  }
  for (const id of resolvedIds) {
    const w = winnerById.get(id).obj;
    console.log(`${CATALOG}: ${id} は version ${w.version}（updated ${w.updated}）の行を採用`);
  }
  const text = out.join(eol) + eol;
  if (dryRun) {
    console.log(`${CATALOG}: ${sawMarker ? '競合を解消して' : '重複を取り除いて'} ${out.length} 行にします（--dry-run のため書きません）`);
    return;
  }
  writeFileSync(CATALOG, text);
  console.log(`${CATALOG}: ${sawMarker ? '競合を解消' : '重複行を除去'}しました（${out.length} 行${removed ? `、重複 ${removed} 行を除去` : ''}）`);
  console.log('次に git add catalog.jsonl を実行してください。courses.json や next.tsv にも競合があればそちらも解消してください。');
}

// ---------- コース登録（courses.json の書式は崩さず、lessons の中へ行を足すだけ） ----------

// 対象コースの lessons 配列の範囲（"{id}" の定義の後ろの "lessons": [...]）をテキストから探します。
function lessonsRange(text, courseId) {
  const idMark = text.indexOf(`"id": "${courseId}"`);
  if (idMark < 0) return null;
  const start = text.indexOf('"lessons":', idMark);
  if (start < 0) return null;
  const open = text.indexOf('[', start);
  const close = text.indexOf(']', open);
  if (open < 0 || close < 0) return null;
  return { open, close, lessonsKeyAt: start };
}

function insertIntoLessons(text, courseId, newIds, afterId) {
  const range = lessonsRange(text, courseId);
  if (!range) fail(`コースが見つかりません: ${courseId}`);
  const { open, close } = range;
  const { eol } = splitLines(text);
  const inner = text.slice(open + 1, close);
  const innerLines = inner.split(/\r?\n/);
  const elementLines = innerLines.filter((l) => l.includes('"'));
  const indentOf = (l) => l.match(/^\s*/)[0];
  const lessonsIndent = indentOf(text.slice(0, range.lessonsKeyAt).split(/\r?\n/).pop());
  const elemIndent = elementLines.length ? indentOf(elementLines[0]) : lessonsIndent + '  ';

  const lineFor = (id, comma) => `${elemIndent}"${id}"${comma ? ',' : ''}`;
  let replaced;

  if (!elementLines.length) {
    if (afterId) fail(`--after ${afterId} は空のコース ${courseId} には入れられません`);
    replaced = `[${eol}${newIds.map((id, i) => lineFor(id, i < newIds.length - 1)).join(eol)}${eol}${lessonsIndent}]`;
    return text.slice(0, open) + replaced + text.slice(close + 1);
  }

  const bodyLines = [...innerLines];
  if (afterId) {
    const idx = bodyLines.findIndex((l) => l.includes(`"${afterId}"`));
    if (idx < 0) fail(`--after ${afterId} はコース ${courseId} の中にありません`);
    const anchor = bodyLines[idx];
    const anchorComma = anchor.trimEnd().endsWith(',');
    const inserted = newIds.map((id, i) => lineFor(id, true));
    inserted[inserted.length - 1] = lineFor(newIds[newIds.length - 1], anchorComma);
    if (!anchorComma) bodyLines[idx] = anchor + ',';
    bodyLines.splice(idx + 1, 0, ...inserted);
  } else {
    // 末尾に追加: 最後の行（"]" の直前の要素行）の後ろへ。"]" の前の改行は bodyLines の末尾にある。
    let lastIdx = -1;
    for (let i = bodyLines.length - 1; i >= 0; i--) if (bodyLines[i].includes('"')) { lastIdx = i; break; }
    if (lastIdx < 0) fail(`コース ${courseId} の lessons を読み取れません`);
    const commas = newIds.map((id, i) => lineFor(id, i < newIds.length - 1));
    if (!bodyLines[lastIdx].trimEnd().endsWith(',')) bodyLines[lastIdx] += ',';
    bodyLines.splice(lastIdx + 1, 0, ...commas);
  }
  replaced = '[' + bodyLines.join(eol) + ']';
  return text.slice(0, open) + replaced + text.slice(close + 1);
}

// 登録済みかどうかはパースした JSON で判定します（教材は複数のコースに入ってよい決まり）。
function courseOf(parsed, lessonId) {
  return parsed.courses.filter((c) => c.lessons.includes(lessonId)).map((c) => c.id);
}

// ---------- マージ済み教材の整理 ----------

function finishMerge(ids, courseId, afterId, dryRun, noVerify) {
  if (!ids.length) usage();
  const known = catalogIds();
  const unknown = ids.filter((id) => !known.has(id));
  if (unknown.length) fail(`catalog.jsonl に無い教材 id です: ${unknown.join(', ')}`);

  const coursesRaw = readFileSync(COURSES, 'utf8');
  let parsed;
  try { parsed = JSON.parse(coursesRaw); } catch { fail(`${COURSES} が JSON ではありません`); }
  if (!Array.isArray(parsed.courses)) fail(`${COURSES} に courses の配列がありません`);
  if (courseId && !parsed.courses.some((c) => c.id === courseId)) fail(`コースが見つかりません: ${courseId}`);

  // コース未登録の教材は --course が無いと登録先を決められないため、先にエラーにします（何も書きません）。
  const toRegister = courseId ? ids.filter((id) => !courseOf(parsed, id).includes(courseId)) : [];
  const unregistered = ids.filter((id) => courseOf(parsed, id).length === 0);
  if (!courseId && unregistered.length) {
    fail(`どのコースにも入っていない教材があります。--course <コースid> を指定してください: ${unregistered.join(', ')}`);
  }
  if (courseId && afterId && !parsed.courses.find((c) => c.id === courseId).lessons.includes(afterId)) {
    fail(`--after ${afterId} はコース ${courseId} の中にありません`);
  }

  // next.tsv から対象行を取り除きます（コメント行と表の見出しはそのまま残します）。
  const nextRaw = readFileSync(NEXT_TSV, 'utf8');
  const { lines: nextLines, eol: nextEol } = splitLines(nextRaw);
  const trailingNewline = nextRaw.endsWith('\n');
  const kept = [];
  const removedRows = [];
  for (const line of nextLines) {
    const first = line.split('\t')[0];
    if (line.trim() && !line.startsWith('#') && first !== 'id' && ids.some((id) => first === id || first === `fix-${id}`)) removedRows.push(first);
    else kept.push(line);
  }
  if (trailingNewline && kept[kept.length - 1] === '') kept.pop();
  const nextText = kept.join(nextEol) + (trailingNewline ? nextEol : '');

  // コース登録は元の書式を崩さず行単位で足します。書き換え後に JSON として読めることと、追加以外の差分が無いことも確かめます。
  let coursesText = coursesRaw;
  if (toRegister.length) {
    coursesText = insertIntoLessons(coursesRaw, courseId, toRegister, afterId);
    let reparsed;
    try { reparsed = JSON.parse(coursesText); } catch { fail(`${COURSES} への挿入で JSON が壊れました。ファイルは変更していません`); }
    const after = reparsed.courses.find((c) => c.id === courseId);
    const before = parsed.courses.find((c) => c.id === courseId);
    const added = after.lessons.filter((id) => !before.lessons.includes(id));
    const removedElsewhere = parsed.courses.some((c) => {
      const now = reparsed.courses.find((x) => x.id === c.id);
      return c.lessons.some((id) => !now.lessons.includes(id));
    });
    if (added.join(',') !== toRegister.join(',') || removedElsewhere) {
      fail(`${COURSES} への登録結果が想定と違います。ファイルは変更していません`);
    }
  }

  const actions = [];
  actions.push(removedRows.length
    ? `${NEXT_TSV}: ${removedRows.join(', ')} の行を削除`
    : `${NEXT_TSV}: 削除する行はありません`);
  actions.push(toRegister.length
    ? `${COURSES}: コース ${courseId} に ${toRegister.join(', ')} を登録${afterId ? `（${afterId} の後ろ）` : '（末尾）'}`
    : courseId ? `${COURSES}: ${ids.join(', ')} は既にコース ${courseId} に入っています` : `${COURSES}: 登録の変更はありません（全教材がコース登録済み）`);
  for (const a of actions) console.log(a);

  if (dryRun) {
    console.log('--dry-run のため書きません。');
    return;
  }
  if (nextText !== nextRaw) writeFileSync(NEXT_TSV, nextText);
  if (coursesText !== coursesRaw) writeFileSync(COURSES, coursesText);
  // 件数の書き直しはマージ担当だけが行う（作る担当の verify では検査しない）。
  if (spawnSync(process.execPath, ['scripts/update-counts.mjs'], { stdio: 'inherit' }).status !== 0) fail('件数の更新に失敗しました');
  if (!noVerify) runVerify();
  else console.log('verify は実行していません（--no-verify）。必要なら npm run verify を実行してください。');
}

// ---------- 引数 ----------

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) usage();
  let courseId = null;
  let afterId = null;
  let dryRun = false;
  let noVerify = false;
  let verify = false;
  let resolve = false;
  const ids = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--resolve-catalog') resolve = true;
    else if (a === '--dry-run') dryRun = true;
    else if (a === '--no-verify') noVerify = true;
    else if (a === '--verify') verify = true;
    else if (a === '--course') { courseId = args[++i]; if (!courseId) usage(); }
    else if (a === '--after') { afterId = args[++i]; if (!afterId) usage(); }
    else if (a.startsWith('--')) usage();
    else ids.push(a);
  }
  if (resolve) {
    if (ids.length || courseId || afterId || noVerify) usage();
    resolveCatalog(dryRun);
    if (verify && !dryRun) runVerify();
    return;
  }
  if (verify) usage();
  if (afterId && !courseId) fail('--after を指定する場合は --course も指定してください');
  finishMerge(ids, courseId, afterId, dryRun, noVerify);
}

main();
