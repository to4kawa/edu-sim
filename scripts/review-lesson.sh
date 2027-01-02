#!/usr/bin/env bash
# Independent answer review of one lesson, in a session that did not write it.
# Step 1: solve from question.md only. Step 2: see the key, list real errors.
# Usage: scripts/review-lesson.sh <review-dir> <id>   (after review-export.mjs)
set -u
D=$(cd "$1" && pwd); id=$2; cd "$D/$id" || exit 1
M=opencode-go/muse-ember-1.1
# The flag order keeps these out of run-batch.sh's "opencode run -s ses_" wait.
oc() { timeout 1500 opencode run --title "review $id" -m $M -s "ses_review-$id" --auto "$1" < /dev/null; }
if [ ! -s answers.json ]; then
  oc "あなたは教材の検算者です。このフォルダの question.md だけを読み、学習者として全問を自力で解いてください。このフォルダの外のファイル（教材のリポジトリや答え）は読まない。計算は node などで実際に行う。法令・規格・製品仕様に関わる問いは、公式の情報を Web で確かめてよい。結果を answers.json に書く。形式は配列で、各要素は {\"id\": 問題の id, \"answer\": 文字列, \"confidence\": \"high|medium|low\", \"concern\": 問題文があいまい・事実と違う・答えが一つに決まらない等があれば具体的に、なければ空文字}。answer は、choice 型は key（複数なら a,c のようにカンマ区切り）、scenario 型は選ぶ option の id を > でつなぐ、order 型は項目の id を正しいと考える順に > でつなぐ、value 型は値、command 型は入力するコマンド。" > solve.log 2>&1
fi
[ -s answers.json ] || { echo "NOANSWER $id"; exit 1; }
cp answers.json answers.first.json; cp "$D/.keys/$id.md" key.yaml
oc "次に key.yaml（教材の正解 accept、不正解の例 reject、解説 why・answer など）を読み、あなたの answers.json と全問を突き合わせてください。answers.json は書き換えない。あなたの答えに合わせる必要も、教材に合わせる必要もない。どちらが正しいかを根拠で判断する。解説の文章に事実の誤りがないかも全部見る。法令・規格・製品仕様は公式の情報を Web で確かめ、URL を控える。報告するのは、学習者が間違ったことを覚える、または正しく考えても不正解になる実害のあるものだけ。言い回しの好みや改善案は書かない。結果を review.json に書く。形式は {\"mismatches\": [{\"id\", \"mine\", \"key\", \"who_is_right\": \"lesson|solver|ambiguous\", \"reason\"}], \"errors\": [{\"id\", \"where\": \"accept|why|prompt|material\", \"severity\": \"high|medium\", \"quote\": 該当の文, \"problem\", \"evidence\": 根拠や URL, \"fix\": 直し方}]}。なければ空配列。" > review.log 2>&1
[ -s review.json ] && node -e 'JSON.parse(require("fs").readFileSync("review.json"))' 2>/dev/null && echo "OK $id" || echo "NOREVIEW $id"
