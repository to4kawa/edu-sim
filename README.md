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
{"id":"splunk","path":"splunk/","file":"index.html","tag":"Splunk SPL","title":"SPL 基礎","desc":"web / firewall / auth の48ログを対象に、index=・stats count by・sort・head などの SPL を書く練習。","color":"#f181b3","updated":"2026-12-31","version":"1.0.0"}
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

### 教材の追加方法

1. `common-spec.yaml` に従い、単一の `index.html` と `spec.yaml` を入れたフォルダを置く。HTML は外部ファイルやネットワークに依存しない 1 ファイルにする。
2. `catalog.jsonl` の末尾に 1 行追加する。トップの `index.html` を編集する必要はない。
3. リポジトリのルートで初回のみ `npm install` を実行してから、`node scripts/check-catalog.mjs` を実行し、エラーがないことを確認する。

### チェック内容

`scripts/check-catalog.mjs` は `common-spec.yaml` の `testing.static` に従って確認します。YAML の読み込みにだけ `js-yaml` を使います（教材自体は依存なし）。

- 全教材：カタログの必須項目と重複、ファイルの有無、単一 HTML、サイズ（100KB 超は警告）、`version` が `catalog.jsonl`・`spec.yaml`・HTML の `data-version` で一致すること。
- 新規教材：上記に加えて、`spec.yaml` の `spec_fields`（`case_sensitive`、各タスクの `id`・`type`・`accept`・`reject`）と、HTML の `role="status"` が 1 か所だけであること。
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
npm run test:browser:local                     # 手元の Blood Browser（CDP）に接続して同じテストを実行（下記）
```

- `npm run build` の公開対象はフォルダの走査ではなく `catalog.jsonl` から決まります。ルートの `index.html`・`catalog.jsonl`・`404.html`・`common-spec.yaml` と、カタログの各行の `path` + `file` と `path` + `spec.yaml` のみを `dist/` に集めます。カタログにあってファイルが無い教材があればビルドは失敗し、カタログに無いフォルダは公開されません。最後に許可リスト検査で、公開対象外のファイルが `dist/` に入っていないことも確かめます。
- 版上げ検査（`scripts/check-version-bump.mjs`）は基準コミットと比べ、教材の `index.html` か `spec.yaml` が変わったのに `version` が上がっていなければエラー、版を上げたのにカタログの `updated` が変わっていなければエラーにします。基準コミットが無い場合（初回など）はスキップします。CI では push 前のコミット（`github.event.before`）を基準にします。
- ブラウザテスト（`tests/browser.spec.mjs`、要 `npm run build`）は `dist/` を `file://` で開き（オフライン動作の確認）、カタログの全教材についてコンソールエラーがないことと、幅 375px で横にはみ出さないことを確かめます。`common-spec.yaml` の legacy 以外の教材は `spec.yaml` の `tasks` を読み、value 型は各 `accept` が「○ 正解」・各 `reject` が「✕ 不正解」になること、command 型は `accept` で対象タスクが「○ 達成」・`reject` で対象タスクが達成されないことを確かめます。
- 手元の Blood Browser でテストしたい場合は `npm run test:browser:local` を使います。これは環境変数 `PW_CDP_ENDPOINT=http://127.0.0.1:9222` を付けて実行するもので、Playwright は Chromium を起動せず `chromium.connectOverCDP()` でそのブラウザに接続します（標準 fixture の差し替えで実装し、テスト本文は共通です）。テストごとに新しい context を作って閉じるため接続先の既存 context やタブには触らず、終了時は CDP 接続を切断するだけでブラウザ自体は閉じません。`workers` 数と幅 375px の viewport 設定は接続先でもそのまま効きます。接続先につながらない場合は、分かりやすいエラーでテストが失敗します。環境変数が未設定の場合は今までどおり Playwright 同梱の Chromium を起動します（CI はこちらで、ワークフローは変更ありません）。
- Lightpanda（`http://127.0.0.1:9223`）は `file://` とレイアウト計測に対応していないため、このテストには使わないでください。

トップページをローカルで確認するには、HTTP サーバーで配信してください（例: `python -m http.server 8000`）。

配布: https://edu-sim.to4kawa.dev/

デプロイ: GitHub Actions が `npm run check` → 版上げ検査（`scripts/check-version-bump.mjs`）→ `npm run build`（`scripts/build-dist.mjs`）→ Playwright のブラウザテスト（`npm run test:browser`、ブラウザのインストール込み）の順に実行し、通ったら Cloudflare Pages へデプロイします。公開対象はトップページ・`catalog.jsonl`・`404.html`・`common-spec.yaml`・カタログにある各教材の `index.html` と `spec.yaml` のみです（`.assetsignore` は Pages デプロイでは効かないため、許可リスト方式にしています）。手順の詳細は上の「ビルドとブラウザテスト」を見てください。

注意: 削除したファイルが Pages の保持コピーとして最大7日間カスタムドメインで残ることがあります（ゾーンキャッシュのpurgeでは消えません）。急ぐ場合はWAFカスタムルールで該当パスをBlockしてください。また、GitHub Actionsデプロイとの二重化を避けるため、PagesのGit連携のAutomatic deploymentsは切った状態を維持してください。
