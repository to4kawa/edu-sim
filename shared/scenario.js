// scenario 型の共通部品。ここを直したら node scripts/sync-shared.mjs で教材へ書き写し、版を上げる。
// 教材側で TASKS を先に定義する（steps、initial_state、required、forbidden、accept、reject）。
// Independent checks: every accept path reaches the end and satisfies
// required/forbidden, every reject path reaches the end and does not.
function traverse(task, path){
  const byStep = new Map(task.steps.map(s => [s.id, s]));
  let current = task.steps[0];
  const taken = [];
  for (const part of path.split(">")){
    const option = current.options.find(o => o.id === part);
    if (!option) return null;
    taken.push(part);
    if (option.next === "end") { current = null; break; }
    current = byStep.get(option.next);
    if (!current) return null;
  }
  return current === null ? taken : null;
}
function satisfies(task, taken){
  const set = new Set(taken);
  return task.required.every(id => set.has(id)) && !task.forbidden.some(id => set.has(id));
}
for (const task of TASKS){
  const reachable = new Set([task.steps[0].id]);
  const queue = [task.steps[0].id];
  const byStep = new Map(task.steps.map(s => [s.id, s]));
  while (queue.length){
    const cur = byStep.get(queue.shift());
    for (const o of cur.options) if (o.next !== "end" && !reachable.has(o.next)){ reachable.add(o.next); queue.push(o.next); }
  }
  console.assert(reachable.size === task.steps.length, task.id + ": all steps reachable");
  for (const p of task.accept){
    const taken = traverse(task, p);
    console.assert(taken !== null && satisfies(task, taken), task.id + " accept: " + p);
  }
  for (const p of task.reject){
    const taken = traverse(task, p);
    console.assert(taken !== null && !satisfies(task, taken), task.id + " reject: " + p);
  }
}

const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };
const fmtEffects = effects => Object.entries(effects).map(([k, v]) => k + " = " + v).join(" / ");

const rows = TASKS.map((task, i) => {
  const optionById = new Map();
  for (const step of task.steps) for (const o of step.options) optionById.set(o.id, o);
  const stage = el("div", { className:"stage" });
  const stateLine = el("div", { className:"state" });
  const hist = el("ol", { className:"hist" });
  const histEmpty = el("p", { className:"histempty" }, "まだ行動を選んでいません。");
  const result = el("div", { className:"result" });
  result.setAttribute("data-result", "");
  const hint = el("details", { className:"hint" }, el("summary", {}, "ヒント"), el("p", {}, task.hint));
  const expl = el("div", { className:"expl", hidden:true });
  const peekBtn = el("button", { type:"button" }, "解答を見る");
  const situationBox = el("div", { className:"situation" },
    el("span", { className:"zonelabel" }, "状況と状態"),
    el("div", {}, task.situation),
    stateLine);
  const histZone = el("div", { className:"histzone" },
    el("p", { className:"histlabel" }, "これまでの履歴"),
    histEmpty,
    hist);
  const card = el("article", { className:"qcard" },
    el("h3", {}, (i + 1) + ". " + task.title),
    el("p", { className:"intro" }, "上の「状況と状態」と「これまでの履歴」を確認しながら、下の選択肢ボタンを押して進めます。選んだ行動は履歴に残り、戻れません。やり直しは「リセット」だけです。"),
    situationBox,
    histZone,
    stage,
    result,
    el("div", { className:"subrow" }, hint, peekBtn),
    expl);
  card.setAttribute("data-task", task.id);
  $("scenes").append(card);

  const mark = el("span", { className:"mark" }, "□");
  const li = el("li", {}, mark, el("span", {}, (i + 1) + ". " + task.title));
  $("tasks").append(li);

  const row = {
    task, optionById, stage, hist, histEmpty, stateLine, result, expl, peekBtn, hint, li, mark,
    currentId: task.steps[0].id, taken: [], state: { ...task.initial_state },
    finished: false, finishedOk: false, finishedBad: false,
    peeked: false, achievedKind: null
  };
  peekBtn.addEventListener("click", () => { row.peeked = true; updateAll(); });
  return row;
});

function renderState(row){
  row.stateLine.textContent = "状態: " + fmtEffects(row.state);
}
function renderStage(row){
  row.histEmpty.hidden = row.taken.length > 0;
  row.stage.replaceChildren();
  renderState(row);
  if (row.finished){
    return;
  }
  const idx = row.task.steps.findIndex(s => s.id === row.currentId);
  const step = row.task.steps[idx];
  row.stage.append(el("p", { className:"steptext" },
    el("span", { className:"phase" }, "今の段階（" + (idx + 1) + " / " + row.task.steps.length + "）"),
    document.createTextNode(step.text)));
  for (const option of step.options){
    const btn = el("button", { type:"button", className:"opt" }, option.text);
    btn.setAttribute("data-option", option.id);
    btn.addEventListener("click", () => choose(row, option));
    row.stage.append(btn);
  }
}
function choose(row, option){
  if (row.finished) return;
  row.taken.push(option.id);
  for (const [k, v] of Object.entries(option.effects || {})) row.state[k] = v;
  const li = el("li", {},
    el("div", {}, option.text),
    el("div", { className:"whyline" }, "理由: " + option.why),
    el("div", { className:"effline" }, "状態: " + fmtEffects(option.effects || {})));
  row.hist.append(li);
  if (option.next === "end"){
    finish(row);
  } else {
    row.currentId = option.next;
    renderStage(row);
  }
}
function finish(row){
  row.finished = true;
  const set = new Set(row.taken);
  const missing = row.task.required.filter(id => !set.has(id));
  const bad = row.task.forbidden.filter(id => set.has(id));
  const ok = missing.length === 0 && bad.length === 0;
  row.finishedOk = ok;
  row.finishedBad = !ok;
  row.achievedKind = ok ? (row.peeked ? "afterPeek" : "self") : null;
  const describe = ids => ids.map(id => {
    const o = row.optionById.get(id);
    return (o ? o.text : id) + "（" + id + "）";
  }).join("、");
  if (ok){
    row.result.className = "result ok";
    row.result.textContent = "○ 達成" + (row.achievedKind === "afterPeek" ? "（解答表示後に達成）" : "")
      + ": 必須の行動をすべてとり、禁止の行動を含みませんでした。やり直すにはリセットを押してください。";
  } else {
    const parts = [];
    if (missing.length) parts.push("欠けた必須行動: " + describe(missing));
    if (bad.length) parts.push("とってしまった禁止行動: " + describe(bad));
    row.result.className = "result bad";
    row.result.textContent = "✕ 未達成: " + parts.join(" / ") + " — やり直すにはリセットを押してください。";
  }
  renderStage(row);
  updateAll();
  $("live").textContent = (ok ? "○ 達成: " : "✕ 未達成: ") + row.task.title
    + (row.achievedKind === "afterPeek" ? "（解答表示後に達成）" : "");
}
function explText(row){
  const example = row.task.accept[0].split(">").map(id => row.optionById.get(id).text).join(" → ");
  return "正解となる経路の例: " + example + "。" + row.task.explanation;
}
function updateAll(){
  let self = 0, after = 0;
  for (const row of rows){
    const showExpl = row.peeked || row.finishedOk;
    row.expl.hidden = !showExpl;
    row.expl.textContent = showExpl ? explText(row) : "";
    row.peekBtn.disabled = showExpl;
    row.peekBtn.textContent = showExpl ? "解答を表示中" : "解答を見る";
    row.mark.textContent = row.finishedOk ? (row.achievedKind === "afterPeek" ? "○（解答後）" : "○")
      : row.finishedBad ? "✕" : "□";
    row.li.classList.toggle("done", row.finishedOk);
    row.li.classList.toggle("done-after", row.finishedOk && row.achievedKind === "afterPeek");
    row.li.classList.toggle("failed", row.finishedBad);
    if (row.finishedOk){ if (row.achievedKind === "afterPeek") after++; else self++; }
  }
  $("count").textContent = "達成 " + (self + after) + " / " + rows.length + "（自力 " + self + "・解答後 " + after + "）";
}

$("reset").addEventListener("click", () => {
  for (const row of rows){
    row.currentId = row.task.steps[0].id;
    row.taken = [];
    row.state = { ...row.task.initial_state };
    row.finished = false;
    row.finishedOk = false;
    row.finishedBad = false;
    row.peeked = false;
    row.achievedKind = null;
    row.hint.open = false;
    row.hist.replaceChildren();
    row.result.className = "result";
    row.result.textContent = "";
    renderStage(row);
  }
  $("guide").open = true;
  $("live").textContent = "";
  updateAll();
});

for (const row of rows){ renderStage(row); }
updateAll();
