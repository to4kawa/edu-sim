# edu-sim 作業ルール（opencode・Grok・Claude など、すべての作業者用）

- 新しい教材を作る前に、最新の master の `docs/proposals/next.tsv` を見る。
  - 担当が書いてある題目は作らない。作る題目の行に担当を書き（行がなければ足し）、その変更だけを先に master へ入れてから着手する。担当の重なりは検査では見つからない。
  - 作った行は教材の PR では消さない。マージ担当が、マージするときに消す（行の削除どうしの衝突を防ぐため）。
  - 着手日は書かない。`git blame docs/proposals/next.tsv` で、担当を書いた日時が分かる。
  - commit/push をしない作業者は表を編集せず、着手前に指示した人（担当セッション）が書く。
- 教材は `common-spec.yaml` を正とし、既存の `lessons/subnet/`（value 型）と `lessons/splunk/`（command 型）を作り方の手本にする。
- 1 教材 = `lessons/<id>/` 1 フォルダ（`index.html` と `spec.yaml`）。HTML は外部依存なし、100KB 以下、版は "1.0.0"。
- 文書・規格・法令・製品仕様を題材にするときは、作る前に公式ページを開いて実在と最新の版を確かめ、`spec.yaml` に `external_standard: true` と `sources`（出典）を書く（`common-spec.yaml` の `sources`）。見つからない文書の名前で教材を作らない。
- `catalog.jsonl` と `docs/` は担当セッション以外で編集しない（並行作業の衝突防止。`next.tsv` は上の手順に従う）。
- 完成前に、検収で実際に出た次の 4 つの失敗がないか確かめる。
  - 問題文、資料、選択肢の説明が答えをそのまま言っている。
  - テストや例外の問が、`print(True)` や何でも握りつぶす書き方(名前なしの `except:`)でも達成になる。そういう回答を実際に入れて不達成になることを確かめる。
  - 先の問の答えを貼るだけで、後の問も達成になる。
  - 作った教材が `site/courses.json` のどのコースにも入っていない(担当フォルダの外なので、編集できない作業者は担当セッションに伝える)。
- 担当フォルダの外のファイルは変更しない。opencode のセッションは commit/push しない（人の指示による commit は対象外）。
- 完成したら `npm run verify` を実行し、結果（件数とエラー）を報告する。人に実行を頼まない。
- セッション管理は `docs/opencode-sessions.md` を参照する。
