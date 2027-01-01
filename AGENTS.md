# edu-sim 作業ルール（opencode 用）

- 教材は `common-spec.yaml` を正とし、既存の `lessons/subnet/`（value 型）と `lessons/splunk/`（command 型）を作り方の手本にする。
- 1 教材 = `lessons/<id>/` 1 フォルダ（`index.html` と `spec.yaml`）。HTML は外部依存なし、100KB 以下、版は "1.0.0"。
- 文書・規格・法令・製品仕様を題材にするときは、作る前に公式ページを開いて実在と最新の版を確かめ、`spec.yaml` に `external_standard: true` と `sources`（出典）を書く（`common-spec.yaml` の `sources`）。見つからない文書の名前で教材を作らない。
- `catalog.jsonl` と `docs/` は担当セッション以外で編集しない（並行作業の衝突防止）。
- 担当フォルダの外のファイルは変更しない。opencode のセッションは commit/push しない（人の指示による commit は対象外）。
- 完成したら `npm run verify` を実行し、結果（件数とエラー）を報告する。人に実行を頼まない。
- セッション管理は `docs/opencode-sessions.md` を参照する。
