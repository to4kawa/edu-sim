#!/usr/bin/env bash
# Build one batch from docs/proposals/batches-19-30.tsv: create (parallel), check, register, commit, push.
# Usage: scripts/run-batch.sh <batch-number>
set -u
cd "$(dirname "$0")/.." || exit 1
B=$1
TSV=${TSV:-docs/proposals/batches-19-30.tsv}
CDP=http://127.0.0.1:9222
# Lesson sources live under lessons/<id>/ (catalog path stays "<id>/").
LESSONS_DIR="lessons"
# Scratch files stay on disk: /tmp is small (tmpfs quota) and fills up.
W=${EDU_TMP:-$HOME/.cache/edu-sim}
mkdir -p docs/sessions "$W/hold" || exit 1
echo ok > "$W/write-test" || { echo "batch $B: cannot write to $W"; exit 1; }
ids=$(awk -F'\t' -v b="$B" '$1==b{print $2}' "$TSV")
[ -z "$ids" ] && { echo "batch $B: no ids"; exit 1; }
# ps の出力から opencode run のプロセス数だけ数える
# shellcheck disable=SC2009
nsess() { ps -eo args | grep -c "^opencode run -s ses_"; }
waitall() { while [ "$(nsess)" -gt 0 ]; do sleep 15; done; }

prompt() {
  local id=$1 line; line=$(awk -F'\t' -v i="$id" '$2==i' "$TSV")
  echo "教材 ${id} を作ってください。計画の行（batch, id, type, prereq, 題材）: ${line}。docs/roadmap-it-ai.md の該当する計画の行も読む。AGENTS.md と common-spec.yaml に従い、同じ型の既存教材を手本に ${LESSONS_DIR}/${id}/index.html と ${LESSONS_DIR}/${id}/spec.yaml だけを作る。正解は node か実際の道具で検算する。検収は静的な確認と検算だけにし、ブラウザ・Playwright・npm run verify・build は実行しない。リポジトリのコピーも作らない（ブラウザ検収は人が Blood Browser で行う）。最後に catalog.jsonl に入れる 1 行（id,path,file,tag,title,desc,color,updated,version 1.0.0,track,level,prereq,tasks,minutes）を報告する。catalog.jsonl と docs は編集しない。"
}

for id in $ids; do
  [ -d "$LESSONS_DIR/$id" ] && continue
  P=$(prompt "$id")
  (set -m; nohup opencode run -s "ses_$id" --title "$id" --auto "$P" > "docs/sessions/$id.log" 2>&1 &)
done
sleep 3; waitall

register() {
  local id=$1 l
  grep -q "\"id\":\"$id\"" catalog.jsonl && return 0
  l=$(node scripts/reported-entry.mjs "$id" "docs/sessions/$id.log")
  [ -n "$l" ] && echo "$l" >> catalog.jsonl
}
btest() { PW_CDP_ENDPOINT=$CDP npx playwright test tests/browser.spec.mjs -g "$1" --workers=2 --reporter=line > "$W/test-$1.txt" 2>&1 && node scripts/check-overflow.mjs "$1" >> "$W/test-$1.txt" 2>&1; }

for id in $ids; do register "$id"; done
node scripts/build-dist.mjs > /dev/null 2>&1
fails=""
for id in $ids; do btest "$id" || fails="$fails $id"; done
node scripts/check-catalog.mjs > "$W/check.txt" 2>&1 || fails="$fails $(rg -o '[a-z0-9]+(-[a-z0-9]+)+' "$W/check.txt" | sort -u | grep -xF -f <(echo "$ids" | tr ' ' '\n') | tr '\n' ' ')"
fails=$(echo "$fails" | tr ' ' '\n' | sort -u | tr '\n' ' ')

# one fix round
if [ -n "${fails// }" ]; then
  for id in $fails; do
    E=$(tail -c 3000 "$W/test-$id.txt"; grep "$id" "$W/check.txt" | head -20)
    P="教材 ${id} の検収で失敗しました。${LESSONS_DIR}/${id}/ だけを直してください。ブラウザ・npm run verify・build は実行しない。catalog の行を変える必要があれば修正後の 1 行（version 1.0.0）を報告する。失敗内容: ${E}"
    (set -m; nohup opencode run -s "ses_$id" --auto "$P" > "docs/sessions/$id.fix.log" 2>&1 &)
  done
  sleep 3; waitall
  for id in $fails; do
    l=$(node scripts/reported-entry.mjs "$id" "docs/sessions/$id.fix.log")
    if [ -n "$l" ]; then grep -v "\"id\":\"$id\"" catalog.jsonl > "$W"/cat && cp "$W/cat" catalog.jsonl; echo "$l" >> catalog.jsonl; fi
    grep -q "\"id\":\"$id\"" catalog.jsonl || register "$id"
  done
  node scripts/build-dist.mjs > /dev/null 2>&1
  still=""
  for id in $fails; do btest "$id" || still="$still $id"; done
  node scripts/check-catalog.mjs > "$W/check.txt" 2>&1 || for id in $fails; do grep -q "$id" "$W/check.txt" && still="$still $id"; done
  for id in $(echo "$still" | tr ' ' '\n' | sort -u); do
    grep -v "\"id\":\"$id\"" catalog.jsonl > "$W"/cat && cp "$W/cat" catalog.jsonl
    rm -rf "$W/hold/$id"; mv "$LESSONS_DIR/$id" "$W/hold/" 2>/dev/null
    echo "HELD $id"
  done
fi

node scripts/check-catalog.mjs || { echo "batch $B: catalog check failed"; exit 1; }
n=$(for id in $ids; do grep -q "\"id\":\"$id\"" catalog.jsonl && echo "$id"; done | wc -l)
# Commit only this batch: other work may share the folder.
paths="catalog.jsonl $TSV"; for id in $ids; do [ -d "$LESSONS_DIR/$id" ] && paths="$paths $LESSONS_DIR/$id"; done
# paths は空白区切りの複数パス
# shellcheck disable=SC2086
git add $paths
git commit -qm "Add batch $B: $n lessons

$(for id in $ids; do grep -q "\"id\":\"$id\"" catalog.jsonl && echo "- $id"; done)

Co-authored-by: Perplexity <noreply@perplexity.ai>" || exit 1
pushed=""
for _ in 1 2 3; do
  git pull -q --rebase --autostash origin master || exit 1
  # Generated from the catalog, so rebuild it after the rebase instead of merging it.
  node scripts/session-table.mjs || echo "batch $B: session table needs a look"
  git add docs/opencode-sessions.md && git commit -q --amend --no-edit
  timeout 300 git push origin HEAD:master && { pushed=1; break; }
done
[ -n "$pushed" ] || { echo "batch $B: push failed"; exit 1; }
echo "BATCH $B DONE: $n/$(echo "$ids" | wc -w) $(git log --oneline -1)"
