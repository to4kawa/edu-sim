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
//     master を取り込んで catalog.jsonl に競合マーカーが残っているとき、両側の行を id で和集合にします。
//     同じ id の行は version が大きいほうを残します。version が同じで中身が違うときは自動では決められないので、
//     ファイルを変更せずエラーにします。競合マーカーが無くても（merge=union の重複行）同じように解消します。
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

// 作業コピーは CRLF のことがあるので、LF にして扱い、書くときに元の改行コードへ戻します。
function readText(path) {
  const raw = readFileSync(path, 'utf8');
  return { text: raw.replace(/\r\n/g, '\n'), eol: raw.includes('\r\n') ? '\r\n' : '\n' };
}

const writeText = (path, text, eol) => writeFileSync(path, text.replace(/\n/g, eol));

function runVerify() {
  // Windows の npm は .cmd なので、シェル経由でないと起動できません。
  const r = spawnSync('npm run verify', { stdio: 'inherit', shell: true });
  if (r.status !== 0) fail(`npm run verify が失敗しました（終了コード ${r.status ?? 1}）`);
}

// catalog.jsonl から id の集合を読みます。壊れた行があればエラーにします。
function catalogIds() {
  const ids = new Set();
  const lines = readFileSync(CATALOG, 'utf8').split('\n');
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
  const { text: raw, eol } = readText(CATALOG);
  const lines = raw.split('\n');
  const out = [];              // 採用する行（文字列）の順序
  const seen = new Map();      // id -> { at: out の位置, version }
  const conflicts = [];        // 同じ id・同じ version で中身が違うもの
  let state = 'out';           // out | ours | theirs
  let sawMarker = false;
  let removed = 0;

  const push = (line) => {
    if (!line.trim()) return;
    let obj;
    try { obj = JSON.parse(line); } catch { fail(`${CATALOG} の行が JSON ではありません: ${line.slice(0, 80)}`); }
    if (!obj.id) fail(`${CATALOG} の行に id がありません: ${line.slice(0, 80)}`);
    const version = String(obj.version);
    const prev = seen.get(obj.id);
    if (prev) {
      const newer = version.localeCompare(prev.version, undefined, { numeric: true });
      if (newer === 0 && out[prev.at] !== line) { conflicts.push(obj.id); return; }
      if (newer > 0) { out[prev.at] = line; prev.version = version; }
      removed++;
      return;
    }
    seen.set(obj.id, { at: out.length, version });
    out.push(line);
  };

  for (const line of lines) {
    if (line.startsWith('<<<<<<<')) { sawMarker = true; state = 'ours'; continue; }
    if (line === '=======' && (state === 'ours' || state === 'theirs')) { state = 'theirs'; continue; }
    if (line.startsWith('>>>>>>>')) {
      if (state !== 'theirs' && state !== 'ours') fail(`${CATALOG} の競合マーカーの並びが壊れています`);
      state = 'out';
      continue;
    }
    push(line);
  }
  if (state !== 'out') fail(`${CATALOG} の競合マーカーが閉じられていません`);
  if (conflicts.length) {
    fail(`同じ id・同じ version で中身が違う行があるため自動では解消できません。どちらを正にするか確認してください: ${[...new Set(conflicts)].join(', ')}`);
  }

  if (!sawMarker && removed === 0) {
    console.log(`${CATALOG}: 競合マーカーも重複行もありません（${out.length} 行のまま）`);
    return;
  }
  const text = out.join('\n') + '\n';
  if (dryRun) {
    console.log(`${CATALOG}: ${sawMarker ? '競合を解消して' : '重複を取り除いて'} ${out.length} 行にします（--dry-run のため書きません）`);
    return;
  }
  writeText(CATALOG, text, eol);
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
  const inner = text.slice(open + 1, close);
  const elementLines = inner.split('\n').filter((l) => l.includes('"'));
  const indentOf = (l) => l.match(/^\s*/)[0];
  const lessonsIndent = indentOf(text.slice(0, range.lessonsKeyAt).split('\n').pop());
  const elemIndent = elementLines.length ? indentOf(elementLines[0]) : lessonsIndent + '  ';

  const lineFor = (id, comma) => `${elemIndent}"${id}"${comma ? ',' : ''}`;
  let replaced;

  if (!elementLines.length) {
    if (afterId) fail(`--after ${afterId} は空のコース ${courseId} には入れられません`);
    replaced = `[\n${newIds.map((id, i) => lineFor(id, i < newIds.length - 1)).join('\n')}\n${lessonsIndent}]`;
    return text.slice(0, open) + replaced + text.slice(close + 1);
  }

  const bodyLines = inner.split('\n');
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
  replaced = '[' + bodyLines.join('\n') + ']';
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

  const { text: coursesRaw, eol: coursesEol } = readText(COURSES);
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
  const { text: nextRaw, eol: nextEol } = readText(NEXT_TSV);
  const trailingNewline = nextRaw.endsWith('\n');
  const nextLines = nextRaw.split('\n');
  const kept = [];
  const removedRows = [];
  for (const line of nextLines) {
    const first = line.split('\t')[0];
    if (line.trim() && !line.startsWith('#') && first !== 'id' && ids.includes(first)) removedRows.push(first);
    else kept.push(line);
  }
  if (trailingNewline && kept[kept.length - 1] === '') kept.pop();
  const nextText = kept.join('\n') + '\n';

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
  if (nextText !== nextRaw) writeText(NEXT_TSV, nextText, nextEol);
  if (coursesText !== coursesRaw) writeText(COURSES, coursesText, coursesEol);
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
