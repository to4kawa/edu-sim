#!/usr/bin/env node
// 問い合わせ（特に「教材のリクエスト」kind=request）を KV から読み、
// リポジトリ外の状態ファイルで進み具合を管理する（Issue #109 Phase 1）。
//   node scripts/contact-queue.mjs list [--all-kinds] [--namespace-id <id>] [--state <path>]
//     KV の contact: キーを一覧し、新しい記録を状態ファイルへ取り込む。
//     既定では kind=request（教材のリクエスト）だけを表示する。
//   node scripts/contact-queue.mjs show <key> [--state <path>]
//     1件の記録全文（メールアドレス・本文を含む）を表示する。画面に出したくないときは使わない。
//   node scripts/contact-queue.mjs set <key> <status> [--lesson <id>] [--note <text>] [--state <path>]
//     状態を更新する。status は 受付 / 重複チェック済 / 作成中 / 返信済 / 昇格 / 破棄 のいずれか。
// 状態ファイルの既定位置はリポジトリ外（~/.local/share/edu-sim/contact-queue.json。
// Windows では %LOCALAPPDATA%\edu-sim\contact-queue.json）。要望原文やメールアドレスを
// 公開リポジトリに置かないための置き場所。namespace id は --namespace-id、
// 環境変数 CONTACT_KV_NAMESPACE_ID、wrangler.jsonc の CONTACT_KV の順に探す。
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const STATUSES = ['受付', '重複チェック済', '作成中', '返信済', '昇格', '破棄'];

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { positional: [] };
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--all-kinds') opts.allKinds = true;
    else if (arg === '--namespace-id') opts.namespaceId = rest[++i];
    else if (arg === '--state') opts.state = rest[++i];
    else if (arg === '--lesson') opts.lesson = rest[++i];
    else if (arg === '--note') opts.note = rest[++i];
    else if (arg.startsWith('--')) fail(`不明なオプションです: ${arg}`);
    else opts.positional.push(arg);
  }
  return { command, ...opts };
}

function defaultStatePath() {
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA || path.join(homedir(), 'AppData', 'Local');
    return path.join(base, 'edu-sim', 'contact-queue.json');
  }
  const base = process.env.XDG_DATA_HOME || path.join(homedir(), '.local', 'share');
  return path.join(base, 'edu-sim', 'contact-queue.json');
}

function loadState(statePath) {
  if (!existsSync(statePath)) return { version: 1, entries: {} };
  const data = JSON.parse(readFileSync(statePath, 'utf8'));
  if (!data || typeof data !== 'object' || typeof data.entries !== 'object' || data.entries === null) {
    fail(`状態ファイルの形式が不正です: ${statePath}`);
  }
  return data;
}

function saveState(statePath, state) {
  mkdirSync(path.dirname(statePath), { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function namespaceIdFromConfig(optId) {
  if (optId) return optId;
  if (process.env.CONTACT_KV_NAMESPACE_ID) return process.env.CONTACT_KV_NAMESPACE_ID;
  const configPath = path.join(root, 'wrangler.jsonc');
  if (existsSync(configPath)) {
    const text = readFileSync(configPath, 'utf8')
      .split(/\r?\n/).filter(line => !line.trimStart().startsWith('//')).join('\n');
    try {
      const config = JSON.parse(text);
      const binding = (config.kv_namespaces ?? []).find(b => b.binding === 'CONTACT_KV');
      if (binding?.id && binding.id !== '<namespace id>') return binding.id;
    } catch { /* 設定が読めなければ次の手がかりへ */ }
  }
  return fail('namespace id が分かりません。--namespace-id <id> か環境変数 CONTACT_KV_NAMESPACE_ID を指定してください（wrangler.jsonc に CONTACT_KV の有効な設定があれば自動で使います）');
}

function wrangler(args) {
  // CONTACT_WRANGLER_JS は自己テスト用の差し替え（node で実行するスクリプトのパス）。
  const fake = process.env.CONTACT_WRANGLER_JS;
  const command = fake ? process.execPath : process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const res = spawnSync(command, [...(fake ? [fake] : ['--yes', 'wrangler@4']), ...args], {
    cwd: root,
    encoding: 'utf8',
    shell: !fake && process.platform === 'win32',
  });
  if (res.error) fail(`wrangler を実行できません (${res.error.message})`);
  if (res.status !== 0) {
    const tail = String(res.stderr ?? '').split(/\r?\n/).filter(Boolean).slice(-5).join('\n');
    fail(`wrangler が失敗しました (exit ${res.status})${tail ? `\n${tail}` : ''}`);
  }
  return String(res.stdout ?? '');
}

function kvKeys(namespaceId) {
  const out = wrangler(['kv', 'key', 'list', '--remote', '--namespace-id', namespaceId, '--prefix', 'contact:']);
  const start = out.indexOf('[');
  if (start < 0) fail('KV のキー一覧を読み取れませんでした');
  const parsed = JSON.parse(out.slice(start));
  return parsed.map(item => (typeof item === 'string' ? item : item.name)).filter(Boolean);
}

function kvGet(namespaceId, key) {
  if (!/^contact:[\w:.+-]+$/.test(key)) fail(`不正なキーです: ${key}`);
  const out = wrangler(['kv', 'key', 'get', '--remote', '--namespace-id', namespaceId, key]);
  try {
    return JSON.parse(out.trim());
  } catch {
    return { raw: out.trim() };
  }
}

function catalogIds() {
  const p = path.join(root, 'catalog.jsonl');
  if (!existsSync(p)) return new Map();
  const map = new Map();
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    try { const row = JSON.parse(line); if (row.id) map.set(row.id, row.title ?? ''); } catch { /* 行を飛ばす */ }
  }
  return map;
}

function nextIds() {
  const p = path.join(root, 'docs/proposals/next.tsv');
  if (!existsSync(p)) return new Set();
  return new Set(readFileSync(p, 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => l.split('\t')[0]).filter(id => id && id !== 'id'));
}

const normTitle = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');

// 件名などは誰でも書ける入力。改行や制御文字で偽の行を作れないようにする。
const oneLine = s => s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ');

function printWarnings(entries, catalog, planned) {
  const active = Object.values(entries).filter(e => e.status !== '破棄');
  for (const entry of active) {
    const title = normTitle(entry.record?.title);
    if (title) {
      for (const other of active) {
        if (other === entry || other.key < entry.key) continue;
        if (normTitle(other.record?.title) === title) {
          console.log(oneLine(`WARN: 件名が重複しています (${entry.key} / ${other.key}): ${entry.record?.title ?? ''}`));
        }
      }
    }
    if (entry.lessonId && catalog.has(entry.lessonId)) {
      console.log(`WARN: ${entry.key} の lesson は公開教材に既にあります (${entry.lessonId}: ${catalog.get(entry.lessonId)})。既存URLを返すか確認してください`);
    }
    if (entry.lessonId && planned.has(entry.lessonId)) {
      console.log(`WARN: ${entry.key} の lesson は next.tsv に登録済みです (${entry.lessonId})`);
    }
  }
}

const { command, positional, allKinds, namespaceId: nsOpt, state: stateOpt, lesson, note } = parseArgs(process.argv.slice(2));
const statePath = stateOpt || process.env.CONTACT_QUEUE_STATE || defaultStatePath();

if (!command || command === '--help' || command === '-h') {
  console.log('使い方: node scripts/contact-queue.mjs <list|show|set> [args] [--state <path>] [--namespace-id <id>]');
  console.log('  list [--all-kinds]              KV から新しい問い合わせを取り込んで一覧する（既定は kind=request のみ）');
  console.log('  show <key>                      1件の記録全文を表示する');
  console.log('  set <key> <status> [--lesson <id>] [--note <text>]  状態を更新する');
  console.log(`状態ファイル: ${statePath}`);
} else if (command === 'list') {
  const namespaceId = namespaceIdFromConfig(nsOpt);
  const state = loadState(statePath);
  const keys = kvKeys(namespaceId);
  let added = 0;
  for (const key of keys) {
    if (state.entries[key]) continue;
    const record = kvGet(namespaceId, key);
    state.entries[key] = {
      key,
      status: '受付',
      lessonId: '', // record.lesson は問い合わせの対象教材。作る教材の id は set --lesson で割り当てる
      firstSeenAt: new Date().toISOString(),
      record,
    };
    added++;
  }
  if (added) saveState(statePath, state);
  const shown = Object.values(state.entries)
    .filter(e => allKinds || e.record?.kind === 'request')
    .sort((a, b) => a.key.localeCompare(b.key));
  for (const entry of shown) {
    const r = entry.record ?? {};
    console.log(oneLine(`${entry.key} [${entry.status}] ${r.received_at ?? '-'} kind=${r.kind ?? '-'} lesson=${entry.lessonId || '-'} target=${r.lesson || '-'} ${r.title ?? ''}`));
  }
  console.log(`requests ${shown.length} (new ${added}), state: ${statePath}`);
  printWarnings(state.entries, catalogIds(), nextIds());
} else if (command === 'show') {
  const [key] = positional;
  if (!key) fail('show には key が必要です');
  const state = loadState(statePath);
  const entry = state.entries[key];
  if (!entry) fail(`状態ファイルにありません。先に list を実行してください: ${key}`);
  console.log(JSON.stringify(entry, null, 2));
} else if (command === 'set') {
  const [key, status] = positional;
  if (!key || !status) fail('set には key と status が必要です');
  if (!STATUSES.includes(status)) fail(`status は ${STATUSES.join(' / ')} のいずれかにしてください: ${status}`);
  const state = loadState(statePath);
  const entry = state.entries[key];
  if (!entry) fail(`状態ファイルにありません。先に list を実行してください: ${key}`);
  entry.status = status;
  if (lesson !== undefined) entry.lessonId = lesson;
  if (note !== undefined) entry.note = note;
  entry.updatedAt = new Date().toISOString();
  saveState(statePath, state);
  console.log(`${key} -> ${status}${entry.lessonId ? ` (lesson=${entry.lessonId})` : ''}`);
  if (entry.lessonId && catalogIds().has(entry.lessonId)) {
    console.log(`WARN: lesson ${entry.lessonId} は公開教材に既にあります。既存URLを返すか確認してください`);
  }
} else {
  fail(`不明なコマンドです: ${command}（list / show / set のいずれか）`);
}
