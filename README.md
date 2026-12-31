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
{"id":"splunk","path":"splunk/","file":"index.html","tag":"Splunk SPL","title":"SPL 基礎","desc":"web / firewall / auth の48ログを対象に、index=・stats count by・sort・head などの SPL を書く練習。","color":"#f181b3","updated":"2026-12-31"}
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
| `updated` | | 更新日（`YYYY-MM-DD`） |

### 教材の追加方法

1. 単一の `index.html` と `spec.yaml` を入れたフォルダを置く。HTML は外部ファイルやネットワークに依存しない 1 ファイルにする。
2. `catalog.jsonl` の末尾に 1 行追加する。トップの `index.html` を編集する必要はない。
3. リポジトリのルートで `node scripts/check-catalog.mjs` を実行し、エラーがないことを確認する。

トップページをローカルで確認するには、HTTP サーバーで配信してください（例: `python -m http.server 8000`）。

配布: https://edu-sim.to4kawa.dev/
