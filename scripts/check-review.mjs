#!/usr/bin/env node
// 解き直しの一部を機械で確かめる(spec.yaml だけで分かるもの)。画面を使う検査は tests/review.spec.mjs。
//   node scripts/check-review.mjs [--guess] [--all | id1,id2,...]   引数なしは origin/master から変えた教材
//   エラー(新しい教材 = origin/master の catalog にない id だけ):
//     どのコースにもない / spec.yaml の review 欄が書かれていない / value 型で前の問の答えが後の問の正解になる
//   --guess を付けた時だけ出す警告(すべての対象教材。エラーにしない。Issue #42):
//     choice の単一選択で、正解だけが長い・短い / 正解だけが具体的(数字・条件語が多い) /
//     正解だけが問題文・資料の語と一致する・だけが資料の語を持つ /
//     正解と内容語を共有する誤答肢がない / 誤答肢の2つが失敗の言い回しを共有する。
//     common-spec.yaml の choice_distractors の目安(機械で拾える型だけを警告に出す)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const jsonl = text => text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => JSON.parse(l));
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });

const arg = process.argv.slice(2).find(a => a !== '--guess');
const scope = arg === '--all' ? 'all'
  : arg ?? execFileSync('node', ['scripts/changed-lessons.mjs'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const catalog = jsonl(read('catalog.jsonl'));
const targets = scope === 'all' ? catalog : catalog.filter(e => scope.split(',').includes(e.id));
let before = null;
try { before = new Set(jsonl(git('show', 'origin/master:catalog.jsonl')).map(e => e.id)); } catch { /* 基準がなければコースは全教材を見る */ }
const inCourse = new Set(JSON.parse(read('site/courses.json')).courses.flatMap(c => c.lessons));

const REVIEW = ['compared_with', 'screen', 'not_checked'];
const errors = [];
const warnings = [];
const guess = process.argv.includes('--guess');
const norm = v => String(v).normalize('NFKC').replace(/[\s,]/g, '').toLowerCase();

// choice の「当てられ方」の警告(Issue #42)。誤検知があるのでエラーにしない。
const chars = s => [...String(s).replace(/\s/g, '')].length;
const normJ = s => String(s ?? '').normalize('NFKC').toLowerCase();
const strip = s => normJ(s).replace(/[\s\p{P}\p{S}]/gu, '');
const grams = s => { const a = [...strip(s)]; const o = new Set(); for (let i = 0; i < a.length - 1; i++) o.add(a[i] + a[i + 1]); return o; };
const specScore = text => {
  const t = normJ(text);
  return (t.match(/[0-9]+/g) || []).length
    + (t.match(/(のとき|の場合|以上|以下|未満|以内|より|だけ|のみ)/g) || []).length;
};
function choiceWarnings(task) {
  if (task.type !== 'choice') return [];
  const choices = (Array.isArray(task.choices) ? task.choices : []).filter(c => c && typeof c.text === 'string');
  if (choices.length < 2) return [];
  const keys = Array.isArray(task.accept) ? task.accept : [];
  if (keys.length !== 1) return []; // 複数選択は別の型として扱う(common-spec.yaml choice_distractors.types)
  const correct = choices.find(c => c.key === keys[0]);
  if (!correct) return [];
  const others = choices.filter(c => c !== correct);
  const out = [];

  // 1. 長さ: 正解が最長・最短で、2番目と差がある
  const clen = chars(correct.text);
  const olens = others.map(c => chars(c.text));
  const maxO = Math.max(...olens), minO = Math.min(...olens);
  if (clen > maxO && clen >= maxO * 1.5 + 4) out.push(`正解だけが長い(${clen}字、ほかは最大${maxO}字)`);
  else if (clen < minO && minO >= clen * 1.5 + 4) out.push(`正解だけが短い(${clen}字、ほかは最小${minO}字)`);

  // 2. 具体度: 正解だけに数字や条件語が多い
  const cs = specScore(correct.text);
  const mo = Math.max(...others.map(c => specScore(c.text)));
  if (cs >= 2 && cs - mo >= 2) out.push(`正解だけが具体的(数字・条件語 ${cs} 個、ほかは最大 ${mo} 個)`);

  // 3. 資料・問題文の語の一致: 正解だけが資料の語と重なる
  const baseText = [task.prompt, ...(Array.isArray(task.material) ? task.material : [task.material ?? ''])].join(' ');
  const base = grams(baseText);
  const ov = text => { let n = 0; for (const g of grams(text)) if (base.has(g)) n++; return n; };
  const co = ov(correct.text), oo = Math.max(...others.map(c => ov(c.text)));
  if (co > oo && co >= oo * 2.5 && co - oo >= 5) out.push(`正解だけが問題文・資料の語と一致する(一致 ${co}、ほかは最大 ${oo})`);

  // 4. 正解にだけある資料の語: 3 の検査では拾えない「体育館が正解だけ」の型。
  //    正解の重なり合計が最大の誤答肢以下でも、正解にだけある語の重なりが2個以上あれば警告する
  const baseStr = strip(baseText);
  const uniq = [...grams(correct.text)].filter(g => baseStr.includes(g) && others.every(o => !strip(o.text).includes(g)));
  if (uniq.length >= 2 && co <= oo) out.push(`正解だけが問題文・資料の語を持つ(正解にだけある重なり ${uniq.length} 個: 例 ${uniq.slice(0, 3).join('・')})`);

  // 5. 部分正解の誤答肢がない: 文のような選択肢で、正解と2文字の内容語を1つも共有する誤答肢がない。
  //    用語や名詞だけの選択肢は対象外(例: ACID の用語、装置名)
  const corrG = grams(correct.text);
  const maxShared = Math.max(...others.map(o => [...corrG].filter(g => grams(o.text).has(g)).length));
  if ([...strip(correct.text)].length >= 10 && maxShared === 0) out.push(`正解と内容語を共有する誤答肢がない(重なり0個、部分的に正しい誤答肢がない可能性があります)`);

  // 6. 欠陥の重複: 2つの誤答肢が、正解にはない同じ言い回し(5字以上)を共有する。
  //    選択肢どうしの似通い(Jaccard)が低い組に限る(残高の組み合わせのような定型の並べ替えは除く)
  const commonStr = (a, b) => {
    const A = [...strip(a)], B = [...strip(b)]; let best = ''; const dp = new Array(B.length + 1).fill(0);
    for (let i = 1; i <= A.length; i++) { let prev = 0; for (let j = 1; j <= B.length; j++) { const t = dp[j]; if (A[i - 1] === B[j - 1]) { dp[j] = prev + 1; if (dp[j] > best.length) best = A.slice(i - dp[j], i).join(''); } else dp[j] = 0; prev = t; } }
    return best;
  };
  const jac = (A, B) => { const n = [...A].filter(g => B.has(g)).length; const u = A.size + B.size - n; return u ? n / u : 0; };
  let dup = '';
  dupCheck: for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) {
    const s = commonStr(others[i].text, others[j].text);
    if (s.length >= 5 && !strip(correct.text).includes(s) && jac(grams(others[i].text), grams(others[j].text)) <= 0.35) { dup = s; break dupCheck; }
  }
  if (dup) out.push(`誤答肢の2つが同じ言い回し「${dup}」を共有する(失敗の型が同じでないか確認してください)`);
  return out;
}

for (const entry of targets) {
  const spec = load(read(`lessons/${entry.path}spec.yaml`));
  const tasks = spec?.tasks ?? [];
  if (!before?.has(entry.id)) {
    if (!inCourse.has(entry.id)) errors.push(`${entry.id}: site/courses.json のどのコースにもありません`);
    const empty = REVIEW.filter(k => !String(spec?.review?.[k] ?? '').trim());
    if (empty.length) errors.push(`${entry.id}: spec.yaml の review に ${empty.join(', ')} を書いてください(AGENTS.md の解き直し)`);
    tasks.forEach((task, i) => {
      if (task.type !== 'value') return;
      const hit = tasks.slice(0, i).find(p => p.type === 'value' && task.accept.map(norm).includes(norm(p.accept[0])));
      if (hit) errors.push(`${entry.id}: ${hit.id} の答えを貼ると ${task.id} も正解になります`);
    });
  }
  for (const task of guess ? tasks : []) {
    for (const msg of choiceWarnings(task)) warnings.push(`${entry.id} ${task.id}: ${msg} — 誤答肢を正解と同じ長さ・具体度にそろえてください(common-spec.yaml choice_distractors)`);
  }
}
for (const e of errors) console.log(`ERROR ${e}`);
for (const w of warnings) console.log(`WARN ${w}`);
console.log(`${errors.length ? 'FAILED' : 'OK'}: review ${targets.filter(e => !before?.has(e.id)).length} new lessons, ${errors.length} errors${guess ? `, ${warnings.length} warnings` : ''}`);
process.exitCode = errors.length ? 1 : 0;
