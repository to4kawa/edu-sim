// order 型の共通部品。ここを直したら node scripts/sync-shared.mjs で教材へ書き写し、版を上げる。
// 教材側で TASKS と UI = { material } を先に定義する。
function sameOrder(a, b){
  return a.length === b.length && a.every((v, i) => v === b[i]);
}
for (const task of TASKS){
  const itemIds = task.items.map(item => item.id);
  console.assert(new Set(itemIds).size === itemIds.length, task.id + ": item ids are unique");
  console.assert(task.accept.length === 1, task.id + ": order has one accept order");
  console.assert(sameOrder(task.accept[0].split(">"), itemIds), task.id + ": accept order matches items order");
  console.assert(sameOrder([...task.initial].sort(), [...itemIds].sort()), task.id + ": initial is a permutation of items");
  console.assert(!sameOrder(task.initial, itemIds), task.id + ": initial differs from accept");
  for (const answer of task.reject){
    const parts = answer.split(">");
    console.assert(sameOrder([...parts].sort(), [...itemIds].sort()), task.id + ": reject is a permutation of items");
    console.assert(!sameOrder(parts, itemIds), task.id + ": reject differs from accept");
  }
}

const $ = id => document.getElementById(id);
const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };

const rows = TASKS.map((task, i) => {
  const byId = new Map(task.items.map(item => [item.id, item]));
  const list = el("ol", { className: "orderlist" });
  const itemEls = new Map();
  for (const itemId of task.initial){
    const item = byId.get(itemId);
    const upBtn = el("button", { type: "button", className: "movebtn" }, "↑");
    upBtn.dataset.move = "up";
    const downBtn = el("button", { type: "button", className: "movebtn" }, "↓");
    downBtn.dataset.move = "down";
    const li = el("li", { className: "orderitem" },
      el("span", { className: "onum" }, ""),
      el("span", { className: "otext" }, item.text),
      upBtn, downBtn);
    li.dataset.item = itemId;
    itemEls.set(itemId, li);
    list.append(li);
  }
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
    list,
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
    task, byId, list, itemEls, card, result, whybox, expl, peekBtn, hint, li, mark,
    peeked: false, achievedKind: null
  };
  renumber(row);
  for (const [itemId, itemEl] of itemEls){
    itemEl.querySelector('[data-move="up"]').addEventListener("click", () => moveItem(row, itemId, -1));
    itemEl.querySelector('[data-move="down"]').addEventListener("click", () => moveItem(row, itemId, 1));
  }
  answerBtn.addEventListener("click", () => submit(row));
  peekBtn.addEventListener("click", () => { row.peeked = true; updateAll(); });
  return row;
});

function renumber(row){
  [...row.list.children].forEach((itemEl, i) => {
    itemEl.querySelector(".onum").textContent = String(i + 1);
    // aria-disabled, not disabled: focus must stay on the button that moved the item to an end.
    itemEl.querySelector('[data-move="up"]').setAttribute("aria-disabled", String(i === 0));
    itemEl.querySelector('[data-move="down"]').setAttribute("aria-disabled", String(i === row.list.children.length - 1));
    const text = row.byId.get(itemEl.dataset.item).text;
    itemEl.setAttribute("aria-label", text + "（" + (i + 1) + "番目）");
    itemEl.querySelector('[data-move="up"]').setAttribute("aria-label", text + "を上へ移動（現在" + (i + 1) + "番目）");
    itemEl.querySelector('[data-move="down"]').setAttribute("aria-label", text + "を下へ移動（現在" + (i + 1) + "番目）");
  });
}

function currentOrder(row){
  return [...row.list.children].map(itemEl => itemEl.dataset.item);
}

function moveItem(row, itemId, dir){
  const itemEl = row.itemEls.get(itemId);
  const sibling = dir < 0 ? itemEl.previousElementSibling : itemEl.nextElementSibling;
  if (!sibling) return;
  if (dir < 0) row.list.insertBefore(itemEl, sibling);
  else row.list.insertBefore(sibling, itemEl);
  renumber(row);
  const had = "answer" in row.card.dataset;
  // Clear the verdict of this task whenever the order is rewritten.
  delete row.card.dataset.answer;
  row.achievedKind = null;
  $("live").textContent = row.byId.get(itemId).text + "を" + (currentOrder(row).indexOf(itemId) + 1) + "番目に移動しました" + (had ? "（判定を消しました）" : "");
  const btn = itemEl.querySelector(dir < 0 ? '[data-move="up"]' : '[data-move="down"]');
  if (btn) btn.focus();
  updateAll();
}

function computeState(row){
  const cardAnswer = row.card.dataset.answer;
  if (!cardAnswer) return { kind: "none" };
  const answered = cardAnswer.split(">");
  if (sameOrder(answered, row.task.accept[0].split(">"))){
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
      const expected = row.task.accept[0].split(">");
      const wrong = st.answered.map((itemId, i) => itemId !== expected[i] ? (i + 1) + "番目" : null).filter(Boolean);
      row.whybox.replaceChildren(el("p", {}, "正しい順序と違う位置: " + wrong.join("、") + "。項目を移動して並べ直してください。"));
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
  const order = currentOrder(row);
  row.card.dataset.answer = order.join(">");
  const ok = sameOrder(order, row.task.accept[0].split(">"));
  row.achievedKind = ok ? (row.peeked ? "afterPeek" : "self") : null;
  updateAll();
  const st = computeState(row);
  if (st.kind === "ok"){
    $("live").textContent = "○ 正解: " + row.task.prompt + (st.afterPeek ? "（解答表示後に達成）" : "");
  } else if (st.kind === "bad"){
    $("live").textContent = "✕ 不正解: " + row.task.prompt + " " + row.whybox.textContent;
  }
}

$("reset").addEventListener("click", () => {
  for (const row of rows){
    for (const itemId of row.task.initial) row.list.append(row.itemEls.get(itemId));
    renumber(row);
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
