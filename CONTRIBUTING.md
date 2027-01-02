# 教材を作る・直す人へ

サイトの紹介は [README.md](README.md) にあります。作業の決まりは [AGENTS.md](AGENTS.md) に従います。

## ディレクトリ構成

```
.
├── lessons/<id>/        教材のソース（index.html と spec.yaml）。1 教材 = 1 フォルダ
├── functions/           問い合わせフォームの受け口（Cloudflare Pages Functions。docs/contact-form.md 参照）
├── shared/              教材へ書き写す共通部品（choice.js・choice-css.css・scenario.js・order.js・order-css.css・label.js・label-css.css・minipy.js）。scripts/sync-shared.mjs で同期する
├── site/                トップサイトのソース（index.html / 404.html / tracks.json / courses.json / favicon.ico）
├── catalog.jsonl        教材の一覧（1 行 = 1 教材）。公開 URL の <id>/index.html はここで決まる
├── common-spec.yaml     教材が従う共通の決まり（作り方の正）
├── scripts/             検査・ビルドのスクリプト（check-catalog / check-version-bump / check-tasks / build-dist / run-batch）
├── tests/               Playwright のブラウザテスト（教材テストとサイトテスト）
├── docs/                ロードマップ、カリキュラム、セッション管理などの文書
├── dist/                ビルド成果物（npm run build で生成。公開される構成は次の節）
└── .githooks/           pre-push フック（push 前にカタログ・版・ビルドを確認）
```

教材の公開 URL と `dist/` の構成は従来どおりです（例：`https://edu-sim.to4kawa.dev/subnet/index.html` は `dist/subnet/index.html`）。ソース上の場所が `lessons/<id>/`、トップサイトのソースが `site/` になっただけです。`catalog.jsonl` の `path` も従来どおり `<id>/` のままです。

## 配布サイトの一覧（catalog.jsonl）

このサイトは教材を配布するためのものです。トップページのカードは `catalog.jsonl` から表示します。1 行に 1 教材の JSON オブジェクトを書き、行の順序が表示順になります。空行と `#` で始まるコメント行は無視されます。

```jsonl
{"id":"splunk","path":"splunk/","file":"index.html","tag":"セキュリティ Splunk","title":"SPL 基礎","desc":"web / firewall / auth の48ログを対象に、index=・stats count by・sort・head などの SPL を書く練習。","color":"#f181b3","updated":"2026-12-31","version":"1.0.0","track":"security","level":2,"prereq":[],"tasks":6,"minutes":15}
```

| フィールド | 必須 | 内容 |
| --- | --- | --- |
| `id` | ○ | 重複しない識別子。ソースは `lessons/<id>/`、ダウンロード時のファイル名は `<id>.html` |
| `path` | ○ | 公開パス（末尾に `/`。例: `splunk/`）。ソースは `lessons/` + この値 |
| `file` | ○ | HTML ファイル名（通常は `index.html`） |
| `tag` | ○ | カードに表示する分類。「大分類」か「大分類 小分類」で、大分類は `common-spec.yaml` の `catalog_tag.majors` から選ぶ |
| `title` | ○ | タイトル |
| `desc` | ○ | 説明（日本語） |
| `color` | ○ | 分類表示の色（16進カラー） |
| `author` | | 作成者 |
| `updated` | ○ | 更新日（`YYYY-MM-DD`）。版を上げたときだけ変更する |
| `version` | ○ | 版（`"MAJOR.MINOR.PATCH"` 形式の文字列）。`spec.yaml` と HTML の `data-version` に同じ値を書く |
| `track` | ○ | 分野の id は `site/tracks.json` の一覧から 1 つ（`intro` 入門 / `fe` 基本情報 / `network` ネットワーク / `security` セキュリティ / `cloud` クラウド / `data` データと統計 / `ml` 機械学習 / `llm` LLM・AIエージェント）。表示名・色は `site/tracks.json` で決め、新しい分野を足すときもそこに書く |
| `level` | ○ | 難易度（1〜3 の整数。1 が入門・基礎） |
| `prereq` | ○ | 前提教材の `id` の配列（なければ `[]`）。書けるのはカタログにある `id` だけで、循環があってはいけない |
| `tasks` | ○ | 問題数（`spec.yaml` の `tasks` の数と一致させる。`tasks` を持たない `subnet` は `quiz` と `allocation` の課題数の合計） |
| `minutes` | ○ | 目安の所要時間（分数の整数） |

分野の一覧（表示名・色）は `site/tracks.json` に、コースの順番は `site/courses.json` に置きます（`group` はトップページの見出し。同じコースの中では、前提の教材を先に置きます。順番が逆だと検査でエラーになります）。トップページは `tracks.json` の順に分野ごとへ教材を並べ、`courses.json` のコースへリンクします。各コースの `next`(任意)は次に進むコースの id の配列で、コースのページの末尾に出ます。トップの「ここから」は `site/index.html` に直接書いています。

## 教材の作り方

決まりは `common-spec.yaml` が正です。各教材は `lessons/<id>/index.html`（単一 HTML、外部依存なし、100KB 以下）と `lessons/<id>/spec.yaml`（`schema: sim-spec/v1`）で構成し、`spec.yaml` から HTML を再生成できる形にします。同じ型の既存教材（例：`lessons/subnet/` は value 型、`lessons/splunk/` は command 型）を作り方の手本にしてください。

問題の型は 5 つあります（`spec.yaml` の各タスクの `type`。決まりは `common-spec.yaml` の `spec_fields`・`answering`・`dom` が正）。HTML では各タスクの容器に `data-task="<id>"`、判定結果の要素に `data-result` を付け、ブラウザテストはその形で操作します。

| 型 | 答え方 | `accept` / `reject` |
| --- | --- | --- |
| `value` | 値を 1 つ入力して「回答」 | 回答の文字列 |
| `command` | コマンドや式を実行 | 実行する文字列 |
| `choice` | 選択肢を選んで「回答」ボタンで判定 | 正解・不正解の選び方。複数選択は `"a,c"` のように key をカンマ区切りで 1 要素にし、順不同で判定します |
| `scenario` | 場面を順に進めます（途中で戻れず、進めた経路は履歴として画面に残ります） | 正解・不正解の経路（選択肢 id を `>` でつないだ文字列）。`required` をすべて含み `forbidden` を含まない経路が「○ 達成」、そうでなければ「✕ 未達成」です |
| `order` | 項目を上下ボタンで並べ替えて「回答」ボタンで判定 | 正解・不正解の順（項目 id を `>` でつないだ文字列）。`accept` は 1 つだけです |
| `label` | 項目ごとにカテゴリを 1 つ選んで「回答」ボタンで判定 | 正解・不正解の分類対応（`項目id=カテゴリid` をカンマで並べた文字列）。`accept` は 1 つだけです |

- `choice` の欄: `choices`（各要素は `key`（a〜の英字）・`text`・理由の `why`）、`multiple`（true/false）。不正解のときは、選んだ選択肢ごとに `why` を 1 行出します。`multiple` が false のとき `accept` は 1 要素・key 1 つだけです。
- `scenario` の欄: `steps`（各段階の `id`・状況文の `text`・`options`。選択肢ごとに `next`（次の段階の id か `end`）・状態変化の `effects`（影響範囲・復旧・証拠保全などの数値や真偽）・`why`）、`required`（最後までに必ずとる行動の選択肢 id）、`forbidden`（とってはいけない行動の id）。選べる要素は `data-choice="<key>"`（choice）と `data-option="<id>"`（scenario）で示します。未達成のときは、欠けた必須行動ととってしまった禁止行動を文字で出します。
- `order` の欄: `items`（各要素は `id`・`text`、正解の順に書く）、`initial`（最初に表示する順）。移動ボタンは `data-move`、項目は `data-item` で示します。不正解のときは正しい順序と違う位置を文字で出します。
- `label` の欄: `categories`（各要素は `id`・`text`）、`items`（各要素は `id`・`text`・見直す観点の `why`。`why` に正しい区分は書きません）。項目は `data-item`、カテゴリのラジオは `data-category` で示します。不正解のときは、誤分類した項目ごとに `why` を 1 行出します。
- どの型も、未選択・未回答では判定せず、ヒントは最初閉じて答えを書かず、正解と解説は正解したあとか「解答を見る」を押したときに出します。`role="status"` はページに 1 か所だけです。

共通部品: `choice` 型の判定と表示は `shared/choice.js` が正です。教材の `<script>` に `TASKS` と `UI`（資料の見出し `material`、選択欄の説明 `single` / `multi`）を定義し、その後ろに `/* shared:choice begin */` と `/* shared:end */` の 2 行を置いて `node scripts/sync-shared.mjs` を実行すると中身が書き込まれます。HTML は 1 ファイルのまま単独で動きます。目印の間は手で直さず、共通部品を直して同期し、使っている教材の版を上げてください（`npm run check` が食い違いを検出します）。今使っているのは <!-- counts:choice:start -->199本<!-- counts:choice:end -->です。
共通部品: `choice` 型の判定と表示は `shared/choice.js` が正です。教材の `<script>` に `TASKS` と `UI`（資料の見出し `material`、選択欄の説明 `single` / `multi`）を定義し、その後ろに `/* shared:choice begin */` と `/* shared:end */` の 2 行を置いて `node scripts/sync-shared.mjs` を実行すると中身が書き込まれます。`choice` 型の共通スタイルは `shared/choice-css.css` が正です（教材の `<style>` に `/* shared:choice-css begin */` と `/* shared:end */` の目印を置き、同じ手順で同期します。今使っているのは <!-- counts:choice-css:start -->141本<!-- counts:choice-css:end -->です）。HTML は 1 ファイルのまま単独で動きます。目印の間は手で直さず、共通部品を直して同期し、使っている教材の版を上げてください（`npm run check` が食い違いを検出します）。今使っているのは <!-- counts:choice:start -->85本<!-- counts:choice:end -->です。
共通部品: `choice` 型の判定と表示は `shared/choice.js` が正です。教材の `<script>` に `TASKS` と `UI`（資料の見出し `material`、選択欄の説明 `single` / `multi`）を定義し、その後ろに `/* shared:choice begin */` と `/* shared:end */` の 2 行を置いて `node scripts/sync-shared.mjs` を実行すると中身が書き込まれます。`scenario` 型の判定と表示も同じ手順で `shared/scenario.js` が正です（教材側で `TASKS`（steps・initial_state・required・forbidden・accept・reject）を定義し、`/* shared:scenario begin */` と `/* shared:end */` の目印を置きます。今使っているのは <!-- counts:scenario:start -->25本<!-- counts:scenario:end -->です）。`order` 型の判定と表示も同じ手順で `shared/order.js` が正です（教材側で `TASKS`（items・initial・accept・reject）と `UI`（material）を定義し、`/* shared:order begin */` と `/* shared:end */` の目印を置きます。スタイルは `shared/order-css.css` です。今使っているのは <!-- counts:order:start -->1本<!-- counts:order:end -->です）。`label` 型の判定と表示も同じ手順で `shared/label.js` が正です（教材側で `TASKS`（categories・items・accept・reject）と `UI`（material）を定義し、`/* shared:label begin */` と `/* shared:end */` の目印を置きます。スタイルは `shared/label-css.css` です。今使っているのは <!-- counts:label:start -->1本<!-- counts:label:end -->です）。HTML は 1 ファイルのまま単独で動きます。目印の間は手で直さず、共通部品を直して同期し、使っている教材の版を上げてください（`npm run check` が食い違いを検出します）。今使っているのは <!-- counts:choice:start -->78本<!-- counts:choice:end -->です。

学習記録サイトとの約束: 別サイトの学習記録が、問題一覧（`#tasks > li`）と達成の印（`done`、解答を見た後は `done-after` も）を読みます。ブラウザテストが教材ごとに確かめます。計算問題を別の数字で解き直せる教材には「別の数字でもう一度」（`#reroll`）があり、手本は `lessons/fe-radix/` です。

教材の追加方法:

1. `common-spec.yaml` に従い、`lessons/<id>/index.html` と `lessons/<id>/spec.yaml` を置く。HTML は外部ファイルやネットワークに依存しない 1 ファイルにする。
2. `catalog.jsonl` の末尾に 1 行追加する（`path` は `<id>/` のまま。`track`・`level`・`prereq`・`tasks`・`minutes` も含める。`tasks` は `spec.yaml` の問題数に合わせる）。トップの `site/index.html` を編集する必要はない。新しい分野を作る場合は `site/tracks.json` に足し、コースに入れる場合は `site/courses.json` の `lessons` に足す。
3. リポジトリのルートで初回のみ `npm install` を実行してから、`npm run check`（カタログ検査・共通部品の同期検査・lint）を実行し、エラーがないことを確認する。

## 検査とデプロイの流れ

教材の追加・変更を終えたら、次をすべて通します。

```sh
npm install                                    # 初回のみ（pre-push フックも有効化される）
npx playwright install chromium                # 初回のみ（CI では --with-deps 付きでインストール）
npm run verify                                 # check → 版上げ検査 → build → 変えた教材のブラウザテスト
npm run verify:all                             # 同じ検査を全教材に行う（時間がかかる）
```

`npm run verify` は次の順で実行します。

0. `npm run lint`：`scripts/`・`shared/`・`tests/` の JS を ESLint、`scripts/*.sh` と `.githooks/pre-push` を ShellCheck で検査します。
1. `scripts/check-catalog.mjs`：`common-spec.yaml` の `testing.static` に従い、カタログの必須項目と重複、ファイルの有無、単一 HTML、サイズ（100KB 超は警告）、`version` が `catalog.jsonl`・`spec.yaml`・HTML の `data-version` で一致すること、`track`・`level`・`prereq`・`tasks`・`minutes` の決まり、`spec.yaml` の `spec_fields`、HTML の `role="status"` が 1 か所だけであることなどを確かめます。また `scripts/check-tasks.mjs` が、TASKS の目印がある choice・scenario 教材について HTML の TASKS と `spec.yaml` の `tasks` の一致（choice の accept 表記と material の配列、scenario の initial_state の名前の違いは正規化して比べます）と、scenario の経路（到達できない段階・循環・実在しない id・accept/reject の経路・required/forbidden）を確かめます（単体でも `node scripts/check-tasks.mjs [--all | id1,id2,...]` で実行できます）。YAML の読み込みにだけ `js-yaml` を使います（教材自体は依存なし）。
2. 版上げ検査（`scripts/check-version-bump.mjs`）：基準コミット（引数で指定でき、既定は `origin/master`。CI では push 前のコミット）と比べ、教材の `index.html` か `spec.yaml` が変わったのに `version` が上がっていなければエラー、版を上げたのにカタログの `updated` が変わっていなければエラーにします（フォルダの移動だけの変更は版上げ不要として扱います）。基準コミットが無い場合（初回など）はスキップします。
3. `npm run build`（`scripts/build-dist.mjs`）：公開対象をフォルダ走査ではなく `catalog.jsonl` から決め、`site/` とルートの各ファイル、`lessons/<id>/` の各教材（公開パスは `<id>/index.html`・`<id>/spec.yaml` のまま）を `dist/` に集め、そこへ生成物（コースページ `dist/courses/<id>/index.html` と、まとめてダウンロードの `dist/downloads/edu-sim-all.zip`・`dist/downloads/<track>.zip`。zip の中身は各教材を `<id>.html` としたもので、無圧縮 stored 形式で Node 標準機能だけで作ります）を加えます。カタログ・`site/tracks.json`・`site/courses.json` と新着バッジの基準日（ビルド日の UTC 日付）は `dist/index.html` とコースページに埋め込むので、`dist/index.html` は `file://` で開いても一覧が出ます（HTTP では JSON を読み、失敗したら埋め込みデータに切り替えます）。新着・更新の印は、ビルド日から 14 日以内に更新された教材のうち、カタログの後ろの行（新しく足した順）から最大 8 本までに付けます。カタログにあってファイルが無い教材があればビルドは失敗し、カタログに無いフォルダは公開されません。最後に許可リスト検査で、公開対象外のファイルが `dist/` に入っていないことも確かめます。
4. ブラウザテスト（`npm run test:browser`、`tests/browser.spec.mjs` と `tests/site.spec.mjs`、要 `npm run build`）：`dist/` を `file://` で開き（オフライン動作の確認）、カタログの全教材についてコンソールエラーがないことと、幅 375px で横にはみ出さないことを確かめます。`common-spec.yaml` の legacy 以外の教材は `lessons/<id>/spec.yaml` の `tasks` を読み、value 型は各 `accept` が「○ 正解」・各 `reject` が「✕ 不正解」になること、command 型は `accept` で対象タスクが「○ 達成」・`reject` で対象タスクが達成されないことを確かめます。choice 型は `accept` の選び方で「○ 正解」・`reject` で「✕ 不正解」に、scenario 型は `accept` の経路をたどって「○ 達成」・`reject` の経路で「✕ 未達成」になることも確かめます。トップページとコースページのテストは、`file://` と HTTP の両方で一覧・コースが出ること、分野の絞り込みと検索で件数が変わること、375px ではみ出さないこと、コンソールエラーがないこと、zip の中身の件数がカタログと一致することを確かめます。
   - 手元では Blood Browser（127.0.0.1:9222 の CDP）が動いていれば、`npm run test:browser` が自動でそれにつなぎます（CI ではつながず、同梱の Chromium を使います）。同梱の Chromium を強制したいときは `PW_CDP_ENDPOINT=off`、別の接続先は `PW_CDP_ENDPOINT=<URL>` を指定します。テストごとに新しい context を作って閉じるので、Blood Browser の既存のタブには触りません。
   - Lightpanda（`http://127.0.0.1:9223`）は `file://` とレイアウト計測に対応していないため、このテストには使わないでください。

- ブラウザテストは、教材を作った時・直した時に 1 回だけ行います。教材は 1 本ずつ独立した HTML で、変えなければ結果も変わらないためです。`npm run verify` は、`origin/master` から分かれたあとにこのブランチで変えた教材だけを対象にします。全教材を回すのは `npm run verify:all` だけです（`scripts/build-dist.mjs` を変えて公開物が変わるときは実行してください）。
- pre-push：`npm install` で `.githooks/pre-push` が有効になり、push の前にカタログ検査・lint・版上げ検査・ビルドだけが自動で動きます（`npm run check:push`、数秒）。
- デプロイ：push されると GitHub Actions が `npm run check` → 版上げ検査 → `npm run build` の順に実行し、通ったら Cloudflare Pages へデプロイします。実行中のデプロイは中止せず、後から来た push は最新の 1 件だけが待ちます。公開対象はトップページ・`catalog.jsonl`・`tracks.json`・`courses.json`・`404.html`・`favicon.ico`・`common-spec.yaml`・カタログにある各教材の `index.html` と `spec.yaml`・生成したコースページとダウンロード用 zip のみです（`.assetsignore` は Pages デプロイでは効かないため、許可リスト方式にしています）。

### 教材のPRをマージした後の整理

マージ担当の定型作業は `scripts/finish-merge.mjs` で行います。

```sh
# マージ済み教材の行を next.tsv から消し、コース未登録なら courses.json へ登録し、README などの件数を書き直して verify まで実行する
node scripts/finish-merge.mjs <教材id>... [--course <コースid>] [--after <教材id>]
# master を取り込んで catalog.jsonl に競合が残ったとき、両側の行を id で和集合にする（catalog.jsonl は merge=union のため、同じ id の古い版と新しい版が2行残る形が普通です。その場合は version（次に updated）が新しい行を採用します。両方が同じ版・同じ updated なのに中身が違うときだけエラーにします）
node scripts/finish-merge.mjs --resolve-catalog
```

手元で master を取り込むと、`.githooks/post-merge` が `--resolve-catalog` を自動で実行し、古い行を消すコミットを足します（`npm install` で有効。競合が残って手で解いたマージでは動かないので、その場合は上のコマンドを実行してください）。

書かずに内容だけ確認するときは `--dry-run`、verify を省くときは `--no-verify` を付けます。

トップページをローカルで確認するには `npm run build` の後に `dist/index.html` を開いてください（`file://` でも埋め込みデータで一覧が出ます）。配信して cross-check する場合は `dist/` を HTTP サーバーで配信してください（例: `python -m http.server 8000 --directory dist`）。

注意: 削除したファイルが Pages の保持コピーとして最大7日間カスタムドメインで残ることがあります（ゾーンキャッシュのpurgeでは消えません）。急ぐ場合はWAFカスタムルールで該当パスをBlockしてください。また、GitHub Actionsデプロイとの二重化を避けるため、PagesのGit連携のAutomatic deploymentsは切った状態を維持してください。
