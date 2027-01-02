#!/usr/bin/env node
// spec.yaml と index.html の TASKS の一致、および scenario の経路を機械で確かめる。
//   node scripts/check-tasks.mjs [--all | id1,id2,...]   引数なしは origin/master から変えた教材
//   - TASKS の目印(/* TASKS:BEGIN */)がある教材は、HTML の TASKS と spec.yaml の tasks が
//     同じ内容か見る。choice は accept の「a,c」表記と material の配列を正規化して比べ、
//     scenario は initial / initial_state の名前の違いを吸収する。
//     order は items・initial と並べ替え文字列の accept/reject を比べる。
//     label は categories・items と分類対応の accept/reject を比べる。
//   - steps を持つ task は、到達できない段階・循環・実在しない id・たどれない accept/reject・
//     required/forbidden を満たすかどうかを見る(common-spec.yaml の scenario の決まり)。
//   value/command 型は accept の表し方が世代で違うため、TASKS の一致検査の対象外にする
//   (scenario の経路検査も対象外。画面での実行はブラウザテストが見る)。
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { isDeepStrictEqual } from 'node:util';
import { load } from 'js-yaml';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const jsonl = text => text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => JSON.parse(l));
const J = x => JSON.parse(JSON.stringify(x));

const arg = process.argv[2];
const scope = arg === '--all' ? 'all'
  : arg ?? execFileSync('node', ['scripts/changed-lessons.mjs'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const catalog = jsonl(read('catalog.jsonl'));
const targets = scope === 'all' ? catalog : catalog.filter(e => scope.split(',').includes(e.id));

const errors = [];
const normAccept = a => (Array.isArray(a) ? a : a == null ? [] : [a]).flatMap(s => String(s).split(',')).filter(Boolean).sort();
const normText = v => (Array.isArray(v) ? v.join('\n') : String(v ?? ''));

function checkScenarioGraph(id, task) {
  const at = `${id}/${task.id}`;
  const steps = task.steps;
  if (!Array.isArray(steps) || !steps.length) { errors.push(`${at}: steps がありません`); return; }
  const byStep = new Map();
  for (const step of steps) {
    if (byStep.has(step.id)) errors.push(`${at}: 段階 id が重複しています (${step.id})`);
    byStep.set(step.id, step);
  }
  const optionIds = new Set();
  for (const step of steps) for (const option of step.options ?? []) {
    if (optionIds.has(option.id)) errors.push(`${at}: 選択肢 id が重複しています (${option.id})`);
    optionIds.add(option.id);
    if (option.next !== 'end' && !byStep.has(option.next)) errors.push(`${at}: ${option.id} の next が実在しません (${option.next})`);
  }
  const seen = new Set([steps[0].id]);
  const queue = [steps[0].id];
  while (queue.length) {
    const cur = byStep.get(queue.shift());
    for (const option of cur?.options ?? []) if (option.next !== 'end' && !seen.has(option.next)) { seen.add(option.next); queue.push(option.next); }
  }
  for (const step of steps) if (!seen.has(step.id)) errors.push(`${at}: 到達できない段階があります (${step.id})`);
  const color = new Map();
  let cyclic = false;
  const visit = sid => {
    color.set(sid, 1);
    for (const option of byStep.get(sid)?.options ?? []) {
      if (option.next === 'end' || cyclic) continue;
      const c = color.get(option.next) ?? 0;
      if (c === 1) cyclic = true;
      else if (c === 0) visit(option.next);
    }
    color.set(sid, 2);
  };
  visit(steps[0].id);
  if (cyclic) errors.push(`${at}: 段階の遷移に循環があります`);
  for (const oid of [...(task.required ?? []), ...(task.forbidden ?? [])]) {
    if (!optionIds.has(oid)) errors.push(`${at}: required/forbidden の id が実在しません (${oid})`);
  }
  const both = (task.required ?? []).find(oid => (task.forbidden ?? []).includes(oid));
  if (both) errors.push(`${at}: required と forbidden が共通しています (${both})`);
  const traverse = path => {
    let cur = steps[0];
    const taken = [];
    const parts = path.split('>');
    for (let i = 0; i < parts.length; i++) {
      const option = cur?.options?.find(o => o.id === parts[i]);
      if (!option) return null;
      taken.push(parts[i]);
      if (option.next === 'end') return i === parts.length - 1 ? taken : null;
      cur = byStep.get(option.next);
      if (!cur) return null;
    }
    return null;
  };
  const satisfies = taken => {
    const set = new Set(taken);
    return (task.required ?? []).every(oid => set.has(oid)) && !(task.forbidden ?? []).some(oid => set.has(oid));
  };
  for (const p of task.accept ?? []) {
    const taken = traverse(p);
    if (!taken) errors.push(`${at}: accept の経路をたどって終わりません (${p})`);
    else if (!satisfies(taken)) errors.push(`${at}: accept の経路が required/forbidden を満たしません (${p})`);
  }
  for (const p of task.reject ?? []) {
    const taken = traverse(p);
    if (!taken) errors.push(`${at}: reject の経路をたどって終わりません (${p})`);
    else if (satisfies(taken)) errors.push(`${at}: reject の経路が達成条件を満たしてしまいます (${p})`);
  }
}

function compareChoiceTask(id, a, b) {
  const at = `${id}/${a.id}`;
  if (a.id !== b.id) return `${at}: id が spec と HTML で違います (${b.id})`;
  if (normAccept(a.accept).join(',') !== normAccept(b.accept).join(',')) return `${at}: accept が spec と HTML で違います (spec=${JSON.stringify(a.accept)} html=${JSON.stringify(b.accept)})`;
  const ra = (a.reject ?? []).map(x => normAccept(x).join(',')).sort();
  const rb = (b.reject ?? []).map(x => normAccept(x).join(',')).sort();
  if (JSON.stringify(ra) !== JSON.stringify(rb)) return `${at}: reject が spec と HTML で違います`;
  for (const k of ['prompt', 'hint', 'explanation']) {
    if (String(a[k] ?? '') !== String(b[k] ?? '')) return `${at}: ${k} が spec と HTML で違います`;
  }
  if (normText(a.material) !== normText(b.material)) return `${at}: material が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.choices ?? [], b.choices ?? [])) return `${at}: choices が spec と HTML で違います`;
  if (Boolean(a.multiple) !== Boolean(b.multiple)) return `${at}: multiple が spec と HTML で違います`;
  return null;
}

function compareScenarioTask(id, a, b) {
  const at = `${id}/${a.id}`;
  if (a.id !== b.id) return `${at}: id が spec と HTML で違います (${b.id})`;
  for (const k of ['title', 'situation', 'hint', 'explanation']) {
    if (String(a[k] ?? '') !== String(b[k] ?? '')) return `${at}: ${k} が spec と HTML で違います`;
  }
  if (!isDeepStrictEqual(a.required ?? [], b.required ?? [])) return `${at}: required が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.forbidden ?? [], b.forbidden ?? [])) return `${at}: forbidden が spec と HTML で違います`;
  if (JSON.stringify(a.accept ?? []) !== JSON.stringify(b.accept ?? [])) return `${at}: accept が spec と HTML で違います`;
  if (JSON.stringify(a.reject ?? []) !== JSON.stringify(b.reject ?? [])) return `${at}: reject が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.steps ?? [], b.steps ?? [])) return `${at}: steps が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.initial_state ?? a.initial ?? {}, b.initial_state ?? b.initial ?? {})) return `${at}: initial_state が spec と HTML で違います`;
  return null;
}

function compareOrderTask(id, a, b) {
  const at = `${id}/${a.id}`;
  if (a.id !== b.id) return `${at}: id が spec と HTML で違います (${b.id})`;
  for (const k of ['prompt', 'hint', 'explanation']) {
    if (String(a[k] ?? '') !== String(b[k] ?? '')) return `${at}: ${k} が spec と HTML で違います`;
  }
  if (normText(a.material) !== normText(b.material)) return `${at}: material が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.items ?? [], b.items ?? [])) return `${at}: items が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.initial ?? [], b.initial ?? [])) return `${at}: initial が spec と HTML で違います`;
  if (JSON.stringify(a.accept ?? []) !== JSON.stringify(b.accept ?? [])) return `${at}: accept が spec と HTML で違います`;
  if (JSON.stringify(a.reject ?? []) !== JSON.stringify(b.reject ?? [])) return `${at}: reject が spec と HTML で違います`;
  return null;
}

function compareLabelTask(id, a, b) {
  const at = `${id}/${a.id}`;
  if (a.id !== b.id) return `${at}: id が spec と HTML で違います (${b.id})`;
  for (const k of ['prompt', 'hint', 'explanation']) {
    if (String(a[k] ?? '') !== String(b[k] ?? '')) return `${at}: ${k} が spec と HTML で違います`;
  }
  if (normText(a.material) !== normText(b.material)) return `${at}: material が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.categories ?? [], b.categories ?? [])) return `${at}: categories が spec と HTML で違います`;
  if (!isDeepStrictEqual(a.items ?? [], b.items ?? [])) return `${at}: items が spec と HTML で違います`;
  if (JSON.stringify(a.accept ?? []) !== JSON.stringify(b.accept ?? [])) return `${at}: accept が spec と HTML で違います`;
  if (JSON.stringify(a.reject ?? []) !== JSON.stringify(b.reject ?? [])) return `${at}: reject が spec と HTML で違います`;
  return null;
}

let choiceCount = 0;
let labelCount = 0;
let scenarioCount = 0;
let orderCount = 0;
let graphCount = 0;
for (const entry of targets) {
  const spec = load(read(`lessons/${entry.path}spec.yaml`));
  const specTasks = J(spec?.tasks ?? []);
  for (const task of specTasks) {
    if (Array.isArray(task.steps) || task.type === 'scenario') { checkScenarioGraph(entry.id, task); graphCount++; }
  }
  const html = read(`lessons/${entry.path}index.html`);
  const marker = html.match(/\/\* TASKS:BEGIN \*\/([\s\S]*?)\/\* TASKS:END \*\//);
  if (!marker) continue;
  let htmlTasks;
  try {
    htmlTasks = J(vm.runInNewContext(marker[1] + ';TASKS', {}, { timeout: 1000 }));
  } catch (e) {
    errors.push(`${entry.id}: TASKS を読み取れません (${String(e?.message ?? e).slice(0, 80)})`);
    continue;
  }
  if (!Array.isArray(htmlTasks)) continue;
  const comparable = specTasks.some(t => t.choices || t.steps || t.items) || htmlTasks.some(t => t?.choices || t?.steps || t?.items);
  if (!comparable) continue;
  if (specTasks.length !== htmlTasks.length) {
    errors.push(`${entry.id}: task の数が spec(${specTasks.length}) と HTML(${htmlTasks.length}) で違います`);
    continue;
  }
  for (let i = 0; i < specTasks.length; i++) {
    const a = specTasks[i];
    const b = htmlTasks[i] ?? {};
    let bad = null;
    if (a.steps || b.steps) { bad = compareScenarioTask(entry.id, a, b); if (!bad) scenarioCount++; }
    else if (a.choices || b.choices) { bad = compareChoiceTask(entry.id, a, b); if (!bad) choiceCount++; }
    else if (a.categories || b.categories) { bad = compareLabelTask(entry.id, a, b); if (!bad) labelCount++; }
    else if (a.items || b.items) { bad = compareOrderTask(entry.id, a, b); if (!bad) orderCount++; }
    if (bad) errors.push(bad);
  }
}
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length ? 'FAILED' : 'OK'}: tasks ${targets.length} lessons (TASKS choice ${choiceCount} scenario ${scenarioCount} order ${orderCount} label ${labelCount}, 経路 ${graphCount}), ${errors.length} errors`);
process.exitCode = errors.length ? 1 : 0;
