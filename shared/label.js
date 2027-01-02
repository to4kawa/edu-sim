// label 型の共通部品。ここを直したら node scripts/sync-shared.mjs で教材へ書き写し、版を上げる。
// 教材側で TASKS と UI = { material } を先に定義する。
function parseMapping(text){
  const map = new Map();
  for (const part of String(text).split(",")){
    const eq = part.indexOf("=");
    if (eq < 1) return null;
    map.set(part.slice(0, eq), part.slice(eq + 1));
  }
  return map;
}
function sameMapping(a, b){
  return a && b && a.size === b.size && [...a].every(([k, v]) => b.get(k) === v);
}
for (const task of TASKS){
  const itemIds = task.items.map(item => item.id);
  const categoryIds = task.categories.map(category => category.id);
  console.assert(new Set(itemIds).size === itemIds.length, task.id + ": item ids are unique");
  console.assert(new Set(categoryIds).size === categoryIds.length, task.id + ": category ids are unique");
  const complete = map => map && map.size === itemIds.length && itemIds.every(id => map.has(id)) && [...map.values()].every(c => categoryIds.includes(c));
  console.assert(task.accept.length === 1, task.id + ": label has one accept mapping");
  console.assert(complete(parseMapping(task.accept[0])), task.id + ": accept assigns every item once");
  for (const answer of task.reject){
    console.assert(complete(parseMapping(answer)), task.id + ": reject assigns every item once");
    console.assert(!sameMapping(parseMapping(answer), parseMapping(task.accept[0])), task.id + ": reject differs from accept");
  }
}

const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };

const rows = TASKS.map((task, i) => {
  const categoryText = new Map(task.categories.map(category => [category.id, category.text]));
  const groups = task.items.map(item => {
    const inputs = task.categories.map(category => {
      const input = el("input", { type: "radio", name: task.id + "-" + item.id, value: category.id });
      input.dataset.category = category.id;
      input.setAttribute("aria-label", item.text + "を「" + category.text + "」に分類");
      const label = el("label", { className: "choice" },
        input,
        el("span", { className: "ctext" }, category.text));
      return { category, input, label };
    });
    const fieldset = el("fieldset", { className: "itemgroup" },
      el("legend", {}, item.text),
      ...inputs.map(x => x.label));
    fieldset.dataset.item = item.id;
    return { item, inputs, fieldset };
  });
  const answerBtn = el("button", { type: "button" }, "回答");
  const result = el("div", { className: "msg" });
  result.dataset.result = "";
  const whybox = el("div", { className: "whybox" });
  const hintBody = el("p", {}, task.hint);
  const hint = el("details", { className: "hint" }, el("summary", {}, "ヒント"), hintBody);
  const expl = el("div", { className: "expl", hidden: true });
  const peekBtn = el("button", { type: "button" }, "解答を見る");
  const card = el("article", { className: "qcard" },
    el("h3", {}, (i + 1) + ". " + task.prompt),
    el("p", { className: "material" }, el("span", { className: "mono" }, UI.material), [].concat(task.material).join("\n")),
    ...groups.map(g => g.fieldset),
    el("div", { className: "arow" }, answerBtn),
    result,
    whybox,
    el("div", { className: "subrow" }, hint, peekBtn),
    expl);
  card.dataset.task = task.id;
  $("quiz").append(card);

  const mark = el("span", { className: "mark" }, "□");
  const li = el("li", {}, mark, el("span", {}, (i + 1) + ". " + task.prompt));
  $("tasks").append(li);

  const row = {
    task, categoryText, groups, card, result, whybox, expl, peekBtn, hint, li, mark,
    peeked: false, achievedKind: null
  };
  answerBtn.addEventListener("click", () => submit(row));
  for (const { inputs } of groups){
    for (const { input } of inputs){
      input.addEventListener("change", () => {
        const had = "answer" in card.dataset;
        // Clear the verdict of this task whenever a classification is rewritten.
        delete card.dataset.answer;
        row.achievedKind = null;
        if (had) $("live").textContent = "";
        updateAll();
      });
    }
  }
  peekBtn.addEventListener("click", () => { row.peeked = true; updateAll(); });
  return row;
});

function selectedMapping(row){
  const map = new Map();
  for (const { item, inputs } of row.groups){
    const checked = inputs.find(x => x.input.checked);
    if (!checked) return null;
    map.set(item.id, checked.category.id);
  }
  return map;
}

function mappingText(row, map){
  return row.task.items.map(item => item.id + "=" + map.get(item.id)).join(",");
}

function computeState(row){
  const cardAnswer = row.card.dataset.answer;
  if (!cardAnswer) return { kind: "none" };
  const answered = parseMapping(cardAnswer);
  if (sameMapping(answered, parseMapping(row.task.accept[0]))){
    return { kind: "ok", afterPeek: row.achievedKind === "afterPeek" };
  }
  return { kind: "bad", answered };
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
      const expected = parseMapping(row.task.accept[0]);
      row.whybox.replaceChildren(...row.task.items
        .filter(item => st.answered.get(item.id) !== expected.get(item.id))
        .map(item => el("p", {}, item.text + ": " + item.why)));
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
  const map = selectedMapping(row);
  if (!map){
    row.result.className = "msg";
    row.result.textContent = "未回答の項目があります。すべての項目を選んでください。";
    const missing = row.groups.filter(g => !g.inputs.some(x => x.input.checked)).map(g => g.item.text);
    $("live").textContent = "未回答の項目があります: " + row.task.prompt + "（未回答: " + missing.join("、") + "）";
    return;
  }
  row.card.dataset.answer = mappingText(row, map);
  const ok = sameMapping(map, parseMapping(row.task.accept[0]));
  row.achievedKind = ok ? (row.peeked ? "afterPeek" : "self") : null;
  updateAll();
  const st = computeState(row);
  if (st.kind === "ok"){
    $("live").textContent = "○ 正解: " + row.task.prompt + (st.afterPeek ? "（解答表示後に達成）" : "");
  } else if (st.kind === "bad"){
    const expected = parseMapping(row.task.accept[0]);
    const wrong = row.task.items.filter(item => map.get(item.id) !== expected.get(item.id)).map(item => item.text);
    $("live").textContent = "✕ 不正解: " + row.task.prompt + "（違う項目: " + wrong.join("、") + "）";
  }
}

$("reset").addEventListener("click", () => {
  for (const row of rows){
    for (const { inputs } of row.groups){
      for (const { input } of inputs) input.checked = false;
    }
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
