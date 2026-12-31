// choice 型の共通部品。ここを直したら node scripts/sync-shared.mjs で教材へ書き写し、版を上げる。
// 教材側で TASKS と UI = { material, single, multi } を先に定義する。
function sameKeys(a, b){
  return [...a].sort().join(",") === [...b].sort().join(",");
}
for (const task of TASKS){
  const keys = task.choices.map(c => c.key);
  console.assert(new Set(keys).size === keys.length, task.id + ": choice keys are unique");
  console.assert(task.accept.every(k => keys.includes(k)), task.id + ": accept keys exist");
  console.assert(task.reject.every(r => !sameKeys(r.split(","), task.accept)), task.id + ": reject differs from accept");
  if (!task.multiple) console.assert(task.accept.length === 1, task.id + ": single choice has one accept key");
}

const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };
const choiceLabel = c => c.key + ". ";

const rows = TASKS.map((task, i) => {
  const inputs = task.choices.map(choice => {
    const input = el("input", {
      type: task.multiple ? "checkbox" : "radio",
      name: task.id
    });
    input.dataset.choice = choice.key;
    input.setAttribute("aria-label", choiceLabel(choice) + choice.text);
    const label = el("label", { className:"choice" },
      input,
      el("span", { className:"key" }, choice.key),
      el("span", { className:"ctext" }, choice.text));
    return { choice, input, label };
  });
  const legend = el("legend", {}, task.multiple ? UI.multi : UI.single);
  const fieldset = el("fieldset", { className:"choices" }, legend, ...inputs.map(x => x.label));
  const answerBtn = el("button", { type:"button" }, "回答");
  const result = el("div", { className:"msg" });
  result.dataset.result = "";
  const whybox = el("div", { className:"whybox" });
  const hintBody = el("p", {}, task.hint);
  const hint = el("details", { className:"hint" }, el("summary", {}, "ヒント"), hintBody);
  const expl = el("div", { className:"expl", hidden:true });
  const peekBtn = el("button", { type:"button" }, "解答を見る");
  const card = el("article", { className:"qcard" },
    el("h3", {}, (i + 1) + ". " + task.prompt),
    el("p", { className:"material" }, el("span", { className:"mono" }, UI.material), [].concat(task.material).join("\n")),
    fieldset,
    el("div", { className:"arow" }, answerBtn),
    result,
    whybox,
    el("div", { className:"subrow" }, hint, peekBtn),
    expl);
  card.dataset.task = task.id;
  $("quiz").append(card);

  const mark = el("span", { className:"mark" }, "□");
  const li = el("li", {}, mark, el("span", {}, (i + 1) + ". " + task.prompt));
  $("tasks").append(li);

  const row = {
    task, card, inputs, result, whybox, expl, peekBtn, hint, li, mark,
    peeked:false, achievedKind:null
  };
  answerBtn.addEventListener("click", () => submit(row));
  for (const { input } of inputs){
    input.addEventListener("change", () => {
      const had = "answer" in card.dataset;
      // Clear the verdict of this task whenever the selection is rewritten.
      delete card.dataset.answer;
      row.achievedKind = null;
      if (had) $("live").textContent = "";
      updateAll();
    });
  }
  peekBtn.addEventListener("click", () => { row.peeked = true; updateAll(); });
  return row;
});

function selectedKeys(row){
  return row.inputs.filter(x => x.input.checked).map(x => x.choice.key);
}
function computeState(row){
  const cardAnswer = row.card.dataset.answer;
  if (!cardAnswer) return { kind:"none" };
  const answered = cardAnswer.split(",");
  if (sameKeys(answered, row.task.accept)){
    return { kind:"ok", afterPeek: row.achievedKind === "afterPeek" };
  }
  return { kind:"bad", answered };
}

function updateAll(){
  let self = 0, after = 0;
  for (const row of rows){
    const st = computeState(row);
    if (st.kind === "ok"){
      row.result.className = "msg ok";
      row.result.textContent = "○ 正解" + (st.afterPeek ? "（解答表示後に達成）" : "");
      if (st.afterPeek) after++; else self++;
      row.whybox.replaceChildren();
    } else if (st.kind === "bad"){
      row.result.className = "msg bad";
      row.result.textContent = "✕ 不正解";
      row.whybox.replaceChildren(...st.answered.map(key => {
        const c = row.task.choices.find(x => x.key === key);
        return el("p", {}, (c ? c.key : key) + ": " + (c ? c.why : ""));
      }));
    } else {
      row.result.className = "msg";
      row.result.textContent = "";
      row.whybox.replaceChildren();
    }
    const showExpl = row.peeked || st.kind === "ok";
    row.expl.hidden = !showExpl;
    row.expl.textContent = showExpl ? row.task.explanation : "";
    row.peekBtn.disabled = row.peeked;
    row.peekBtn.textContent = row.peeked ? "解答を表示中" : "解答を見る";
    row.mark.textContent = st.kind === "ok" ? (st.afterPeek ? "○（解答後）" : "○") : st.kind === "bad" ? "✕" : "□";
    row.li.classList.toggle("done", st.kind === "ok");
    row.li.classList.toggle("done-after", st.kind === "ok" && st.afterPeek);
  }
  $("count").textContent = "達成 " + (self + after) + " / " + rows.length + "（自力 " + self + "・解答後 " + after + "）";
}

function submit(row){
  const selected = selectedKeys(row);
  if (!selected.length) return; // 未選択のときは判定しない
  row.card.dataset.answer = selected.join(",");
  const ok = sameKeys(selected, row.task.accept);
  row.achievedKind = ok ? (row.peeked ? "afterPeek" : "self") : null;
  updateAll();
  const st = computeState(row);
  if (st.kind === "ok"){
    $("live").textContent = "○ 正解: " + row.task.prompt + (st.afterPeek ? "（解答表示後に達成）" : "");
  } else if (st.kind === "bad"){
    $("live").textContent = "✕ 不正解: " + row.task.prompt;
  }
}

$("reset").addEventListener("click", () => {
  for (const row of rows){
    for (const { input } of row.inputs) input.checked = false;
    delete row.card.dataset.answer;
    row.peeked = false;
    row.achievedKind = null;
    row.hint.open = false;
  }
  $("guide").open = true;
  $("live").textContent = "";
  updateAll();
});

updateAll();
