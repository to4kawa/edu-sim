# edu-sim

ブラウザだけで動く学習シミュレータ集。各ページは単一 HTML・外部依存なし。

- `cisco-router/` — Cisco IOS ルータ基礎(hostname / interface / ip address / no shutdown / show / ping / write memory)
- `wireshark/` — Wireshark 表示フィルタ基礎(26パケット、ARP/DNS/TCP/HTTP/TLS/ICMP)
- `splunk/` — Splunk SPL 基礎(48ログ、index= / stats / sort / head / table / top)
- `subnet/` — IPv4 アドレスとサブネット設計(計算 6 問、192.168.10.0/24 の VLSM 割り当て)
- `windows-eventlog/` — Windows イベントログと AD 基礎(58イベント、Get-WinEvent -FilterHashtable / Where-Object / Group-Object / Sort-Object、4625 ログオン失敗の追跡)

各フォルダに `spec.yaml`(`schema: sim-spec/v1`)があり、AI が HTML を再生成するための仕様書になっている。

## 配布サイトの一覧（catalog.jsonl）

このサイトは教材を配布するためのものです。各教材は HTML 1 ファイルに必ず収め、利用者はダウンロードして個別にオフラインで使います。

トップページのカードは `catalog.jsonl` から表示します。1 行に 1 教材の JSON オブジェクトを書き、行の順序が表示順になります。空行と `#` で始まるコメント行は無視されます。

```jsonl
{"id":"splunk","path":"splunk/","file":"index.html","tag":"Splunk SPL","title":"SPL 基礎","desc":"web / firewall / auth の48ログを対象に、index=・stats count by・sort・head などの SPL を書く練習。","color":"#f181b3","updated":"2026-12-31","version":"1.0.0","track":"security","level":2,"prereq":[],"tasks":6,"minutes":15}
```

| フィールド | 必須 | 内容 |
| --- | --- | --- |
| `id` | ○ | 重複しない識別子。ダウンロード時のファイル名は `<id>.html` |
| `path` | ○ | 教材フォルダ（末尾に `/`。例: `splunk/`） |
| `file` | ○ | HTML ファイル名（通常は `index.html`） |
| `tag` | ○ | カードに表示する分類 |
| `title` | ○ | タイトル |
| `desc` | ○ | 説明（日本語） |
| `color` | ○ | 分類表示の色（16進カラー） |
| `author` | | 作成者 |
| `updated` | ○ | 更新日（`YYYY-MM-DD`）。版を上げたときだけ変更する |
| `version` | ○ | 版（`"MAJOR.MINOR.PATCH"` 形式の文字列）。`spec.yaml` と HTML の `data-version` に同じ値を書く |
| `track` | ○ | 分野の id（`tracks.json` の一覧から 1 つ: `intro` 入門 / `fe` 基本情報 / `network` ネットワーク / `security` セキュリティ / `cloud` クラウド / `data` データと統計 / `ml` 機械学習 / `llm` LLM・AIエージェント）。表示名・色は `tracks.json` で決め、新しい分野を足すときもそこに書く |
| `level` | ○ | 難易度（1〜3 の整数。1 が入門・基礎） |
| `prereq` | ○ | 前提教材の `id` の配列（なければ `[]`）。書けるのはカタログにある `id` だけで、循環があってはいけない |
| `tasks` | ○ | 問題数（`spec.yaml` の `tasks` の数と一致させる。`tasks` を持たない `subnet` は `quiz` と `allocation` の課題数の合計） |
| `minutes` | ○ | 目安の所要時間（分数の整数） |

分野の一覧（表示名・色）はカタログとは別にルートの `tracks.json` に、コース（基本情報コース・AI 入門コース）の順番はルートの `courses.json` に置きます。トップページは `tracks.json` の順に分野ごとへ教材を並べ、`courses.json` のコースへリンクします。

### 問題の型（`tasks[].type`）

`spec.yaml` の各タスクは次の 4 型のいずれかです（決まりは `common-spec.yaml` の `spec_fields`・`answering`・`dom` が正）。HTML では各タスクの容器に `data-task="<id>"`、判定結果の要素に `data-result` を付け、ブラウザテストはその形で操作します。

| 型 | 答え方 | `accept` / `reject` |
| --- | --- | --- |
| `value` | 値を 1 つ入力して「回答」 | 回答の文字列 |
| `command` | コマンドや式を実行 | 実行する文字列 |
| `choice` | 選択肢を選んで「回答」ボタンで判定 | 正解・不正解の選び方。複数選択は `"a,c"` のように key をカンマ区切りで 1 要素にし、順不同で判定します |
| `scenario` | 場面を順に進めます（途中で戻れず、進めた経路は履歴として画面に残ります） | 正解・不正解の経路（選択肢 id を `>` でつないだ文字列）。`required` をすべて含み `forbidden` を含まない経路が「○ 達成」、そうでなければ「✕ 未達成」です |

- `choice` の欄: `choices`（各要素は `key`（a〜の英字）・`text`・理由の `why`）、`multiple`（true/false）。不正解のときは、選んだ選択肢ごとに `why` を 1 行出します。`multiple` が false のとき `accept` は 1 要素・key 1 つだけです。
- `scenario` の欄: `steps`（各段階の `id`・状況文の `text`・`options`。選択肢ごとに `next`（次の段階の id か `end`）・状態変化の `effects`（影響範囲・復旧・証拠保全などの数値や真偽）・`why`）、`required`（最後までに必ずとる行動の選択肢 id）、`forbidden`（とってはいけない行動の id）。選べる要素は `data-choice="<key>"`（choice）と `data-option="<id>"`（scenario）で示します。未達成のときは、欠けた必須行動ととってしまった禁止行動を文字で出します。
- どちらの型も、未選択・未回答では判定せず、ヒントは最初閉じて答えを書かず、正解と解説は正解したあとか「解答を見る」を押したときに出します。`role="status"` はページに 1 か所だけです。

### 教材の追加方法

1. `common-spec.yaml` に従い、単一の `index.html` と `spec.yaml` を入れたフォルダを置く。HTML は外部ファイルやネットワークに依存しない 1 ファイルにする。
2. `catalog.jsonl` の末尾に 1 行追加する（`track`・`level`・`prereq`・`tasks`・`minutes` も含める。`tasks` は `spec.yaml` の問題数に合わせる）。トップの `index.html` を編集する必要はない。新しい分野を作る場合は `tracks.json` に足し、コースに入れる場合は `courses.json` の `lessons` に足す。
3. リポジトリのルートで初回のみ `npm install` を実行してから、`node scripts/check-catalog.mjs` を実行し、エラーがないことを確認する。

### チェック内容

`scripts/check-catalog.mjs` は `common-spec.yaml` の `testing.static` に従って確認します。YAML の読み込みにだけ `js-yaml` を使います（教材自体は依存なし）。

- 全教材：カタログの必須項目と重複、ファイルの有無、単一 HTML、サイズ（100KB 超は警告）、`version` が `catalog.jsonl`・`spec.yaml`・HTML の `data-version` で一致すること。
- 分野・コース：`track` が `tracks.json` の id であること、`level` が 1〜3、`minutes` が正の整数であること、`prereq` が実在する id の配列で循環がないこと、`tasks` が `spec.yaml` の問題数と一致すること、`courses.json` の `lessons` が実在し重複がないこと（`tracks.json`・`courses.json` 自体の形式も検査します）。
- 新規教材：上記に加えて、`spec.yaml` の `spec_fields`（`case_sensitive`、各タスクの `id`・`type`・`accept`・`reject`、choice 型の `choices`・`multiple`、scenario 型の `steps`・`required`・`forbidden`）を検査します。choice は key の重複がないこと・`accept` と `reject` の key が `choices` にあること・`multiple` が false なら `accept` が 1 要素で key 1 つであること、scenario は `steps` の `next` が段階 id か `end` で到達できない段階がないこと・`required` と `forbidden` の id が実在すること・`accept` の経路が実際にたどれて必須を満たし禁止を含まず、`reject` の経路はたどれて条件を満たさないことを確かめます。HTML の `role="status"` が 1 か所だけであることも確認します。
- `common-spec.yaml` の `scope.legacy.lessons` にある既存教材は、カタログの `id` で判定します。仕様に合わせて直したら、この一覧から外してください。

エラーがあれば終了コード 1、警告だけなら 0 で終了します。`--strict` を付けると警告もエラーとして扱います。

### ビルドとブラウザテスト

リポジトリのルートで順に実行します。

```sh
npm install                                    # 初回のみ
npx playwright install chromium                # 初回のみ（CI では --with-deps 付きでインストール）
npm run check                                  # scripts/check-catalog.mjs（上のチェック内容）
node scripts/check-version-bump.mjs            # 版上げ検査。基準コミットは引数で指定でき、既定は origin/master
npm run build                                  # scripts/build-dist.mjs → dist/
npm run test:browser                           # Playwright（chromium）で tests/ のブラウザテスト
npm run verify                                 # check → 版上げ検査 → build → ブラウザテストを一度に実行（pre-push で自動実行）
```

- `npm run build` の公開対象はフォルダの走査ではなく `catalog.jsonl` から決まります。ルートの `index.html`・`catalog.jsonl`・`tracks.json`・`courses.json`・`404.html`・`common-spec.yaml` と、カタログの各行の `path` + `file` と `path` + `spec.yaml` を `dist/` に集め、そこへ生成物（コースページ `dist/courses/<id>/index.html` と、まとめてダウンロードの `dist/downloads/edu-sim-all.zip`・`dist/downloads/<track>.zip`。zip の中身は各教材を `<id>.html` としたもので、無圧縮 stored 形式で Node 標準機能だけで作ります）を加えます。カタログ・`tracks.json`・`courses.json` と新着バッジの基準日（ビルド日のUTC日付）は `dist/index.html` とコースページに埋め込むので、`dist/index.html` は `file://` で開いても一覧が出ます（HTTP では今までどおり JSON を読み、失敗したら埋め込みデータに切り替えます）。新着・更新の印は、ビルド日から14日以内に更新された教材のうち、カタログの後ろの行（新しく足した順）から最大8本までに付けます。カタログにあってファイルが無い教材があればビルドは失敗し、カタログに無いフォルダは公開されません。最後に許可リスト検査で、公開対象外のファイルが `dist/` に入っていないことも確かめます。
- 版上げ検査（`scripts/check-version-bump.mjs`）は基準コミットと比べ、教材の `index.html` か `spec.yaml` が変わったのに `version` が上がっていなければエラー、版を上げたのにカタログの `updated` が変わっていなければエラーにします。基準コミットが無い場合（初回など）はスキップします。CI では push 前のコミット（`github.event.before`）を基準にします。
- ブラウザテスト（`tests/browser.spec.mjs`、要 `npm run build`）は `dist/` を `file://` で開き（オフライン動作の確認）、カタログの全教材についてコンソールエラーがないことと、幅 375px で横にはみ出さないことを確かめます。`common-spec.yaml` の legacy 以外の教材は `spec.yaml` の `tasks` を読み、value 型は各 `accept` が「○ 正解」・各 `reject` が「✕ 不正解」になること、command 型は `accept` で対象タスクが「○ 達成」・`reject` で対象タスクが達成されないことを確かめます。choice 型は `accept` の選び方で「○ 正解」・`reject` で「✕ 不正解」に、scenario 型は `accept` の経路をたどって「○ 達成」・`reject` の経路で「✕ 未達成」になることも確かめます。トップページとコースページのテスト（`tests/site.spec.mjs`）は、`file://` と HTTP の両方で一覧・コースが出ること、分野の絞り込みと検索で件数が変わること、375px ではみ出さないこと、コンソールエラーがないこと、zip の中身の件数がカタログと一致することを確かめます。
- 手元では Blood Browser（127.0.0.1:9222 の CDP）が動いていれば、`npm run test:browser` が自動でそれにつなぎます（CI ではつながず、同梱の Chromium を使います）。同梱の Chromium を強制したいときは `PW_CDP_ENDPOINT=off`、別の接続先は `PW_CDP_ENDPOINT=<URL>` を指定します。テストごとに新しい context を作って閉じるので、Blood Browser の既存のタブには触りません。
- `npm install` で git の pre-push フック（`.githooks/pre-push`）が有効になり、push の前に `npm run verify` が自動で動きます。失敗すると push を止めます（緊急時のみ `git push --no-verify`）。
- Lightpanda（`http://127.0.0.1:9223`）は `file://` とレイアウト計測に対応していないため、このテストには使わないでください。

トップページをローカルで確認するには `npm run build` の後に `dist/index.html` を開いてください（`file://` でも埋め込みデータで一覧が出ます）。配信して cross-check する場合は `dist/` を HTTP サーバーで配信してください（例: `python -m http.server 8000 --directory dist`）。

配布: https://edu-sim.to4kawa.dev/

デプロイ: GitHub Actions が `npm run check` → 版上げ検査（`scripts/check-version-bump.mjs`）→ `npm run build`（`scripts/build-dist.mjs`）→ Playwright のブラウザテスト（`npm run test:browser`、ブラウザのインストール込み）の順に実行し、通ったら Cloudflare Pages へデプロイします。公開対象はトップページ・`catalog.jsonl`・`tracks.json`・`courses.json`・`404.html`・`common-spec.yaml`・カタログにある各教材の `index.html` と `spec.yaml`・生成したコースページとダウンロード用 zip のみです（`.assetsignore` は Pages デプロイでは効かないため、許可リスト方式にしています）。手順の詳細は上の「ビルドとブラウザテスト」を見てください。

注意: 削除したファイルが Pages の保持コピーとして最大7日間カスタムドメインで残ることがあります（ゾーンキャッシュのpurgeでは消えません）。急ぐ場合はWAFカスタムルールで該当パスをBlockしてください。また、GitHub Actionsデプロイとの二重化を避けるため、PagesのGit連携のAutomatic deploymentsは切った状態を維持してください。
