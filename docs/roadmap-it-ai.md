# プロになるまでの道のり

edu-sim の教材を上から下にたどるための道のりです。
今ある教材（`catalog.jsonl` の 53 本）、分野（`tracks.json`）、コース（`courses.json`）、基本情報のカリキュラム（[`fe-curriculum.md`](./fe-curriculum.md)）、提案ファイル（`docs/proposals/*.yaml`）を正にして、ステージと系統で整理します。

進み具合の日付：2026-12-31。

---

## 0. この文書の使い方

### 学ぶ人向け

- 下から上へ進みます。Stage 0 入門 → Stage 1 基礎 → Stage 2 応用 → Stage 3 専門 → Stage 4 プロ、の順です。
- 各教材の「前提（prereq）」を先に終えてから次へ進みます。前提は図（2 節）と一覧表（3 節）にあります。
- コースとしてまとめられているのは 2 つです（`courses.json`）。
  - 基本情報コース（11 本）：`fe-radix` から始める試験対策の順番。
  - AI 入門コース（14 本）：`intro-units` から `llm-token-cost` まで。
- 「修了」は、各ステージに挙げた教材をすべて全問達成したときです。進捗は教材に保存されません（再読み込みで最初に戻ります）。
- どちらから始めるか迷ったら、IT を学ぶ人は Stage 0 → Stage 1、データを扱いたい人は Stage 0 → Stage 3 の「データ／統計」、の順がおすすめです。

### 教材を作る人向け

- 提案は `docs/proposals/*.yaml` に書きます。今ある提案は `fe-additional.yaml`、`batch3-intro.yaml`、`batch4-data.yaml`、`batch5.yaml`、`batch6.yaml`、`batch7.yaml` です。
- 作るときの流れは 6 節のとおりです（提案 → `spec.yaml` → `index.html` → `npm run verify`）。
- `catalog.jsonl` に足す行には `track`・`level`・`prereq`・`tasks`・`minutes` も含めます。前提（`prereq`）に書けるのは、すでにカタログにある教材だけです。
- この文書のステージと、カタログの `track`・`level` の対応は次のとおりです。
  - `intro` → Stage 0、`fe` → Stage 1（ただし `ap-*` は Stage 2）、`network`／`security`／`cloud`／`data`／`ml`／`llm` → Stage 3 の各系統。
  - カタログの `level`（1〜3）は難易度であり、ステージとは別です。たとえば `stats-summary` は level 1 ですが、Stage 3「データ／統計」の入口として数えます。

---

## 1. 段階（Stage）

### Stage 0 入門

- **できるようになること**：データ量と単位を換算できる。表計算の式を書いて集計できる。CSV をコマンドラインで扱える。
- **到達の目安（資格・指標）**：資格試験ではありません。IPA の [DXリテラシー標準（DSS-L）概要](https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-l.html) の対象層の目安として併記します（細かい対応は要確認）。
- **修了の判定**：次の 3 本をすべて全問達成する。
  - [`intro-units`](../intro-units/)、[`intro-spreadsheet`](../intro-spreadsheet/)、[`intro-csv`](../intro-csv/)

### Stage 1 基礎（基本情報レベル）

- **できるようになること**：基本情報の計算と手順追跡ができる。基数変換、論理演算、稼働率、データ構造、擬似言語、SQL、正規化、待ち行列などを、数値と実行結果で確かめられる。
- **到達の目安（資格・指標）**：IPA の [基本情報技術者試験](https://www.ipa.go.jp/shiken/kubun/fe.html) のページが参照先です。教材と試験範囲の細かい対応は、[試験要綱・シラバスの索引](https://www.ipa.go.jp/shiken/syllabus/index.html) で作る時点に確認し直してください（要確認）。
  中身の正は [`fe-curriculum.md`](./fe-curriculum.md)（11 本）と `docs/proposals/fe-additional.yaml` です。
- **修了の判定**：`track` が `fe` の教材のうち `ap-*` を除く 13 本をすべて全問達成する。
  - 基本情報コースの 11 本：`fe-radix`、`fe-logic`、`fe-float`、`fe-availability`、`fe-network`、`fe-datastruct`、`fe-sort`、`fe-pseudocode`、`fe-sql`、`fe-normalize`、`fe-schedule`
  - コース外の 2 本：`fe-os-scheduling`、`fe-checksum`
  - おすすめの順番は `fe-curriculum.md` のとおりです（1 → 2 → 11 → 3 → 9 → 4 → 8 → 5 → 6 → 10 → 7 に、`fe-os-scheduling` と `fe-checksum` を各々の前提の後ろに足す）。
  - 並行して [`subnet`](../subnet/) を使うとネットワーク分野に強くなります（Stage 3「ネットワーク」として数えます）。

### Stage 2 応用（応用情報レベル）

- **できるようになること**：設計の計算ができる。スループットと応答時間を見積もれる。トランザクションとロックの競合を手順で追える。
- **到達の目安（資格・指標）**：IPA の [応用情報技術者試験](https://www.ipa.go.jp/shiken/kubun/ap.html) のページが参照先です。教材の内訳は提案ファイル `docs/proposals/batch7.yaml` の `ap-*` 2 本です（細かい対応は要確認）。
- **修了の判定（暫定）**：[`ap-throughput`](../ap-throughput/) と [`ap-txn-lock`](../ap-txn-lock/) をすべて全問達成する。候補の `ap-cost-effect`、`ap-control-cycle` を作った時点で、修了条件に加えるか見直します。

### Stage 3 専門（6 系統）

基本情報の計算力を、系統ごとの実践的な操作に広げる段階です。各系統の出口は次のとおりです。

| 系統 | できるようになること | 到達の目安（要確認を含む） |
| --- | --- | --- |
| ネットワーク | IP アドレスを設計できる。ルータを設定し、パケットと経路を追える | IPA の [ITスキル標準（ITSS）](https://www.ipa.go.jp/jinzai/skill-standard/plus-it-ui/itss/index.html) を参照先のひとつにします（項目との対応は要確認） |
| セキュリティ | ログを集計し、ACL と暗号の計算で判定できる | 同上（要確認） |
| クラウド | 容量と料金を計算できる。CLI 風の操作とスケーリングを追える | 同上（要確認） |
| データ／統計 | 表を絞り込み、集計し、統計量を計算できる。pandas 風の操作ができる | IPA の [DX推進スキル標準（DSS-P）概要](https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-p.html) を目安に併記します（要確認）。[デジタルスキル標準（DSS）](https://www.ipa.go.jp/jinzai/skill-standard/dss/index.html) のページも参照先です |
| 機械学習 | 混同行列と誤差指標でモデルの良し悪しを数値で読める | [G検定とは（日本ディープラーニング協会）](https://www.jdla.org/certificate/general/) を目安に併記します（学習範囲との細かい対応は要確認） |
| LLM・AI エージェント | トークンと料金を見積もれる。エージェントのログ点検と権限ポリシーを設定できる | DSS-P の目安を併記します（要確認） |

- **修了の判定**：目指す系統ごとに、3 節でその系統の「済み」をすべて全問達成する。候補（未作成）は作られたあとに修了条件へ加えます。全部の系統を終える必要はなく、系統ごとに区切ってよいです。

### Stage 4 プロ（実務）

- **できるようになること**：障害やインシデントの場面で、時間順に入る情報から次にやることを決められる。設計文書の誤りを見つけられる。運用を自動化する手順を書ける。AI エージェントに権限を付け、逸脱を点検できる。
- **到達の目安（資格・指標）**：資格では測りません。新しい型の教材が要るため、4 節で題材と型の案を示します。
- **修了の判定（案）**：4 節の候補をすべて全問達成し、本物の道具での確認課題（実際のログや設計書を読む演習）を教材の外で終えること。教材の全問達成だけでは「プロ」とはしません。

---

## 2. 系統ごとの道筋の図

色分け：青＝済み（カタログにある 53 本）、枠線のみ＝未作成の候補。

### IT 系（入門 → 基本情報 → 応用 → ネットワーク／セキュリティ／クラウド）

```mermaid
flowchart TD
    subgraph S0["Stage 0 入門"]
        intro_units["intro-units"]
        intro_spreadsheet["intro-spreadsheet"]
        intro_csv["intro-csv"]
        intro_datetime["intro-datetime"]
        intro_encoding["intro-encoding"]
    end
    subgraph S1["Stage 1 基本情報"]
        fe_radix["fe-radix"]
        fe_logic["fe-logic"]
        fe_float["fe-float"]
        fe_availability["fe-availability"]
        fe_network["fe-network"]
        fe_datastruct["fe-datastruct"]
        fe_sort["fe-sort"]
        fe_pseudocode["fe-pseudocode"]
        fe_sql["fe-sql"]
        fe_normalize["fe-normalize"]
        fe_schedule["fe-schedule"]
        fe_os["fe-os-scheduling"]
        fe_checksum["fe-checksum"]
        fe_amdahl["fe-amdahl"]
        fe_graph["fe-graph"]
    end
    subgraph S2["Stage 2 応用"]
        ap_throughput["ap-throughput"]
        ap_txn_lock["ap-txn-lock"]
        ap_cost_effect["ap-cost-effect"]
        ap_control_cycle["ap-control-cycle"]
    end
    subgraph NET["Stage 3 ネットワーク"]
        subnet["subnet"]
        net_ipv6["net-ipv6"]
        cisco_router["cisco-router"]
        wireshark["wireshark"]
        net_routing["net-routing"]
        net_vlan["net-vlan"]
        net_dns["net-dns"]
    end
    subgraph SEC["Stage 3 セキュリティ"]
        splunk["splunk"]
        windows_eventlog["windows-eventlog"]
        sec_acl["sec-acl"]
        sec_crypto_calc["sec-crypto-calc"]
        sec_log_correlation["sec-log-correlation"]
        sec_password_risk["sec-password-risk"]
    end
    subgraph CLOUD["Stage 3 クラウド"]
        cloud_size["cloud-size"]
        cloud_scaling["cloud-scaling"]
        cloud_cli_sandbox["cloud-cli-sandbox"]
        cloud_healthcheck["cloud-healthcheck"]
        cloud_backup["cloud-backup"]
    end
    subgraph PRO["Stage 4 プロ"]
        pro_outage["pro-outage-response"]
        pro_incident_response["pro-incident-response"]
        pro_incident_order["pro-incident-order"]
        pro_design_review["pro-design-review"]
        pro_ops_automation["pro-ops-automation"]
    end

    intro_units --> intro_spreadsheet --> intro_csv
    intro_units --> intro_datetime
    intro_units --> intro_encoding
    fe_radix --> fe_logic --> fe_datastruct --> fe_sort
    fe_logic --> fe_pseudocode
    fe_datastruct --> fe_os
    fe_radix --> fe_float
    fe_radix --> fe_checksum
    fe_logic --> fe_checksum
    intro_units --> fe_availability --> fe_network
    subnet --> fe_network
    fe_sql --> fe_normalize
    fe_availability --> fe_amdahl
    fe_datastruct --> fe_graph
    fe_network --> ap_throughput
    fe_availability --> ap_throughput
    fe_sql --> ap_txn_lock
    fe_availability --> ap_cost_effect
    fe_availability --> ap_control_cycle
    fe_radix --> ap_control_cycle
    subnet --> net_ipv6
    subnet --> cisco_router --> net_vlan
    subnet --> net_vlan
    subnet --> wireshark --> net_dns
    subnet --> net_routing
    cisco_router --> net_routing
    subnet --> sec_acl
    cisco_router --> sec_acl
    fe_radix --> sec_crypto_calc
    fe_logic --> sec_crypto_calc
    splunk --> windows_eventlog --> sec_log_correlation
    splunk --> sec_log_correlation
    intro_units --> sec_password_risk
    sec_crypto_calc --> sec_password_risk
    fe_availability --> cloud_size
    intro_units --> cloud_size --> cloud_scaling
    cloud_size --> cloud_cli_sandbox
    intro_csv --> cloud_cli_sandbox
    fe_availability --> cloud_healthcheck
    windows_eventlog --> cloud_healthcheck
    cloud_size --> cloud_backup
    sec_log_correlation --> pro_outage
    cloud_scaling --> pro_outage
    sec_log_correlation --> pro_incident_response --> pro_incident_order
    ap_throughput --> pro_design_review
    ap_txn_lock --> pro_design_review
    intro_csv --> pro_ops_automation

    classDef done fill:#0969da,color:#ffffff,stroke:#0a3069
    classDef todo fill:#ffffff,color:#57606a,stroke:#57606a,stroke-dasharray:4 3
    class intro_units,intro_spreadsheet,intro_csv,fe_radix,fe_logic,fe_float,fe_availability,fe_network,fe_datastruct,fe_sort,fe_pseudocode,fe_sql,fe_normalize,fe_schedule,fe_os,fe_checksum,subnet,net_ipv6,cisco_router,wireshark,splunk,windows_eventlog,sec_acl,sec_crypto_calc,sec_log_correlation,cloud_size,ap_throughput,ap_txn_lock,net_routing,cloud_scaling,cloud_cli_sandbox,net_vlan,net_dns,sec_password_risk,cloud_healthcheck done
    class intro_datetime,intro_encoding,fe_amdahl,fe_graph,ap_cost_effect,ap_control_cycle,cloud_backup,pro_outage,pro_incident_response,pro_incident_order,pro_design_review,pro_ops_automation todo
```

### AI 系（入門 → データ／統計 → 機械学習 → LLM・AI エージェント）

```mermaid
flowchart TD
    subgraph S0["Stage 0 入門"]
        intro_units["intro-units"]
        intro_spreadsheet["intro-spreadsheet"]
        intro_csv["intro-csv"]
    end
    subgraph DATA["Stage 3 データ／統計"]
        stats_summary["stats-summary"]
        data_csv_select["data-csv-select"]
        data_aggregate["data-aggregate"]
        stats_bayes["stats-bayes"]
        stats_correlation["stats-correlation"]
        stats_regression["stats-regression"]
        py_pandas_filter["py-pandas-filter"]
        py_pandas_groupby["py-pandas-groupby"]
        data_join["data-join"]
        data_dirty["data-dirty"]
        stats_sampling["stats-sampling"]
        py_array_ops["py-array-ops"]
    end
    subgraph ML["Stage 3 機械学習"]
        ml_confusion["ml-confusion"]
        ml_error_metrics["ml-error-metrics"]
        ml_split["ml-split"]
        ml_threshold["ml-threshold"]
        ai_neuron_calc["ai-neuron-calc"]
    end
    subgraph LLM["Stage 3 LLM・AI エージェント"]
        llm_token_cost["llm-token-cost"]
        llm_prompt_slots["llm-prompt-slots"]
        llm_output_check["llm-output-check"]
        agent_log_triage["agent-log-triage"]
        agent_policy["agent-policy"]
        agent_run_metrics["agent-run-metrics"]
    end
    subgraph PROAI["Stage 4 プロ"]
        llm_safe_request["llm-safe-request"]
        llm_answer_review["llm-answer-review"]
        pro_agent_safe_ops["pro-agent-safe-ops"]
    end

    intro_units --> intro_spreadsheet --> intro_csv
    intro_spreadsheet --> stats_summary
    intro_csv --> data_csv_select
    intro_spreadsheet --> data_aggregate
    data_csv_select --> data_aggregate
    stats_summary --> stats_bayes --> ml_confusion --> ml_threshold
    stats_summary --> stats_correlation --> stats_regression --> ml_error_metrics
    stats_summary --> ml_split
    stats_summary --> ai_neuron_calc
    stats_summary --> stats_sampling
    data_csv_select --> py_pandas_filter --> py_pandas_groupby
    data_aggregate --> py_pandas_groupby
    stats_summary --> py_array_ops
    py_pandas_filter --> py_array_ops
    data_csv_select --> data_join
    data_csv_select --> data_dirty
    data_csv_select --> llm_output_check --> llm_answer_review
    intro_units --> llm_token_cost --> llm_prompt_slots --> llm_safe_request
    llm_token_cost --> agent_run_metrics
    agent_log_triage --> pro_agent_safe_ops
    agent_policy --> pro_agent_safe_ops

    classDef done fill:#0969da,color:#ffffff,stroke:#0a3069
    classDef todo fill:#ffffff,color:#57606a,stroke:#57606a,stroke-dasharray:4 3
    class intro_units,intro_spreadsheet,intro_csv,stats_summary,data_csv_select,data_aggregate,stats_bayes,stats_correlation,stats_regression,py_pandas_filter,ml_confusion,ml_error_metrics,ml_split,llm_token_cost,py_pandas_groupby,agent_log_triage,agent_policy,data_join,stats_sampling,ml_threshold,llm_prompt_slots done
    class data_dirty,py_array_ops,ai_neuron_calc,llm_output_check,agent_run_metrics,llm_safe_request,llm_answer_review,pro_agent_safe_ops todo
```

注：図の辺は、主に `catalog.jsonl` の `prereq` と候補の前提（提案ファイル）です。重複を避けるため、AI 系の図では `fe-sql` や `splunk` など IT 系の図にある前提は省略しています（正確な前提は 3 節の表で確認できます）。

---

## 3. 教材の一覧表（段階 × 系統）

凡例：**済み**＝`catalog.jsonl` にある教材（リンク先は教材フォルダ）、**候補**＝未作成の候補。
型は `spec.yaml` の `type` です。`subnet` と `windows-eventlog` は legacy で `tasks[].type` がないため、入力の仕方で value 寄り／command 寄りと書いています。

### 3.1 Stage 0 入門（track: intro）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`intro-units`](../intro-units/) | データ量と単位 | value |
| 済み | [`intro-spreadsheet`](../intro-spreadsheet/) | 表計算の式 | command |
| 済み | [`intro-csv`](../intro-csv/) | CSV とコマンドライン | command |
| 候補 | `intro-datetime` | 日付と時刻の計算（日数・経過時間・うるう年） | value（前提: `intro-units`） |
| 候補 | `intro-encoding` | 文字コードと符号化（バイト列と文字の対応） | value（前提: `intro-units`） |

### 3.2 Stage 1 基礎（track: fe）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`fe-radix`](../fe-radix/) | 基数変換と数値表現 | value |
| 済み | [`fe-logic`](../fe-logic/) | 論理演算とビット操作 | value |
| 済み | [`fe-float`](../fe-float/) | 浮動小数点と誤差 | value |
| 済み | [`fe-availability`](../fe-availability/) | 稼働率と性能計算 | value |
| 済み | [`fe-network`](../fe-network/) | ネットワーク計算と待ち行列 | value |
| 済み | [`fe-datastruct`](../fe-datastruct/) | データ構造の動き | value |
| 済み | [`fe-sort`](../fe-sort/) | 整列と探索のトレース | value |
| 済み | [`fe-pseudocode`](../fe-pseudocode/) | 擬似言語のトレース | value |
| 済み | [`fe-os-scheduling`](../fe-os-scheduling/) | OSのスケジューリングと仮想記憶 | value |
| 済み | [`fe-checksum`](../fe-checksum/) | 誤り検出とチェックデジット | value |
| 済み | [`fe-sql`](../fe-sql/) | SQL 基礎 | command |
| 済み | [`fe-normalize`](../fe-normalize/) | 正規化と関数従属 | value |
| 済み | [`fe-schedule`](../fe-schedule/) | アローダイアグラムと EVM | value |
| 候補 | `fe-amdahl` | 並列化の限界（アムダールの法則）の計算 | value（前提: `fe-availability`） |
| 候補 | `fe-graph` | グラフの最短路と幅優先探索のトレース | value（前提: `fe-datastruct`） |

注：`fe-os-scheduling` と `fe-checksum` は `track: fe` ですが、`courses.json` の基本情報コース（11 本）と `fe-curriculum.md` の 11 本には含まれません。

### 3.3 Stage 2 応用（`ap-*`）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`ap-throughput`](../ap-throughput/) | スループットと応答時間の設計 | value |
| 済み | [`ap-txn-lock`](../ap-txn-lock/) | トランザクションとロック | command |
| 候補 | `ap-cost-effect` | 稼働率改善の費用対効果の計算 | value（`fe-availability`） |
| 候補 | `ap-control-cycle` | 制御周期・サンプリング周期・分解能の計算 | value（`fe-availability`、`fe-radix`） |

### 3.4 Stage 3 ネットワーク（track: network）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`subnet`](../subnet/) | IP アドレスとサブネット設計 | value 寄り（legacy） |
| 済み | [`net-ipv6`](../net-ipv6/) | IPv6 アドレス | value |
| 済み | [`cisco-router`](../cisco-router/) | Cisco ルータ基礎 | command |
| 済み | [`wireshark`](../wireshark/) | 表示フィルタ基礎 | command |
| 済み | [`net-routing`](../net-routing/) | ルーティング表の判定 | command |
| 済み | [`net-vlan`](../net-vlan/) | VLANの設定 | command |
| 済み | [`net-dns`](../net-dns/) | DNS の名前解決 | command |

### 3.5 Stage 3 セキュリティ（track: security）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`splunk`](../splunk/) | SPL 基礎 | command |
| 済み | [`windows-eventlog`](../windows-eventlog/) | Windows イベントログと AD | command 寄り（legacy） |
| 済み | [`sec-acl`](../sec-acl/) | ACLの評価 | command |
| 済み | [`sec-crypto-calc`](../sec-crypto-calc/) | 暗号の計算 | value |
| 済み | [`sec-log-correlation`](../sec-log-correlation/) | ログの相関分析 | command |
| 済み | [`sec-password-risk`](../sec-password-risk/) | パスワードの強さの見積もり | value |

### 3.6 Stage 3 クラウド（track: cloud）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`cloud-size`](../cloud-size/) | クラウドの容量と料金 | value |
| 済み | [`cloud-scaling`](../cloud-scaling/) | オートスケーリングの追跡 | value |
| 済み | [`cloud-cli-sandbox`](../cloud-cli-sandbox/) | クラウド CLI の操作 | command |
| 済み | [`cloud-healthcheck`](../cloud-healthcheck/) | ヘルスチェックと切り替え | command |
| 候補 | `cloud-backup` | バックアップと復旧時間・復旧ポイントの計算 | value（`cloud-size`） |

### 3.7 Stage 3 データ／統計（track: data、pandas を含む）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`stats-summary`](../stats-summary/) | 代表値とばらつき | value |
| 済み | [`data-csv-select`](../data-csv-select/) | 表の絞り込みと並べ替え（動的配列関数） | command |
| 済み | [`data-aggregate`](../data-aggregate/) | 条件付き集計とクロス集計 | command |
| 済み | [`stats-bayes`](../stats-bayes/) | 条件付き確率とベイズ | value |
| 済み | [`stats-correlation`](../stats-correlation/) | 共分散と相関係数 | value |
| 済み | [`stats-regression`](../stats-regression/) | 単回帰分析 | value |
| 済み | [`py-pandas-filter`](../py-pandas-filter/) | pandas の条件抽出 | command |
| 済み | [`py-pandas-groupby`](../py-pandas-groupby/) | pandas のグループ集計 | command |
| 済み | [`data-join`](../data-join/) | 表の結合 | command |
| 候補 | `data-dirty` | 欠損・重複・型違いのセルの位置特定 | value（前提: `data-csv-select`） |
| 済み | [`stats-sampling`](../stats-sampling/) | 標本と標準誤差 | value |
| 候補 | `py-array-ops` | 配列の要素演算と集計値 | value（前提: `stats-summary`、`py-pandas-filter`） |

### 3.8 Stage 3 機械学習（track: ml）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`ml-confusion`](../ml-confusion/) | 混同行列と評価指標 | value |
| 済み | [`ml-error-metrics`](../ml-error-metrics/) | 回帰の誤差指標 | value |
| 済み | [`ml-split`](../ml-split/) | データの分割と交差検証 | value |
| 済み | [`ml-threshold`](../ml-threshold/) | しきい値と評価指標 | value |
| 候補 | `ai-neuron-calc` | ニューロンの重み付き和と活性化関数の出力計算 | value（前提: `stats-summary`） |

### 3.9 Stage 3 LLM・AI エージェント（track: llm）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`llm-token-cost`](../llm-token-cost/) | トークンと料金の見積もり | value |
| 済み | [`agent-log-triage`](../agent-log-triage/) | AI エージェントのログ点検 | command |
| 済み | [`agent-policy`](../agent-policy/) | AI エージェントの権限ポリシー | command |
| 済み | [`llm-prompt-slots`](../llm-prompt-slots/) | プロンプトの組み立て | value |
| 候補 | `llm-output-check` | LLM の出力と資料の照合（数値・引用箇所の不一致検出） | value（前提: `data-csv-select`） |
| 候補 | `agent-run-metrics` | エージェント実行の回数・成功率・ステップ数の集計 | value（前提: `splunk`、`stats-summary`） |

### 3.10 Stage 4 プロ

今の value／command 型に合わない題材が中心です。詳細は 4 節にまとめ、ここでは候補名だけ挙げます。

- `pro-outage-response`（障害対応）／`pro-incident-response`（セキュリティインシデント対応）／`pro-design-review`（設計レビュー）／`pro-ops-automation`（運用自動化）／`pro-agent-safe-ops`（AI エージェントの安全な運用）／`pro-incident-order`（対応手順の並べ替え）／`llm-safe-request`（安全な依頼文の選択）／`llm-answer-review`（LLM の回答の誤りの指摘）

---

## 4. Stage 4 プロに必要な新しい型

今の型は「1 つの値を入れる（value）」か「コマンドや式を実行する（command）」です。
Stage 4 の題材は、場面の判断と時間の流れが中心のため、次の新しい型が要ります。

| 新しい型（仮称） | 考え方 | 主な題材（id 案） | 前提 |
| --- | --- | --- | --- |
| `choice`（選択型） | 場面文と選択肢を出し、次にやることや安全な対応を選ばせる。根拠も選ばせる形にできる | `llm-safe-request`（機密を入れない依頼文の選択）、`pro-agent-safe-ops`（権限逸脱への対応の選択） | `llm-token-cost`、`agent-log-triage`、`agent-policy` |
| `review`（見直し型） | 設計書・回答・要約を示し、誤りや根拠不足の箇所を選ばせる | `pro-design-review`（設計レビュー）、`llm-answer-review`（LLM の回答の誤りの指摘） | `ap-throughput`、`ap-txn-lock`、`llm-output-check`（候補） |
| `order`（並べ替え型） | 手順の正しい順序を並べ替える。番号列の入力なら現行の value 型で代用できるかも含めて検討（優先度は低め） | `pro-incident-order`（インシデント対応の手順） | `sec-log-correlation` |
| `scenario`（場面進行型） | 障害やインシデントを時間順に進める。新しい情報が入るたびに次の一手を選ぶと、状態（影響範囲・復旧状況）が変わる。最後に、必須だった行動をチェックする | `pro-outage-response`（障害対応）、`pro-incident-response`（インシデント対応）、`pro-agent-safe-ops`（エージェントの逸脱への対応） | `sec-log-correlation`、`cloud-scaling`、`agent-log-triage` |

補足：

- `pro-ops-automation`（運用自動化）は、コマンドの部分集合を実行する形なら今の command 型で一部作れます。スクリプトの自由記述の採点は新しい型でも自動では限界があるため、「書いた手順をシミュレータで実行して結果を見る」形に寄せます。
- 新しい型を作る前に、`common-spec.yaml` に `spec_fields` と判定の決まり、ブラウザテストでの確かめ方を足す必要があります。特に `scenario` は、状態の持ち方と必須行動の採点を先に決めます。
- 暗記中心の題材（試験の用語など）も `choice` 型で扱う候補になります。ただし優先順位は Stage 4 の場面判断の方が上です。

---

## 5. 作る順番（次の 3 回分の作成バッチ）

第 8 弾の 8 本はカタログに登録済みです（カタログは 53 本）。

- `net-vlan`、`net-dns`、`sec-password-risk`、`cloud-healthcheck`、`data-join`、`stats-sampling`、`ml-threshold`、`llm-prompt-slots`

次に作るのは次の 3 バッチです。1 バッチは 8 本前後です。
前提に書けるのはカタログにある教材だけのため、バッチ B で作る教材を前提にするものは、その公開後に登録します。

### 次バッチ B（第 9 弾・確定版）：前提がすべて揃った次の 8 本（Stage 2 の仕上げと計算系の補完）

| id 案 | 題材 | 型 | 前提 |
| --- | --- | --- | --- |
| `ap-cost-effect` | 稼働率改善の費用対効果 | value | `fe-availability` |
| `ap-control-cycle` | 制御周期・サンプリング・分解能 | value | `fe-availability`、`fe-radix` |
| `fe-amdahl` | アムダールの法則 | value | `fe-availability` |
| `fe-graph` | グラフの最短路と幅優先探索 | value | `fe-datastruct` |
| `data-dirty` | 欠損・重複・型違いの位置特定 | value | `data-csv-select` |
| `ai-neuron-calc` | 重み付き和と活性化関数 | value | `stats-summary` |
| `py-array-ops` | 配列の要素演算と集計 | value | `stats-summary`、`py-pandas-filter` |
| `llm-output-check` | 出力と資料の照合 | value | `data-csv-select` |

### 次バッチ C（第 10 弾案・見直し済み）：Stage 4 の新しい型の試作

見直し点：前提のうち `llm-prompt-slots` は第 8 弾で登録済みになり、残りの前提もすべてカタログにある教材です。そのため先行条件は、新しい型の仕様（`common-spec.yaml` の拡張）を先に決めることだけになります。
`choice` と `scenario` と `review` を 1 本ずつ試作します。合わなければ直してから広げます。

| id 案 | 題材 | 型 | 前提 |
| --- | --- | --- | --- |
| `agent-run-metrics` | エージェント実行の集計 | value | `splunk`、`stats-summary` |
| `cloud-backup` | バックアップと復旧の計算 | value | `cloud-size` |
| `intro-datetime` | 日付と時刻の計算 | value | `intro-units` |
| `intro-encoding` | 文字コードと符号化 | value | `intro-units` |
| `llm-safe-request` | 安全な依頼文の選択（試作） | `choice`（新） | `llm-prompt-slots` |
| `pro-outage-response` | 障害対応の場面進行（試作） | `scenario`（新） | `sec-log-correlation` |
| `pro-design-review` | 設計レビュー（試作） | `review`（新） | `ap-throughput`、`ap-txn-lock` |
| `pro-ops-automation` | 運用自動化の手順（試作） | command 拡張 | `intro-csv`、`py-pandas-groupby` |

バッチ C の後に残るもの：`pro-incident-response`、`pro-agent-safe-ops`、`pro-incident-order`、`llm-answer-review`。新しい型の試作の結果を見てから作ります。

---

## 6. 品質の決まり（今の仕組み）

### 6.1 検証の自動化

教材を足したら、次をすべて通します。

- `npm run verify`：`scripts/check-catalog.mjs`（カタログ検査）→ `scripts/check-version-bump.mjs`（版上げ検査）→ `scripts/build-dist.mjs`（ビルド）→ Playwright のブラウザテスト、を一度に実行します（`package.json` の `verify`）。
- カタログ検査では、カタログの必須項目、`track` が `tracks.json` の id であること、`level` が 1〜3 であること、`prereq` が実在する id で循環がないこと、`tasks` が `spec.yaml` の問題数と一致すること、外部依存がないこと、`version` が `catalog.jsonl`・`spec.yaml`・HTML の `data-version` で一致すること、`role="status"` が 1 か所だけであることを確かめます。
- ブラウザテストでは、`dist/` を `file://` で開いてオフライン動作を確認し、全教材でコンソールエラーがないこと、幅 375px ではみ出さないこと、value 型は各 `accept` が「○ 正解」・各 `reject` が「✕ 不正解」になること、command 型は `accept` で対象タスクが「○ 達成」・`reject` で対象タスクが達成されないことを確かめます。トップページとコースページ（分野の絞り込み・検索・zip の件数）も確かめます。
- pre-push：`npm install` で `.githooks/pre-push` が有効になり、push の前に `npm run verify` が自動で動きます。失敗すると push が止まります（緊急時のみ `--no-verify`）。
- CI：push で GitHub Actions が、検査 → 版上げ検査 → ビルド → ブラウザテスト の順に実行し、通ったら Cloudflare Pages へデプロイします。

### 6.2 正解の独立検証

- 答えは HTML の中だけで決めません。各タスクの `accept` と `reject` は、教材の JavaScript とは別に計算し直して確かめます。
- 丸め方（小数の桁数）や近似式の前提は問題文に明記します。0 で割る場合など定義できない場合は、教材内で答え方を先に決めます。
- よくある取り違え（ビットとバイト、精度と再現率の入れ違いなど）を `reject` に入れ、解説で取り違えの名前を示します。

### 6.3 本物の道具との照合

教材内の再現環境は、本物の道具の一部をまねるものとして作り、対応する範囲を提案と `spec.yaml` に書きます。

- 表計算（`intro-spreadsheet`、`data-csv-select`、`data-aggregate`）：Excel／Google スプレッドシート互換の式の部分集合にし、エラー表示（例：`#N/A`、`#DIV/0!`）も合わせます。
- コマンドライン（`intro-csv`）：GNU coreutils 互換の部分集合にし、`sort` の文字列順や `uniq` の隣り合う重複のみ、といった実際の動きに合わせます。
- pandas（`py-pandas-filter`、`py-pandas-groupby`）：教材内に部分集合の解釈部を持ち、正解は実際の pandas で実行して照合します（提案には実行環境の記録があります）。
- 機器とログ（`sec-acl`、`splunk` 系、`agent-*`）：評価順序や集計の意味を実際の道具の決まりに合わせ、対象外の書き方はエラーで出します。データはすべて架空です。

### 6.4 その他の決まり

- 教材は `<フォルダ>/index.html` 1 枚と `spec.yaml`、100KB 目安、外部依存なし、進捗は保存しません（`../common-spec.yaml`）。
- ヒントは最初は閉じて答えを書かず、正解と解説は正解したあとか「解答を見る」を押したときに出します。
- 教材を変えたら版を上げ、版を上げたら `catalog.jsonl` の `updated` もその日付に変えます。

---

## 7. 進み具合（日付つき）と未決事項

### 進み具合（2026-12-31 時点）

- カタログ 53 本。分野は 8 つ（`tracks.json`）、コースは 2 つ（`courses.json`：基本情報コース 11 本、AI 入門コース 14 本）。
- ステージ別（Stage 1 は `ap-*` を除く `fe`、Stage 2 は `ap-*` 2 本）：

| ステージ | 済み | 候補 |
| --- | --- | --- |
| Stage 0 入門 | 3 | 2 |
| Stage 1 基礎 | 13 | 2 |
| Stage 2 応用 | 2 | 2 |
| Stage 3 ネットワーク | 7 | 0 |
| Stage 3 セキュリティ | 6 | 0 |
| Stage 3 クラウド | 4 | 1 |
| Stage 3 データ／統計 | 10 | 2 |
| Stage 3 機械学習 | 4 | 1 |
| Stage 3 LLM・AI エージェント | 4 | 2 |
| Stage 4 プロ | 0 | 8（`llm-safe-request`、`llm-answer-review`、`pro-ops-automation` を含む） |

- 第 8 弾の 8 本（`net-vlan`、`net-dns`、`sec-password-risk`、`cloud-healthcheck`、`data-join`、`stats-sampling`、`ml-threshold`、`llm-prompt-slots`）はカタログに登録済みで、この表の「済み」に含まれます。

### 未決事項

1. **Stage 2 の修了条件**：暫定は `ap-throughput` と `ap-txn-lock` の 2 本です。候補の 2 本を足すかどうかと、IPA の試験範囲との細かい対応（要確認）を決めます。
2. **Stage 3 の修了条件**：系統ごとに「済み」で区切る暫定の決め方を、候補を作ったあとにどう更新するか。
3. **新しい型の仕様**：`choice`・`review`・`order`・`scenario` の `spec.yaml` の書き方と採点の意味、`common-spec.yaml` の拡張の仕方、ブラウザテストでの確かめ方。
4. **`scenario` 型の状態の持ち方**：必須行動のチェック、分岐の深さ、1 枚 HTML と 100KB の目安の中に収める場面の量。
5. **コースの増やし方**：今は基本情報コースと AI 入門コースの 2 つに、ネットワーク・セキュリティ・クラウド・Stage 2・Stage 4 のコースを足すかどうか。
6. **クラウド教材の範囲**：`cloud-cli-sandbox` の提案は特定の CLI 風の書式に寄せています。教材名と説明で、どこまでを「その道具の練習」と言うか決めます。
7. **DSS・G検定との対応の細目**：本書では目安として併記するだけにしています。教材ごとに項目と対応させるときは、公式ページで確認し直します（要確認）。
8. **Stage 4 の修了の確かめ方**：教材の全問達成に加えて、本物の道具での確認課題をどう用意するか（教材の外の演習として案内するか）。
9. **legacy 5 本の扱い**：`subnet` と `windows-eventlog` を含む legacy 教材を、新しい仕様（`tasks[].type` など）に合わせて直す順番。

---

## 参考：前提資料と公式ページ

- 前提資料：`../README.md`、`../common-spec.yaml`、`../catalog.jsonl`、`../tracks.json`、`../courses.json`、[`fe-curriculum.md`](./fe-curriculum.md)、`./proposals/*.yaml`
- 公式ページ（前回確認済みの URL のみ。再確認の日付は 2026-12-31）：
  - IPA デジタルスキル標準（DSS）：https://www.ipa.go.jp/jinzai/skill-standard/dss/index.html
  - DXリテラシー標準（DSS-L）概要：https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-l.html
  - DX推進スキル標準（DSS-P）概要：https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-p.html
  - ITスキル標準（ITSS）：https://www.ipa.go.jp/jinzai/skill-standard/plus-it-ui/itss/index.html
  - 基本情報技術者試験：https://www.ipa.go.jp/shiken/kubun/fe.html
  - 応用情報技術者試験：https://www.ipa.go.jp/shiken/kubun/ap.html
  - 試験要綱・シラバス（索引）：https://www.ipa.go.jp/shiken/syllabus/index.html
  - G検定とは（一般社団法人日本ディープラーニング協会）：https://www.jdla.org/certificate/general/
