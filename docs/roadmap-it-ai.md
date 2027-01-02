# プロになるまでの道のり

edu-sim の教材を上から下にたどるための道のりです。
今ある教材（`catalog.jsonl` の <!-- counts:start -->596本<!-- counts:end -->）、分野（`tracks.json`）、コース（`courses.json`）、基本情報のカリキュラム（[`fe-curriculum.md`](./fe-curriculum.md)）、提案ファイル（`docs/proposals/*.yaml`）を正にして、ステージと系統で整理します。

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
- 作るときの流れは 8 節のとおりです（提案 → `spec.yaml` → `index.html` → `npm run verify`）。
- `catalog.jsonl` に足す行には `track`・`level`・`prereq`・`tasks`・`minutes` も含めます。前提（`prereq`）に書けるのは、すでにカタログにある教材だけです。
- この文書のステージと、カタログの `track`・`level` の対応は次のとおりです。
  - `intro` → Stage 0、`fe` → Stage 1（ただし `ap-*` は Stage 2）、`network`／`security`／`cloud`／`data`／`ml`／`llm` → Stage 3 の各系統。ただし `pro-*` はカタログの `track` によらず Stage 4 に数えます。
  - カタログの `level`（1〜3）は難易度であり、ステージとは別です。たとえば `stats-summary` は level 1 ですが、Stage 3「データ／統計」の入口として数えます。

---

## 1. 段階（Stage）

### Stage 0 入門

- **できるようになること**：データ量と単位を換算できる。表計算の式を書いて集計できる。CSV をコマンドラインで扱える。
- **到達の目安（資格・指標）**：資格試験ではありません。IPA の [DXリテラシー標準（DSS-L）概要](https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-l.html) の対象層の目安として併記します（細かい対応は要確認）。
- **修了の判定**：次の 5 本をすべて全問達成する。
  - [`intro-units`](../intro-units/)、[`intro-spreadsheet`](../intro-spreadsheet/)、[`intro-csv`](../intro-csv/)、[`intro-datetime`](../intro-datetime/)、[`intro-encoding`](../intro-encoding/)

### Stage 1 基礎（基本情報レベル）

- **できるようになること**：基本情報の計算と手順追跡ができる。基数変換、論理演算、稼働率、データ構造、擬似言語、SQL、正規化、待ち行列などを、数値と実行結果で確かめられる。
- **到達の目安（資格・指標）**：IPA の [基本情報技術者試験](https://www.ipa.go.jp/shiken/kubun/fe.html) のページが参照先です。教材と試験範囲の細かい対応は、[試験要綱・シラバスの索引](https://www.ipa.go.jp/shiken/syllabus/index.html) で作る時点に確認し直してください（要確認）。
  中身の正は [`fe-curriculum.md`](./fe-curriculum.md)（11 本）と `docs/proposals/fe-additional.yaml` です。
- **修了の判定**：`track` が `fe` の教材のうち `ap-*` を除く 15 本をすべて全問達成する。
  - 基本情報コースの 11 本：`fe-radix`、`fe-logic`、`fe-float`、`fe-availability`、`fe-network`、`fe-datastruct`、`fe-sort`、`fe-pseudocode`、`fe-sql`、`fe-normalize`、`fe-schedule`
  - コース外の 4 本：`fe-os-scheduling`、`fe-checksum`、`fe-amdahl`、`fe-graph`
  - おすすめの順番は `fe-curriculum.md` のとおりです（1 → 2 → 11 → 3 → 9 → 4 → 8 → 5 → 6 → 10 → 7 に、`fe-os-scheduling` と `fe-checksum` を各々の前提の後ろに足す）。
  - 並行して [`subnet`](../subnet/) を使うとネットワーク分野に強くなります（Stage 3「ネットワーク」として数えます）。

### Stage 2 応用（応用情報レベル）

- **できるようになること**：設計の計算ができる。スループットと応答時間を見積もれる。トランザクションとロックの競合を手順で追える。
- **到達の目安（資格・指標）**：IPA の [応用情報技術者試験](https://www.ipa.go.jp/shiken/kubun/ap.html) のページが参照先です。教材の内訳は提案ファイル `docs/proposals/batch7.yaml` の `ap-*` 2 本です（細かい対応は要確認）。
- **修了の判定**：[`ap-throughput`](../ap-throughput/)、[`ap-txn-lock`](../ap-txn-lock/)、[`ap-cost-effect`](../ap-cost-effect/)、[`ap-control-cycle`](../ap-control-cycle/) の 4 本をすべて全問達成する。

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
- **修了の判定（案）**：登録済みの `pro-*` 21 本（[`pro-outage-response`](../pro-outage-response/)、[`pro-incident-order`](../pro-incident-order/)、[`pro-agent-safe-ops`](../pro-agent-safe-ops/)、[`pro-incident-response`](../pro-incident-response/)、[`pro-design-review`](../pro-design-review/)、[`pro-ops-automation`](../pro-ops-automation/)、[`pro-agent-approval`](../pro-agent-approval/)、[`pro-change-review`](../pro-change-review/)、[`pro-outage-report`](../pro-outage-report/)、[`pro-incident-communication`](../pro-incident-communication/)、[`pro-rollback-drill`](../pro-rollback-drill/)、[`pro-postmortem`](../pro-postmortem/)、[`pro-release-judgment`](../pro-release-judgment/)、[`pro-incident-escalation`](../pro-incident-escalation/)、[`pro-drill-evaluation`](../pro-drill-evaluation/)、[`pro-alert-tuning`](../pro-alert-tuning/)、[`pro-backup-restore-drill`](../pro-backup-restore-drill/)、[`pro-runbook-improvement`](../pro-runbook-improvement/)、[`pro-drill-design`](../pro-drill-design/)、[`pro-severity-classification`](../pro-severity-classification/)、[`pro-supplier-incident`](../pro-supplier-incident/)）をすべて全問達成し、本物の道具での確認課題（実際のログや設計書を読む演習）を教材の外で終えること。教材の全問達成だけでは「プロ」とはしません。

---

## 2. 系統ごとの道筋の図

色分け：青＝済み（カタログにある 129 本）、枠線のみ＝未作成の候補（第 19 弾 8 本。詳細は 6 節）。

### IT 系（入門 → 基本情報 → 応用 → ネットワーク／セキュリティ／クラウド）

```mermaid
flowchart TD
    subgraph S0["Stage 0 入門"]
        intro_units["intro-units"]
        intro_spreadsheet["intro-spreadsheet"]
        intro_csv["intro-csv"]
        intro_datetime["intro-datetime"]
        intro_encoding["intro-encoding"]
        intro_file_path["intro-file-path"]
        intro_graph_read["intro-graph-read"]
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
        fe_probability["fe-probability"]
        fe_logic_simplify["fe-logic-simplify"]
        fe_file_system["fe-file-system"]
        fe_syntax_tree["fe-syntax-tree"]
        fe_data_comm["fe-data-comm"]
        fe_access_model["fe-access-model"]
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
        net_dhcp_nat["net-dhcp-nat"]
        net_tcp_session["net-tcp-session"]
        net_bgp_path["net-bgp-path"]
        net_tls_handshake["net-tls-handshake"]
        net_http_request["net-http-request"]
        net_ndp["net-ndp"]
        net_lb_algorithm["net-lb-algorithm"]
    end
    subgraph SEC["Stage 3 セキュリティ"]
        splunk["splunk"]
        windows_eventlog["windows-eventlog"]
        sec_acl["sec-acl"]
        sec_crypto_calc["sec-crypto-calc"]
        sec_log_correlation["sec-log-correlation"]
        sec_password_risk["sec-password-risk"]
        sec_web_log["sec-web-log"]
        sec_mail_log["sec-mail-log"]
        sec_vuln_priority["sec-vuln-priority"]
        sec_account_audit["sec-account-audit"]
        sec_phishing_triage["sec-phishing-triage"]
        sec_certificate_check["sec-certificate-check"]
        sec_vuln_remediation["sec-vuln-remediation"]
    end
    subgraph CLOUD["Stage 3 クラウド"]
        cloud_size["cloud-size"]
        cloud_scaling["cloud-scaling"]
        cloud_cli_sandbox["cloud-cli-sandbox"]
        cloud_healthcheck["cloud-healthcheck"]
        cloud_backup["cloud-backup"]
        cloud_iam_policy["cloud-iam-policy"]
        cloud_network["cloud-network"]
        cloud_k8s_basics["cloud-k8s-basics"]
        cloud_cost_optimize["cloud-cost-optimize"]
        cloud_storage_tier["cloud-storage-tier"]
        cloud_logging_basics["cloud-logging-basics"]
        cloud_tag_policy["cloud-tag-policy"]
    end
    subgraph PRO["Stage 4 プロ"]
        pro_outage["pro-outage-response"]
        pro_incident_response["pro-incident-response"]
        pro_incident_order["pro-incident-order"]
        pro_design_review["pro-design-review"]
        pro_ops_automation["pro-ops-automation"]
        pro_change_review["pro-change-review"]
        pro_outage_report["pro-outage-report"]
        pro_incident_communication["pro-incident-communication"]
        pro_rollback_drill["pro-rollback-drill"]
        pro_postmortem["pro-postmortem"]
        pro_release_judgment["pro-release-judgment"]
        pro_incident_escalation["pro-incident-escalation"]
        pro_drill_evaluation["pro-drill-evaluation"]
        pro_alert_tuning["pro-alert-tuning"]
        pro_backup_restore_drill["pro-backup-restore-drill"]
        pro_runbook_improvement["pro-runbook-improvement"]
        pro_drill_design["pro-drill-design"]
        pro_severity_classification["pro-severity-classification"]
        pro_supplier_incident["pro-supplier-incident"]
    end

    intro_units --> intro_spreadsheet --> intro_csv
    intro_units --> intro_datetime
    intro_units --> intro_encoding
    intro_csv --> intro_file_path
    intro_spreadsheet --> intro_graph_read
    fe_radix --> fe_probability
    fe_logic --> fe_logic_simplify
    fe_availability --> fe_file_system
    fe_pseudocode --> fe_syntax_tree
    fe_network --> fe_data_comm
    fe_sql --> fe_access_model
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
    subnet --> net_dhcp_nat
    wireshark --> net_dhcp_nat
    splunk --> sec_web_log
    sec_log_correlation --> sec_web_log
    cloud_cli_sandbox --> cloud_iam_policy
    sec_acl --> cloud_iam_policy
    pro_design_review --> pro_change_review
    pro_ops_automation --> pro_change_review
    pro_outage --> pro_outage_report
    pro_incident_response --> pro_outage_report
    subnet --> net_tcp_session
    wireshark --> net_tcp_session
    net_routing --> net_bgp_path
    subnet --> net_bgp_path
    sec_log_correlation --> sec_vuln_priority
    cloud_scaling --> cloud_k8s_basics
    cloud_cli_sandbox --> cloud_k8s_basics
    pro_outage_report --> pro_postmortem
    pro_incident_response --> pro_postmortem
    pro_change_review --> pro_release_judgment
    pro_design_review --> pro_release_judgment
    pro_rollback_drill --> pro_release_judgment
    wireshark --> net_tls_handshake
    net_tcp_session --> net_tls_handshake
    windows_eventlog --> sec_account_audit
    sec_log_correlation --> sec_account_audit
    cloud_size --> cloud_cost_optimize
    cloud_scaling --> cloud_cost_optimize
    pro_incident_response --> pro_incident_escalation
    pro_incident_communication --> pro_incident_escalation
    cloud_backup --> pro_drill_evaluation
    pro_rollback_drill --> pro_drill_evaluation
    pro_postmortem --> pro_drill_evaluation
    wireshark --> net_http_request
    net_tcp_session --> net_http_request
    sec_mail_log --> sec_phishing_triage
    cloud_size --> cloud_storage_tier
    cloud_backup --> cloud_storage_tier
    pro_ops_automation --> pro_alert_tuning
    cloud_healthcheck --> pro_alert_tuning
    pro_drill_evaluation --> pro_backup_restore_drill
    pro_rollback_drill --> pro_backup_restore_drill
    cloud_backup --> pro_backup_restore_drill
    net_ipv6 --> net_ndp
    wireshark --> net_ndp
    net_tls_handshake --> sec_certificate_check
    sec_web_log --> sec_certificate_check
    cloud_cli_sandbox --> cloud_logging_basics
    splunk --> cloud_logging_basics
    pro_ops_automation --> pro_runbook_improvement
    pro_postmortem --> pro_runbook_improvement
    pro_drill_evaluation --> pro_drill_design
    pro_backup_restore_drill --> pro_drill_design
    cloud_healthcheck --> net_lb_algorithm
    net_routing --> net_lb_algorithm
    sec_vuln_priority --> sec_vuln_remediation
    pro_change_review --> sec_vuln_remediation
    cloud_cli_sandbox --> cloud_tag_policy
    cloud_iam_policy --> cloud_tag_policy
    pro_incident_order --> pro_severity_classification
    pro_incident_escalation --> pro_severity_classification
    pro_outage_response --> pro_supplier_incident
    pro_incident_response --> pro_supplier_incident
    splunk --> sec_mail_log
    sec_log_correlation --> sec_mail_log
    cloud_cli_sandbox --> cloud_network
    cloud_iam_policy --> cloud_network
    pro_incident_response --> pro_incident_communication
    pro_outage_report --> pro_incident_communication
    pro_change_review --> pro_rollback_drill
    pro_ops_automation --> pro_rollback_drill
    cloud_backup --> pro_rollback_drill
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
    class intro_units,intro_spreadsheet,intro_csv,fe_radix,fe_logic,fe_float,fe_availability,fe_network,fe_datastruct,fe_sort,fe_pseudocode,fe_sql,fe_normalize,fe_schedule,fe_os,fe_checksum,subnet,net_ipv6,cisco_router,wireshark,splunk,windows_eventlog,sec_acl,sec_crypto_calc,sec_log_correlation,cloud_size,ap_throughput,ap_txn_lock,net_routing,cloud_scaling,cloud_cli_sandbox,net_vlan,net_dns,sec_password_risk,cloud_healthcheck,ap_cost_effect,ap_control_cycle,fe_amdahl,fe_graph,pro_outage,pro_incident_order,intro_datetime,intro_encoding,cloud_backup,pro_incident_response,pro_design_review,pro_ops_automation,net_dhcp_nat,sec_web_log,cloud_iam_policy,pro_change_review,pro_outage_report,net_tcp_session,sec_mail_log,cloud_network,pro_incident_communication,pro_rollback_drill,net_bgp_path,sec_vuln_priority,cloud_k8s_basics,pro_postmortem,pro_release_judgment,net_tls_handshake,sec_account_audit,cloud_cost_optimize,pro_incident_escalation,pro_drill_evaluation,net_http_request,sec_phishing_triage,cloud_storage_tier,pro_alert_tuning,pro_backup_restore_drill,net_ndp,sec_certificate_check,cloud_logging_basics,pro_runbook_improvement,pro_drill_design,net_lb_algorithm,sec_vuln_remediation,cloud_tag_policy,pro_severity_classification,pro_supplier_incident done
    class intro_file_path,intro_graph_read,fe_probability,fe_logic_simplify,fe_file_system,fe_syntax_tree,fe_data_comm,fe_access_model todo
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
        py_pandas_clean["py-pandas-clean"]
        data_time_series["data-time-series"]
        py_pandas_window["py-pandas-window"]
        stats_hypothesis["stats-hypothesis"]
        stats_anova["stats-anova"]
        data_ab_test["data-ab-test"]
        data_outlier_investigate["data-outlier-investigate"]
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
        ml_overfit_curve["ml-overfit-curve"]
        ml_feature_scale["ml-feature-scale"]
        ml_class_imbalance["ml-class-imbalance"]
        ml_calibration["ml-calibration"]
        ml_decision_tree["ml-decision-tree"]
        ml_ensemble_basics["ml-ensemble-basics"]
        ml_clustering["ml-clustering"]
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
        pro_agent_approval["pro-agent-approval"]
        llm_rag_check["llm-rag-check"]
        llm_context_budget["llm-context-budget"]
        llm_tool_choice["llm-tool-choice"]
        llm_structured_output["llm-structured-output"]
        llm_cost_compare["llm-cost-compare"]
        llm_memory_management["llm-memory-management"]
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
    py_pandas_filter --> py_pandas_clean
    data_dirty --> py_pandas_clean
    data_aggregate --> data_time_series
    py_pandas_groupby --> data_time_series
    ml_error_metrics --> ml_feature_scale
    stats_summary --> ml_feature_scale
    llm_output_check --> llm_rag_check
    llm_answer_review --> llm_rag_check
    py_pandas_groupby --> py_pandas_window
    data_time_series --> py_pandas_window
    ml_confusion --> ml_class_imbalance
    ml_split --> ml_class_imbalance
    llm_token_cost --> llm_context_budget
    llm_rag_check --> llm_context_budget
    stats_summary --> stats_hypothesis
    stats_sampling --> stats_hypothesis
    ml_threshold --> ml_calibration
    ml_confusion --> ml_calibration
    agent_policy --> llm_tool_choice
    llm_safe_request --> llm_tool_choice
    stats_hypothesis --> stats_anova
    stats_summary --> stats_anova
    ml_confusion --> ml_decision_tree
    ml_split --> ml_decision_tree
    llm_prompt_slots --> llm_structured_output
    llm_context_budget --> llm_structured_output
    stats_hypothesis --> data_ab_test
    stats_sampling --> data_ab_test
    ml_confusion --> ml_ensemble_basics
    ml_error_metrics --> ml_ensemble_basics
    llm_token_cost --> llm_cost_compare
    stats_summary --> data_outlier_investigate
    data_dirty --> data_outlier_investigate
    ml_feature_scale --> ml_clustering
    stats_summary --> ml_clustering
    llm_context_budget --> llm_memory_management
    llm_token_cost --> llm_memory_management
    ml_error_metrics --> ml_overfit_curve
    ml_split --> ml_overfit_curve
    agent_policy --> pro_agent_approval
    pro_agent_safe_ops --> pro_agent_approval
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
    class intro_units,intro_spreadsheet,intro_csv,stats_summary,data_csv_select,data_aggregate,stats_bayes,stats_correlation,stats_regression,py_pandas_filter,ml_confusion,ml_error_metrics,ml_split,llm_token_cost,py_pandas_groupby,agent_log_triage,agent_policy,data_join,stats_sampling,ml_threshold,llm_prompt_slots,data_dirty,py_array_ops,ai_neuron_calc,llm_output_check,llm_safe_request,pro_agent_safe_ops,llm_answer_review,agent_run_metrics,py_pandas_clean,ml_overfit_curve,pro_agent_approval,data_time_series,ml_feature_scale,llm_rag_check,py_pandas_window,ml_class_imbalance,llm_context_budget,stats_hypothesis,ml_calibration,llm_tool_choice,stats_anova,ml_decision_tree,llm_structured_output,data_ab_test,ml_ensemble_basics,llm_cost_compare,data_outlier_investigate,ml_clustering,llm_memory_management done
```

注：図の辺は、主に `catalog.jsonl` の `prereq` と候補の前提（提案ファイル）です。重複を避けるため、AI 系の図では `fe-sql` や `splunk` など IT 系の図にある前提は省略しています（正確な前提は 3 節の表で確認できます）。

---

## 3. 教材の一覧表（段階 × 系統）

凡例：**済み**＝`catalog.jsonl` にある教材（リンク先は教材フォルダ）、**候補**＝未作成の候補。
型は `spec.yaml` の `type` です。

### 3.1 Stage 0 入門（track: intro）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`intro-units`](../intro-units/) | データ量と単位 | value |
| 済み | [`intro-spreadsheet`](../intro-spreadsheet/) | 表計算の式 | command |
| 済み | [`intro-csv`](../intro-csv/) | CSV とコマンドライン | command |
| 済み | [`intro-datetime`](../intro-datetime/) | 日付と時刻の計算 | value |
| 済み | [`intro-encoding`](../intro-encoding/) | 文字コードと符号化 | value |
| 候補 | `intro-file-path` | ファイルとパスの読み取り（絶対パスと相対パス、拡張子） | value（前提: `intro-csv`） |
| 候補 | `intro-graph-read` | グラフの読み取り（軸と凡例からの値の読み） | value（前提: `intro-spreadsheet`） |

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
| 済み | [`fe-amdahl`](../fe-amdahl/) | アムダールの法則 | value |
| 済み | [`fe-graph`](../fe-graph/) | グラフと最短経路 | value |
| 候補 | `fe-probability` | 確率と組み合わせの計算 | value（前提: `fe-radix`） |
| 候補 | `fe-logic-simplify` | 論理式の簡約 | value（前提: `fe-logic`） |
| 候補 | `fe-file-system` | ファイル管理とディスク容量の計算 | value（前提: `fe-availability`） |
| 候補 | `fe-syntax-tree` | 式の構文木と評価 | value（前提: `fe-pseudocode`） |
| 候補 | `fe-data-comm` | データ通信の符号化と変調の計算 | value（前提: `fe-network`） |
| 候補 | `fe-access-model` | アクセス制御モデルの選択 | choice（前提: `fe-sql`） |

注：`fe-os-scheduling`、`fe-checksum`、`fe-amdahl`、`fe-graph` は `track: fe` ですが、`courses.json` の基本情報コース（11 本）と `fe-curriculum.md` の 11 本には含まれません。

### 3.3 Stage 2 応用（`ap-*`）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`ap-throughput`](../ap-throughput/) | スループットと応答時間の設計 | value |
| 済み | [`ap-txn-lock`](../ap-txn-lock/) | トランザクションとロック | command |
| 済み | [`ap-cost-effect`](../ap-cost-effect/) | 稼働率改善の費用対効果 | value |
| 済み | [`ap-control-cycle`](../ap-control-cycle/) | 制御周期とサンプリング | value |

### 3.4 Stage 3 ネットワーク（track: network）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`subnet`](../subnet/) | IP アドレスとサブネット設計 | value |
| 済み | [`net-ipv6`](../net-ipv6/) | IPv6 アドレス | value |
| 済み | [`cisco-router`](../cisco-router/) | Cisco ルータ基礎 | command |
| 済み | [`wireshark`](../wireshark/) | 表示フィルタ基礎 | command |
| 済み | [`net-routing`](../net-routing/) | ルーティング表の判定 | command |
| 済み | [`net-vlan`](../net-vlan/) | VLANの設定 | command |
| 済み | [`net-dns`](../net-dns/) | DNS の名前解決 | command |
| 済み | [`net-dhcp-nat`](../net-dhcp-nat/) | DHCP と NAT | command |
| 済み | [`net-tcp-session`](../net-tcp-session/) | TCP セッションの追跡 | command |
| 済み | [`net-bgp-path`](../net-bgp-path/) | BGP の経路選択 | command |
| 済み | [`net-tls-handshake`](../net-tls-handshake/) | TLS ハンドシェイクの追跡 | command |
| 済み | [`net-http-request`](../net-http-request/) | HTTP リクエストとレスポンスの対応追跡 | command |
| 済み | [`net-ndp`](../net-ndp/) | 近傍探索（NDP）の追跡 | command |
| 済み | [`net-lb-algorithm`](../net-lb-algorithm/) | ロードバランサの振り分け | command |

### 3.5 Stage 3 セキュリティ（track: security）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`splunk`](../splunk/) | SPL 基礎 | command |
| 済み | [`windows-eventlog`](../windows-eventlog/) | Windows イベントログと AD | command |
| 済み | [`sec-acl`](../sec-acl/) | ACLの評価 | command |
| 済み | [`sec-crypto-calc`](../sec-crypto-calc/) | 暗号の計算 | value |
| 済み | [`sec-log-correlation`](../sec-log-correlation/) | ログの相関分析 | command |
| 済み | [`sec-password-risk`](../sec-password-risk/) | パスワードの強さの見積もり | value |
| 済み | [`sec-web-log`](../sec-web-log/) | Web アクセスログの調査 | command |
| 済み | [`sec-mail-log`](../sec-mail-log/) | メールログの調査 | command |
| 済み | [`sec-vuln-priority`](../sec-vuln-priority/) | 脆弱性スキャン結果の優先付け | value |
| 済み | [`sec-account-audit`](../sec-account-audit/) | アカウント棚卸しと権限レビュー | choice |
| 済み | [`sec-phishing-triage`](../sec-phishing-triage/) | フィッシングメールの仕分けと報告判断 | choice |
| 済み | [`sec-certificate-check`](../sec-certificate-check/) | 証明書の棚卸しと確認 | choice |
| 済み | [`sec-vuln-remediation`](../sec-vuln-remediation/) | 脆弱性対応の確認（再スキャン結果の判定） | choice |

### 3.6 Stage 3 クラウド（track: cloud）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`cloud-size`](../cloud-size/) | クラウドの容量と料金 | value |
| 済み | [`cloud-scaling`](../cloud-scaling/) | オートスケーリングの追跡 | value |
| 済み | [`cloud-cli-sandbox`](../cloud-cli-sandbox/) | クラウド CLI の操作 | command |
| 済み | [`cloud-healthcheck`](../cloud-healthcheck/) | ヘルスチェックと切り替え | command |
| 済み | [`cloud-backup`](../cloud-backup/) | バックアップと復旧 | value |
| 済み | [`cloud-iam-policy`](../cloud-iam-policy/) | クラウドのアクセスポリシー | command |
| 済み | [`cloud-network`](../cloud-network/) | クラウドのネットワーク設定 | command |
| 済み | [`cloud-k8s-basics`](../cloud-k8s-basics/) | Pod の複製数とサービスの到達判定 | command |
| 済み | [`cloud-cost-optimize`](../cloud-cost-optimize/) | コスト最適化の計算 | value |
| 済み | [`cloud-storage-tier`](../cloud-storage-tier/) | ストレージ階層と取り出しコスト | value |
| 済み | [`cloud-logging-basics`](../cloud-logging-basics/) | クラウド監査ログの調査 | command |
| 済み | [`cloud-tag-policy`](../cloud-tag-policy/) | タグ付け規約の判定 | command |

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
| 済み | [`py-pandas-clean`](../py-pandas-clean/) | pandas のデータ整形 | command |
| 済み | [`data-time-series`](../data-time-series/) | 時系列データの集計 | command |
| 済み | [`py-pandas-window`](../py-pandas-window/) | pandas の累積と前回比 | command |
| 済み | [`stats-hypothesis`](../stats-hypothesis/) | 仮説検定とp値の判定 | value |
| 済み | [`stats-anova`](../stats-anova/) | 分散分析の計算 | value |
| 済み | [`data-ab-test`](../data-ab-test/) | A/Bテスト結果の読み方 | choice |
| 済み | [`data-outlier-investigate`](../data-outlier-investigate/) | 外れ値の調査と扱いの判断 | choice |
| 済み | [`data-join`](../data-join/) | 表の結合 | command |
| 済み | [`data-dirty`](../data-dirty/) | 汚れたデータの点検 | value |
| 済み | [`stats-sampling`](../stats-sampling/) | 標本と標準誤差 | value |
| 済み | [`py-array-ops`](../py-array-ops/) | 配列の演算 | value |

### 3.8 Stage 3 機械学習（track: ml）

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`ml-confusion`](../ml-confusion/) | 混同行列と評価指標 | value |
| 済み | [`ml-error-metrics`](../ml-error-metrics/) | 回帰の誤差指標 | value |
| 済み | [`ml-split`](../ml-split/) | データの分割と交差検証 | value |
| 済み | [`ml-threshold`](../ml-threshold/) | しきい値と評価指標 | value |
| 済み | [`ai-neuron-calc`](../ai-neuron-calc/) | ニューロンの計算 | value |
| 済み | [`ml-overfit-curve`](../ml-overfit-curve/) | 学習曲線と過学習 | value |
| 済み | [`ml-feature-scale`](../ml-feature-scale/) | 特徴量の標準化とクリッピング | value |
| 済み | [`ml-class-imbalance`](../ml-class-imbalance/) | 不均衡データの再サンプルとクラス重み | value |
| 済み | [`ml-calibration`](../ml-calibration/) | 予測確率の較正 | value |
| 済み | [`ml-decision-tree`](../ml-decision-tree/) | 決定木の分割計算 | value |
| 済み | [`ml-ensemble-basics`](../ml-ensemble-basics/) | アンサンブルの基礎計算（投票と平均） | value |
| 済み | [`ml-clustering`](../ml-clustering/) | クラスタリングの計算（k-means） | value |

### 3.9 Stage 3 LLM・AI エージェント（track: llm）

| 状態 | id | 題材 | 型（前提） |
| --- | --- | --- | --- |
| 済み | [`llm-token-cost`](../llm-token-cost/) | トークンと料金の見積もり | value |
| 済み | [`llm-safe-request`](../llm-safe-request/) | 安全な依頼文 | choice |
| 済み | [`agent-log-triage`](../agent-log-triage/) | AI エージェントのログ点検 | command |
| 済み | [`agent-policy`](../agent-policy/) | AI エージェントの権限ポリシー | command |
| 済み | [`llm-prompt-slots`](../llm-prompt-slots/) | プロンプトの組み立て | value |
| 済み | [`llm-output-check`](../llm-output-check/) | LLMの出力の照合 | value |
| 済み | [`agent-run-metrics`](../agent-run-metrics/) | エージェント実行の集計 | value |
| 済み | [`llm-answer-review`](../llm-answer-review/) | LLM の回答の見直し | choice |
| 済み | [`llm-rag-check`](../llm-rag-check/) | 検索結果と回答の裏付け確認 | choice |
| 済み | [`llm-context-budget`](../llm-context-budget/) | コンテキスト予算に収める断片の選択 | choice |
| 済み | [`llm-tool-choice`](../llm-tool-choice/) | ツール選択の判断 | choice |
| 済み | [`llm-structured-output`](../llm-structured-output/) | 構造化出力の検証 | choice |
| 済み | [`llm-cost-compare`](../llm-cost-compare/) | LLMの費用比較と損益分岐 | value |
| 済み | [`llm-memory-management`](../llm-memory-management/) | 会話履歴の保持と削除の判断 | choice |

### 3.10 Stage 4 プロ

`pro-*` の教材です。カタログの `track` は表示分野であり、ここでは Stage 4 として数えます。詳細は 4 節と 5 節にまとめます。

| 状態 | id | 題材 | 型 |
| --- | --- | --- | --- |
| 済み | [`pro-outage-response`](../pro-outage-response/) | 障害対応 | scenario |
| 済み | [`pro-incident-order`](../pro-incident-order/) | インシデント対応の手順 | scenario |
| 済み | [`pro-agent-safe-ops`](../pro-agent-safe-ops/) | AI エージェントの安全な運用 | scenario |
| 済み | [`pro-incident-response`](../pro-incident-response/) | セキュリティインシデント対応 | scenario |
| 済み | [`pro-design-review`](../pro-design-review/) | 設計レビュー | choice |
| 済み | [`pro-ops-automation`](../pro-ops-automation/) | 運用作業の自動化 | command |
| 済み | [`pro-agent-approval`](../pro-agent-approval/) | エージェントの承認判断 | scenario |
| 済み | [`pro-change-review`](../pro-change-review/) | 変更手順のレビュー | choice |
| 済み | [`pro-outage-report`](../pro-outage-report/) | 障害報告の見直し | choice |
| 済み | [`pro-incident-communication`](../pro-incident-communication/) | インシデント対応中の連絡文の見直し | choice |
| 済み | [`pro-rollback-drill`](../pro-rollback-drill/) | 切り戻しの演習 | scenario |
| 済み | [`pro-postmortem`](../pro-postmortem/) | 振り返りの見直し | choice |
| 済み | [`pro-release-judgment`](../pro-release-judgment/) | リリース可否の判断 | scenario |
| 済み | [`pro-incident-escalation`](../pro-incident-escalation/) | エスカレーション判断 | scenario |
| 済み | [`pro-drill-evaluation`](../pro-drill-evaluation/) | 復旧演習の評価 | choice |
| 済み | [`pro-alert-tuning`](../pro-alert-tuning/) | アラートしきい値の見直し | choice |
| 済み | [`pro-backup-restore-drill`](../pro-backup-restore-drill/) | バックアップからの復旧演習 | scenario |
| 済み | [`pro-runbook-improvement`](../pro-runbook-improvement/) | 運用手順書の改善レビュー | choice |
| 済み | [`pro-drill-design`](../pro-drill-design/) | 復旧演習の設計 | choice |
| 済み | [`pro-severity-classification`](../pro-severity-classification/) | 深刻度の分類 | scenario |
| 済み | [`pro-supplier-incident`](../pro-supplier-incident/) | 外部サービス障害への対応 | scenario |

---

## 4. Stage 4 プロの型（choice・scenario の正式仕様と、review・order を作らなかった理由）

`choice` 型と `scenario` 型は [`common-spec.yaml`](../common-spec.yaml) に正式に入っています（要約は 5.1 節）。
見直しに新しい `review` 型は作らず、choice 型の複数選択で代用しました。手順の並べ替えにも独立した `order` 型は作らず、scenario 型で代用しました。

| 型 | 考え方 | 主な題材 | 前提 |
| --- | --- | --- | --- |
| `choice`（選択型・複数選択を含む） | 場面文と選択肢を出し、安全な対応を選ばせる。見直しは「誤りや根拠不足の文をすべて選ぶ」複数選択で表し、正しい文を選ばないことも判定します | `llm-safe-request`（登録済み）、`llm-answer-review`（登録済み。複数選択を中心）、`pro-design-review`（登録済み。複数選択を中心） | `llm-token-cost`、`llm-prompt-slots`、`llm-output-check`、`ap-throughput`、`ap-txn-lock` |
| `scenario`（場面進行型） | 障害やインシデントを時間順に進める。新しい情報が入るたびに次の一手を選ぶと、`next` の分岐と `effects` で状態（影響範囲・復旧状況）が変わります。最後に `required` と `forbidden` で経路を判定します | `pro-outage-response`（登録済み）、`pro-agent-safe-ops`（登録済み）、`pro-incident-order`（登録済み）、`pro-incident-response`（登録済み） | `sec-log-correlation`、`cloud-scaling`、`cloud-healthcheck`、`agent-log-triage`、`agent-policy` |
| `command`（複数行を 1 回で実行） | 複数行の手順を 1 つの回答として実行し、出力と状態で判定します（`common-spec.yaml` の command の決まりどおり）。型の拡張はしませんでした | `pro-ops-automation`（登録済み。運用作業の自動化） | `intro-csv`、`cloud-cli-sandbox`、`cloud-healthcheck` |

**review 型を当面不要と判断した理由**

- 見直しの課題（設計書やLLMの回答から誤りをすべて選ぶ）は、choice 型の複数選択（`multiple: true`）と、選択肢ごとの `why` で表せます。第 11 弾では `llm-answer-review` と `pro-design-review` をこの形で作りました（提案：`docs/proposals/batch11.yaml`）。
- choice 型は正式仕様と検査・ブラウザテストがすでにあるため、新しい型を足す場合に必要な仕様の追加、検査スクリプトの拡張、テストの書き換えが不要です。
- 自由記述で書き直させる採点は、新しい型を作っても自動判定には限界があります。その代わりに「誤りをすべて選ぶ」形に寄せ、理由は `why` で示します。
- `order` 型についても、`pro-incident-order` を scenario 型の経路判定で表せたため、独立した型は作りませんでした。

補足：

- 暗記中心の題材（試験の用語など）も `choice` 型で扱う候補になります。ただし優先順位は Stage 4 の場面判断の方が上です。

---

## 5. 作る順番（第 17・18 弾の登録と、次の第 19 弾以降の計画）

第 17 弾と第 18 弾の 16 本はカタログに登録済みです（カタログは 129 本）。横断点検の結果は [`audit-2026-12.md`](./audit-2026-12.md) にまとめています。

次の第 19 弾以降（96 本）は 6 節「第 19〜30 弾の計画」に確定版として書いています。機械用には [`batches-19-30.tsv`](./proposals/batches-19-30.tsv) にも同じ内容を置いています。

### 5.1 choice 型・scenario 型（正式な仕様）

正は [`common-spec.yaml`](../common-spec.yaml) です（`spec_fields`、`dom`、`answering`、`testing`）。以下はその要約です。

**choice 型の要約**

- `tasks[].choices` は選択肢の配列（2 つ以上）。各要素は `key`（「a」〜の英字 1 文字）、`text`（選択肢の文面）、`why`（選んだときに出す理由を 1 行）を持ち、`key` はタスク内で重複しません。
- `tasks[].multiple` は単一選択（false）か複数選択（true）かを必ず書きます。false のとき `accept` は 1 要素で、その `key` も 1 つだけです。
- `accept` と `reject` は文字列の配列です。複数選択の正解は `key` をカンマで区切った文字列（例：「a,c」）を 1 要素にし、順不同で判定します。
- 判定は「回答」ボタンで行い、未選択では判定しません。判定の単位は 1 問で、`data-result` に「○ 正解」か「✕ 不正解」を出します。選択を書き直したら判定は消えます。不正解のときは、選んだ選択肢ごとに `choices[].why` を 1 行ずつ出します。

**scenario 型の要約**

- `tasks[].steps` は段階の配列（1 つ以上）です。各要素は `id`、`text`（その段階の状況文）、`options`（選択肢の配列）を持ち、配列の最初の段階が開始段階です。直線に並べるのではなく、各選択肢の `next`（次の段階の `id` か「end」）で進む段階を選びます。
- `options` の各要素は `id`、`text`（行動の文面）、`next`、`why`（選んだときに履歴へ出す理由を 1 行）を持ち、任意で `effects`（状態の変化を「状態名: 数値・真偽・文字列」のマップで書くもの。例：影響範囲・復旧・証拠保全）を持てます。段階の `id` と選択肢の `id` はタスク内で一意にし、到達できない段階や循環を作りません。
- `tasks[].required` は最後までに必ずとるべき行動の選択肢 `id` の配列、`tasks[].forbidden` はとってはいけない行動の選択肢 `id` の配列です。どちらも重複させず、実在する選択肢 `id` だけを書き、`required` と `forbidden` に共通の `id` は書きません（空配列も可）。
- `accept` は正解となる選択の経路の例で、選択肢 `id` を「>」でつないだ文字列（例：「notify>isolate」）を書きます。必須（`required`）をすべて含み禁止（`forbidden`）を含まない経路です。`reject` は禁止を含むか必須が欠ける経路を 1 つ以上書きます。
- 1 段階を画面に出し、選択肢ボタン（`data-option`）を押して進めます。途中で戻ることはできず、選んだ行動とその `why`、`effects` による状態の変化は履歴として画面に残ります。`next` が「end」の段階を選ぶと終了し、`data-result` に「○ 達成」か「✕ 未達成」を出します。未達成のときは、欠けた必須行動と、とってしまった禁止行動を文字で示します。やり直しはリセットだけです。

**検査の要約（`testing`）**

- 静的検査：choice 型は `key` の重複がなく、`accept` と `reject` の `key` が `choices` にあり、`multiple` が false のとき `accept` が 1 要素で `key` が 1 つであることを確かめます。scenario 型は、`steps` の `next` が段階 `id` か `end` で、到達できない段階がなく、`required` と `forbidden` の `id` が実在し、`accept` の経路がたどれて必須を満たし禁止を含まず、`reject` の経路がたどれて条件を満たさないことを確かめます。
- ブラウザテスト：`accept` はすべて正解・達成になり、`reject` はどれもそうなりません。choice 型は未選択では判定せず、選択を変えると判定が消えることを確かめます。scenario 型は進めた履歴が画面に残り、リセットで最初に戻ることを確かめます。

### 5.2 先に行う作業：全教材の横断点検

新規教材を作る前に、全教材（113 本）を横断して次を点検します。点検の結果で直すものがあれば、教材そのものの修正は各フォルダの担当作業とし、候補の順序や差し替えはこのロードマップに反映します。

- **問題数のばらつき**：`catalog.jsonl` の `tasks` と各 `spec.yaml` の問題数を突き合わせ、scenario 型（3 問前後）と value／command／choice 型（8〜10 問前後）の違いが意図どおりか、極端に少ない・多い教材がないかを確認します。
- **目安時間**：`minutes` が問題数と型に合っているか（例：scenario 3 問で 20 分、value 10 問で 20 分）を確認し、外れ値があれば理由を残すか直します。
- **前提の連鎖**：`prereq` に循環がないこと（検査で担保）、到達できない教材や前提の深すぎる連鎖がないこと、Stage の修了条件（1 節）と `prereq` の向きがずれないことを確認します。
- **同じ題材の重なり**：タイトルと説明（`desc`）が似る教材を並べ、同じ操作・同じ問いがないかを確認します。重なりが見つかったら、9 節の「見直す候補の考え方」に沿って差し替え案を明記します。

**初期集計（2026-12-31、カタログ 113 本を集計）**

| 観点 | 集計 |
| --- | --- |
| 問題数（型別） | value 型 53 本（8 問が 35 本、10 問が 17 本、9 問が 1 本）、command 型 36 本（8 問が 32 本、5 問が 1 本、6 問が 2 本、9 問が 1 本）、choice 型 15 本（8 問が 13 本、7 問が 2 本）、scenario 型 9 本（すべて 3 問） |
| 目安時間 | 15 分が 34 本、20 分が 67 本、25 分が 12 本 |
| 前提の連鎖 | 前提なしの教材は 6 本。連鎖の深さの最大は 8（`llm-structured-output` と `pro-backup-restore-drill`）。タイトルの完全な重複はありませんでした |

点検で意図を確認する主な外れ値：scenario 型がすべて 3 問であること（設計どおりか確認）、command 型で 5〜6 問の教材（`cisco-router` 5 問、`wireshark` と `splunk` 6 問。既存 5 本の手直し後も問題数は当時のままです）。

実施結果と詳細（問題数・目安時間・前提の連鎖・題材の重なりの集計と、外れ値の表）は [`audit-2026-12.md`](./audit-2026-12.md) にまとめました。教材そのものは直していません。

### 5.3 第 17 弾（登録済み）：Stage 3〜4 の不足から選んだ 8 本

選ぶ順番の決まり：(1) 前提がすべてカタログ（113 本）にある教材で揃うこと、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存教材と内容が重ならないこと、(4) 系統ごとに不足している操作を埋めること。

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-ndp` | 近傍探索（NDP）の追跡（RS・RA・NS・NA） | command | `net-ipv6`、`wireshark` | `net-ipv6` はアドレス表記と種類まで。NDP の送受信と近傍表の更新は新しく、`net-dhcp-nat`（IPv4 の割当）とも重なりません |
| 2 | `sec-certificate-check` | 証明書の確認と期限切れへの対応（棚卸し表の判定） | choice | `net-tls-handshake`、`sec-web-log` | `net-tls-handshake` は接続時の検証の流れ。証明書の一覧から期限切れ・対象外れ・チェーン不足を選ぶ棚卸し判断は新しく、重なりません |
| 3 | `cloud-logging-basics` | クラウド監査ログの調査（API 呼び出し履歴の絞り込み） | command | `cloud-cli-sandbox`、`splunk` | `splunk` は汎用のログ集計、`agent-log-triage` はエージェントのツール呼び出し。クラウド API の呼び出し履歴の調査は新しい対象で、重なりません |
| 4 | `data-ab-test` | A/B テスト結果の読み方（層別の違いと結論の誤り） | choice | `stats-hypothesis`、`stats-sampling` | `stats-hypothesis` は検定統計量の計算。結果の表から結論の誤りをすべて選ぶ読み方は新しく、`stats-sampling`（信頼区間）とも重なりません |
| 5 | `ml-ensemble-basics` | アンサンブルの基礎計算（投票と平均） | value | `ml-confusion`、`ml-error-metrics` | 既存のモデルは分類の指標、回帰の誤差、決定木、ニューロンまで。複数モデルの投票と平均で1つにまとめる計算は新しく、重なりません |
| 6 | `llm-cost-compare` | モデルと方式の費用比較（キャッシュ、バッチ、自前運用の損益分岐） | value | `llm-token-cost`、`cloud-cost-optimize` | `llm-token-cost` は 1 方式の料金と上限の見積もり。方式同士の損益分岐の比較は新しく、`cloud-cost-optimize`（インフラの削減）とも重なりません |
| 7 | `pro-runbook-improvement` | 運用手順書の改善レビュー | choice | `pro-ops-automation`、`pro-postmortem` | `pro-change-review` は変更手順書のレビュー、`pro-postmortem` は再発防止策の選別。定常運用の手順書（順序、手順の検証可能性、属人化）の改善選別は新しく、重なりません |
| 8 | `pro-drill-design` | 復旧演習の設計（目的、範囲、成功基準） | choice | `cloud-backup`、`pro-drill-evaluation`、`pro-backup-restore-drill` | `pro-drill-evaluation` は終わった演習の評価、`pro-backup-restore-drill` は復旧の実行。演習を始める前の設計の選別は新しく、重なりません |

前提はすべてカタログにある教材です。

### 5.4 次バッチ（第 18 弾・確定版）：既存 113 本と重ならない 8 本

選ぶ順番の決まり：(1) 前提がすべてカタログ（113 本）にある教材で揃うこと、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存 113 本および作成中の第 17 弾 8 本と内容が重ならないこと、(4) 系統ごとに不足している操作を埋めること。

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-lb-algorithm` | ロードバランサの振り分け（ラウンドロビン、最小接続、IP ハッシュ） | command | `cloud-healthcheck`、`net-routing` | `cloud-healthcheck` はヘルスチェックの設定と切り替えまで。振り分け方式そのものの追跡は新しく、`net-bgp-path`（経路選択）とも重なりません |
| 2 | `sec-vuln-remediation` | 脆弱性対応の確認（再スキャン結果の判定） | choice | `sec-vuln-priority`、`pro-change-review` | `sec-vuln-priority` は優先度の算定まで。対応後の再スキャンで直ったかを判定する点は新しく、重なりません |
| 3 | `cloud-tag-policy` | タグ付け規約の判定（必須タグと値の検査） | command | `cloud-cli-sandbox`、`cloud-iam-policy` | `cloud-cli-sandbox` はタグ付けの操作まで。規約に合わないリソースを見つけて直す判定は新しく、`cloud-iam-policy`（権限）とも重なりません |
| 4 | `data-outlier-investigate` | 外れ値の調査と扱いの判断（残す・直す・外す） | choice | `stats-summary`、`data-dirty` | `data-dirty` は欠損・重複・型違いの検出、`stats-summary` は外れ値の影響の計算。個別の値に扱いを決める判断は新しく、重なりません |
| 5 | `ml-clustering` | クラスタリングの計算（k-means の割り当てと中心の更新） | value | `ml-feature-scale`、`stats-summary` | 既存の機械学習は教師ありの分類・回帰・決定木まで。教師なしの割り当てと中心更新の計算は新しく、重なりません |
| 6 | `llm-memory-management` | 会話履歴の保持と削除の判断 | choice | `llm-context-budget`、`llm-token-cost` | `llm-context-budget` は 1 回の依頼の中の断片選び。履歴を残す・要約して残す・消すの判断は新しく、`llm-safe-request`（機密を入れない）とも重なりません |
| 7 | `pro-severity-classification` | 深刻度の分類（初動時のレベル判定） | scenario | `pro-incident-order`、`pro-incident-escalation` | `pro-incident-order` は手順の順番、`pro-incident-escalation` は上げるタイミング。初動でレベルを付ける分類は新しく、重なりません |
| 8 | `pro-supplier-incident` | 外部サービス障害への対応 | scenario | `pro-outage-response`、`pro-incident-response` | 既存の障害・インシデント対応は自組織側の場面。外部サービスの障害で代替手段と連絡を選ぶ点は新しく、重なりません |

前提はすべてカタログにある教材です。この 8 本が揃うと、図の枠線の候補はなくなります。

---

## 6. 第 19〜30 弾の計画（96 本）

既存 129 本と重ならないように、Stage 0〜4 とトラックの不足を埋める順に、1 弾 8 本 × 12 弾 = 96 本を確定します。
選ぶ順番の決まり：(1) 前提は必ず既存教材か、それより前の弾の教材にすること、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存教材と内容が重ならないこと、(4) 系統ごとに不足している操作を埋めることです。
同じ内容を機械用に [`batches-19-30.tsv`](./proposals/batches-19-30.tsv) にも書いています（列：batch, id, type, prereq, 題材）。

### 第 19 弾：入門と基礎理論の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `intro-file-path` | ファイルとパスの読み取り（絶対パスと相対パス、拡張子） | value | `intro-csv` | `intro-csv` は中身の処理（head・grep など）まで。パス文字列の読み方と変換は新しく、重なりません |
| 2 | `intro-graph-read` | グラフの読み取り（軸と凡例からの値の読み） | value | `intro-spreadsheet` | `intro-spreadsheet` は式の実行まで。グラフから値を読む読み方は新しく、`data-time-series`（時系列の集計）とも重なりません |
| 3 | `fe-probability` | 確率と組み合わせの計算 | value | `fe-radix` | `stats-bayes` は条件付き確率とベイズまで。組み合わせ数と順列の計算は新しく、重なりません |
| 4 | `fe-logic-simplify` | 論理式の簡約 | value | `fe-logic` | `fe-logic` は演算と真理値表まで。式を簡約する手順は新しく、重なりません |
| 5 | `fe-file-system` | ファイル管理とディスク容量の計算 | value | `fe-availability` | `fe-availability` は稼働率と性能まで。ファイル割当てと容量の計算は新しく、重なりません |
| 6 | `fe-syntax-tree` | 式の構文木と評価 | value | `fe-pseudocode` | `fe-pseudocode` は文のトレースまで。式の構文木を作って評価する点は新しく、`fe-datastruct` の逆ポーランド記法とも重なりません |
| 7 | `fe-data-comm` | データ通信の符号化と変調の計算 | value | `fe-network` | `fe-network` は伝送時間と待ち行列まで。変調方式ごとの伝送速度の計算は新しく、重なりません |
| 8 | `fe-access-model` | アクセス制御モデルの選択 | choice | `fe-sql` | `sec-acl` は Cisco ACL の設定まで。モデル（誰が何をできるか）の選択は新しく、重なりません |

### 第 20 弾：基礎（データベース・システム・ネットワーク計算）の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `fe-sql-setops` | SQL の集合演算とビュー | command | `fe-sql`、`fe-normalize` | `fe-sql` は SELECT・JOIN・集約まで。集合演算とビューの定義は新しく、重なりません |
| 2 | `fe-index-calc` | 索引の探索段数と容量の計算 | value | `fe-datastruct`、`fe-sql` | `fe-datastruct` のハッシュ格納位置とは別に、B+木の段数とページ数の計算が新しく、重なりません |
| 3 | `fe-process-state` | プロセスの状態遷移の追跡 | value | `fe-os-scheduling` | `fe-os-scheduling` は待ち時間とページングまで。状態の遷移（実行中・待機・I/O待ち）の追跡は新しく、重なりません |
| 4 | `fe-interrupt` | 割り込みと処理時間の計算 | value | `fe-os-scheduling`、`fe-availability` | スケジューリングの待ち時間とは別に、割り込みの頻度と処理負荷の計算が新しく、重なりません |
| 5 | `fe-protocol-stack` | プロトコルスタックの階層選択 | choice | `fe-network`、`subnet` | `fe-network` は伝送の計算まで。階層の役割の選別は新しく、`net-ndp`（個別プロトコル）とも重なりません |
| 6 | `fe-storage-raid` | RAID の容量と耐障害性の計算 | value | `fe-availability`、`intro-units` | `fe-availability` の並列稼働率とは別に、RAID レベルごとの容量と故障許容台数の計算が新しく、重なりません |
| 7 | `fe-scheduling-priority` | 優先度付きスケジューリングの追跡 | value | `fe-os-scheduling` | `fe-os-scheduling` の FCFS・SJF・ラウンドロビンとは別に、優先度とエージングの追跡が新しく、重なりません |
| 8 | `fe-data-constraints` | データモデルの制約チェック（NULL・一意・外部キー） | choice | `fe-normalize`、`fe-sql` | `fe-normalize` は正規形まで。行データが制約に反するかの選別は新しく、重なりません |

### 第 21 弾：応用情報の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `ap-service-level` | SLA と稼働率目標の計算 | value | `fe-availability`、`ap-throughput` | `fe-availability` は稼働率の基礎まで。目標値からの許容停止時間の計算は新しく、重なりません |
| 2 | `ap-risk-quantify` | リスクの定量化（期待損失） | value | `fe-availability`、`ap-cost-effect` | `ap-cost-effect` は導入効果まで。発生確率×影響額の期待損失の計算は新しく、重なりません |
| 3 | `ap-data-modeling` | ER 図からのテーブル設計 | choice | `fe-normalize`、`fe-sql` | `fe-normalize` は関数従属から正規形まで。ER 図からテーブルを起こす選別は新しく、重なりません |
| 4 | `ap-network-redundancy` | ネットワーク冗長設計の計算 | value | `net-routing`、`fe-availability` | `net-routing` は経路の判定まで。冗長化したときの稼働率と経路数の計算は新しく、重なりません |
| 5 | `ap-software-estimation` | ソフトウェア工数の見積り（FP 法） | value | `fe-schedule` | `fe-schedule` の EVM とクリティカルパスとは別に、規模からの工数換算が新しく、重なりません |
| 6 | `ap-quality-metrics` | テストのカバレッジと欠陥密度の計算 | value | `fe-pseudocode`、`ap-throughput` | 既存の性能計算とは別に、テストと欠陥の指標計算が新しく、重なりません |
| 7 | `ap-cloud-migration` | 移行方式の判断 | choice | `cloud-cli-sandbox`、`ap-cost-effect` | `cloud-cli-sandbox` は操作まで。移行方式（リフト＆シフト等）の選択は新しく、`cloud-cost-optimize`（削減計算）とも重なりません |
| 8 | `ap-system-audit` | システム監査手続きの選択 | choice | `ap-cost-effect`、`sec-account-audit` | `sec-account-audit` はアカウントの棚卸しまで。監査手続きの選別は新しく、運用手順書のレビュー（`pro-runbook-improvement`）とも重なりません |

### 第 22 弾：ネットワーク専門の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-ospf-area` | OSPF エリアと経路集約の判定 | command | `net-routing`、`net-vlan` | `net-routing` は静的経路と最長一致まで。エリア分けと集約の判定は新しく、`net-bgp-path`（経路選択）とも重なりません |
| 2 | `net-wifi-roaming` | 無線 LAN のチャネルとローミング | choice | `net-vlan`、`wireshark` | `net-vlan` は有線スイッチの設定まで。無線のチャネル選定とローミングの選別は新しく、重なりません |
| 3 | `net-snmp-monitor` | SNMP 監視値の読み取り | command | `net-dhcp-nat`、`cisco-router` | 既存のネットワーク教材は設定とパケットの追跡まで。監視値（OID）の読み取りは新しく、重なりません |
| 4 | `net-qos-priority` | QoS の優先制御の計算 | value | `fe-network`、`net-routing` | `fe-network` は伝送時間と待ち行列まで。優先度ごとの帯域配分の計算は新しく、重なりません |
| 5 | `net-multicast` | マルチキャスト配信の設計 | command | `net-routing`、`net-dhcp-nat` | `net-dhcp-nat` の変換とは別に、配信先と複製の追跡が新しく、重なりません |
| 6 | `net-vpn-tunnel` | VPN トンネルの選択と設定 | choice | `net-ndp`、`cloud-network` | `cloud-network` はクラウド内の経路まで。拠点間 VPN の方式選別は新しく、重なりません |
| 7 | `net-physical-layer` | 物理層の距離と給電の計算 | value | `fe-network`、`net-vlan` | 論理的な設定とは別に、ケーブル長と給電電力の計算が新しく、重なりません |
| 8 | `net-switching-fdb` | スイッチの MAC アドレステーブルの追跡 | command | `net-vlan`、`wireshark` | `net-vlan` は VLAN の設定まで。学習とフラッディングの追跡は新しく、重なりません |

### 第 23 弾：セキュリティ専門の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `sec-evidence-handling` | 証拠保全の手順選択 | choice | `sec-log-correlation`、`pro-incident-order` | `sec-log-correlation` はログの相関追跡まで。保全の順序と保管の選別は新しく、重なりません |
| 2 | `sec-malware-triage` | マルウェア判定メモの読み取り | choice | `sec-mail-log`、`sec-web-log` | ログ調査（集計側）とは別に、判定メモ1件ごとの分類と報告判断が新しく、重なりません |
| 3 | `sec-authentication` | 認証方式の選択（MFA・パスキー） | choice | `sec-account-audit`、`windows-eventlog` | `sec-account-audit` は棚卸しの選別まで。方式の選別と組み合わせの判断は新しく、重なりません |
| 4 | `sec-log-integrity` | ログの完全性検証（ハッシュ連鎖）の計算 | value | `sec-crypto-calc`、`sec-log-correlation` | `sec-crypto-calc` は暗号の計算まで。ハッシュ連鎖で改ざんを検出する計算は新しく、重なりません |
| 5 | `sec-network-isolation` | ネットワーク分離の設計判断 | choice | `sec-acl`、`cloud-network` | `sec-acl` は ACL の評価まで。分離の単位と境界の設計判断は新しく、重なりません |
| 6 | `sec-privacy-handling` | 個人情報の取り扱い判断 | choice | `llm-safe-request`、`sec-mail-log` | `llm-safe-request` は LLM への入力側。メールと記録の取り扱い判断は新しく、重なりません |
| 7 | `sec-patch-verification` | 修正適用の確認 | choice | `sec-vuln-remediation`、`pro-change-review` | `sec-vuln-remediation` は再スキャン結果の判定まで。適用証跡の確認の選別は新しく、重なりません |
| 8 | `sec-incident-scoping` | 影響範囲の特定 | choice | `sec-log-correlation`、`pro-incident-response` | `pro-incident-response` は対応の進行まで。どこまで影響したかを特定する選別は新しく、重なりません |

### 第 24 弾：クラウド専門の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cloud-database-select` | データベースサービスの選択 | choice | `cloud-size`、`fe-sql` | `cloud-size` は容量と料金まで。用途に合うサービスの選別は新しく、重なりません |
| 2 | `cloud-event-driven` | イベント駆動の流れの追跡 | command | `cloud-cli-sandbox`、`intro-csv` | CLIの操作とは別に、イベントの発生から処理までの流れの追跡が新しく、重なりません |
| 3 | `cloud-credential-rotation` | 資格情報ローテーションの判断 | choice | `cloud-iam-policy`、`sec-certificate-check` | `cloud-iam-policy` はポリシー判定まで。鍵の更新順序と失効の判断は新しく、重なりません |
| 4 | `cloud-region-failover` | リージョン切替時の復旧時間の計算 | value | `cloud-backup`、`cloud-network` | `cloud-backup` は世代数と復旧時間の基礎。リージョン切替時の所要時間の合算は新しく、重なりません |
| 5 | `cloud-data-migration` | 移行速度とダウンタイムの計算 | value | `cloud-storage-tier`、`cloud-size` | `cloud-storage-tier` は階層の移行まで。大容量データの転送速度と停止時間の計算は新しく、重なりません |
| 6 | `cloud-cost-allocation` | コスト配分の計算（タグ別集計） | value | `cloud-tag-policy`、`cloud-cost-optimize` | `cloud-cost-optimize` は削減額の計算まで。部署別への配分計算は新しく、重なりません |
| 7 | `cloud-serverless-basics` | サーバーレス関数の実行と料金の計算 | value | `cloud-scaling`、`cloud-size` | `cloud-scaling` はインスタンス台数の追跡。実行回数と時間からの料金計算は新しく、重なりません |
| 8 | `cloud-observability` | 監視指標の設計 | choice | `cloud-healthcheck`、`cloud-logging-basics` | `cloud-healthcheck` は個別の判定まで。指標とアラートの設計の選別は新しく、`pro-alert-tuning`（しきい値の見直し）とも重なりません |

### 第 25 弾：データ／統計の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `stats-nonparametric` | ノンパラメトリック検定の計算 | value | `stats-hypothesis`、`stats-summary` | `stats-hypothesis` は t 検定と比率の検定まで。順位に基づく検定の計算は新しく、重なりません |
| 2 | `data-quality-metrics` | データ品質の指標計算 | value | `data-dirty`、`py-pandas-clean` | `data-dirty` は不備の検出まで。完全性・一意性などの指標計算は新しく、重なりません |
| 3 | `py-pandas-reshape` | テーブルの形の変換（melt と pivot の逆変換） | command | `py-pandas-groupby`、`py-pandas-clean` | `py-pandas-groupby` の pivot_table とは逆方向の変換が新しく、重なりません |
| 4 | `data-dashboard-read` | ダッシュボードの異常検出（表示の読み） | choice | `data-time-series`、`stats-summary` | `data-time-series` は集計の計算まで。表示された指標の異常の選別は新しく、重なりません |
| 5 | `stats-forecast-basics` | 移動平均による予測の計算 | value | `data-time-series`、`stats-regression` | `data-time-series` は実績の集計まで。予測値の計算は新しく、重なりません |
| 6 | `data-text-count` | テキストの頻出語の集計 | command | `intro-csv`、`py-pandas-filter` | 表の数値集計とは別に、文字列の頻度の数え方が新しく、重なりません |
| 7 | `data-survey-sampling` | 層化標本の設計計算（配分の決定） | value | `stats-sampling`、`stats-summary` | `ml-split` の層化抽出の件数とは別に、調査の配分比率の決定計算が新しく、重なりません |
| 8 | `stats-partial-correlation` | 部分相関の計算 | value | `stats-correlation`、`stats-regression` | `stats-correlation` は単相関まで。第三変数を除いた相関の計算は新しく、重なりません |

### 第 26 弾：機械学習の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `ml-linear-model` | 重回帰の係数計算 | value | `stats-regression`、`ml-error-metrics` | `stats-regression` は単回帰まで。変数を増やした係数の計算は新しく、重なりません |
| 2 | `ml-logistic-calc` | ロジスティック回帰の確率計算 | value | `ai-neuron-calc`、`ml-confusion` | `ai-neuron-calc` のシグモイド出力とは別に、分類確率からの判定の計算が新しく、重なりません |
| 3 | `ml-knn-distance` | k-NN の距離計算 | value | `ml-feature-scale`、`ml-split` | 既存のモデルは学習の計算まで。距離に基づく近傍判定の計算は新しく、重なりません |
| 4 | `ml-svm-margin` | サポートベクタのマージン計算 | value | `ml-confusion`、`stats-summary` | 決定木やニューロンとは別に、マージン最大化の幾何の計算が新しく、重なりません |
| 5 | `ml-pca-basics` | 主成分分析の方向計算 | value | `stats-correlation`、`ml-feature-scale` | `ml-clustering` の割り当てとは別に、分散の大きい方向を求める計算が新しく、重なりません |
| 6 | `ml-loss-functions` | 損失関数の計算（交差エントロピー、二乗誤差） | value | `ml-calibration`、`ml-error-metrics` | `ml-error-metrics` は予測後の誤差まで。学習時の損失の計算は新しく、重なりません |
| 7 | `ml-data-leakage-audit` | リーク監査（前処理の順序判定） | choice | `ml-split`、`ml-feature-scale` | `ml-split` のリーク箇所の番号判定とは別に、手順全体の監査の選別が新しく、重なりません |
| 8 | `ml-model-selection` | モデル選択の比較 | choice | `ml-overfit-curve`、`ml-calibration` | 個別の指標の計算とは別に、指標を並べて選ぶ判断が新しく、重なりません |

### 第 27 弾：LLM・AI エージェントの不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `llm-evaluation` | 生成物評価の指標計算 | value | `llm-output-check`、`ml-confusion` | `llm-output-check` は1文ごとの照合まで。複数回答の一致率などの指標計算は新しく、重なりません |
| 2 | `llm-injection-defense` | プロンプトインジェクション対策の選択 | choice | `llm-safe-request`、`agent-log-triage` | `agent-log-triage` はログ点検まで。入力側の対策選別は新しく、重なりません |
| 3 | `agent-memory-design` | エージェントの記憶設計 | choice | `llm-memory-management`、`agent-policy` | `llm-memory-management` は会話履歴の保持と削除まで。作業記憶の置き場の設計判断は新しく、重なりません |
| 4 | `llm-multimodal-input` | 画像入力の指示の組み立て | choice | `llm-prompt-slots`、`llm-tool-choice` | `llm-prompt-slots` は文章の要素まで。画像を指す指示の組み立ては新しく、重なりません |
| 5 | `agent-task-decomposition` | タスク分解の判断 | scenario | `llm-tool-choice`、`agent-run-metrics` | `llm-tool-choice` は道具の選別まで。依頼を手順に分ける判断の進行は新しく、重なりません |
| 6 | `llm-language-model-basics` | 言語モデルの基礎計算（次の単語の確率） | value | `stats-bayes`、`ai-neuron-calc` | ベイズ更新とは別に、系列確率の積の計算が新しく、重なりません |
| 7 | `agent-rag-operations` | RAG 索引の更新判断 | choice | `llm-rag-check`、`llm-context-budget` | `llm-rag-check` は回答の裏付け判定まで。索引を更新するタイミングの判断は新しく、重なりません |
| 8 | `llm-hallucination-mitigation` | 幻覚対策の選択 | choice | `llm-answer-review`、`llm-rag-check` | `llm-answer-review` は誤りの選別まで。対策の選別（出典提示、棄権、検証）は新しく、重なりません |

### 第 28 弾：Stage 4 プロ（運用・自動化）の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `pro-runbook-execution` | 手順書の実行 | scenario | `pro-runbook-improvement`、`pro-ops-automation` | `pro-runbook-improvement` は手順書の改善選別まで。書かれた手順を進める実行は新しく、重なりません |
| 2 | `pro-capacity-plan` | 容量計画の見直し | choice | `cloud-cost-optimize`、`ap-throughput` | `cloud-cost-optimize` は削減計算まで。伸び率と余裕の見直し選別は新しく、重なりません |
| 3 | `pro-slo-design` | SLO とエラーバジェットの計算 | value | `cloud-healthcheck`、`pro-alert-tuning` | `pro-alert-tuning` はしきい値の見直しまで。目標値と残量の計算は新しく、重なりません |
| 4 | `pro-change-window` | 変更時間枠の調整 | choice | `pro-change-review`、`pro-incident-communication` | `pro-change-review` は手順書レビューまで。時間枠と連絡の調整選別は新しく、重なりません |
| 5 | `pro-vendor-evaluation` | 外部サービスの評価 | choice | `pro-supplier-incident`、`cloud-cost-optimize` | `pro-supplier-incident` は障害時の対応まで。導入前の評価選別は新しく、重なりません |
| 6 | `pro-incident-handover` | 対応の引き継ぎ | scenario | `pro-incident-escalation`、`pro-incident-communication` | エスカレーション判断とは別に、担当交代時の引き継ぎの進行が新しく、重なりません |
| 7 | `pro-observability-review` | 監視の見直し | choice | `pro-alert-tuning`、`cloud-logging-basics` | `pro-alert-tuning` はしきい値まで。指標・アラート・ログの揃え方の見直しは新しく、重なりません |
| 8 | `pro-maintenance-plan` | 定期作業の計画と自動化の見直し | choice | `pro-ops-automation`、`cloud-backup` | `pro-ops-automation` は手順の自動化まで。定期作業の棚卸しと自動化範囲の選別は新しく、重なりません |

### 第 29 弾：Stage 4 プロ（対応・報告・改善）の不足

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `pro-timeline-rebuild` | 時系列の再構築（断片の並べ直し） | choice | `pro-incident-response`、`pro-outage-report` | `pro-outage-report` は報告書の矛盾の選別まで。断片から順序を組み直す点は新しく、重なりません |
| 2 | `pro-support-reply` | サポート返信の見直し | choice | `pro-incident-communication`、`pro-outage-report` | 対応中の連絡文とは別に、利用者への返信文の見直し選別が新しく、重なりません |
| 3 | `pro-root-cause-analysis` | 原因分析の進め方 | scenario | `pro-postmortem`、`pro-incident-response` | `pro-postmortem` は振り返りメモの選別まで。分析を進める分岐の判断は新しく、重なりません |
| 4 | `pro-action-tracking` | 対策の進捗確認 | choice | `pro-postmortem`、`pro-drill-evaluation` | 再発防止策の選別とは別に、期限と実施状況の確認選別が新しく、重なりません |
| 5 | `pro-knowledge-base-update` | 知識ベースの更新判断 | choice | `pro-runbook-improvement`、`llm-answer-review` | 手順書の改善とは別に、検索される知識の更新選別が新しく、重なりません |
| 6 | `pro-oncall-handover` | 当直の引き継ぎ | scenario | `pro-incident-handover`、`pro-incident-escalation` | 第 28 弾の引き継ぎとは別に、当直体制への引き継ぎ進行が新しく、重なりません |
| 7 | `pro-retrospective-facilitation` | 振り返りの進め方 | choice | `pro-postmortem`、`pro-outage-report` | メモの選別とは別に、会議の進め方と記録の選別が新しく、重なりません |
| 8 | `pro-stakeholder-update` | 関係者への更新文の作成 | choice | `pro-incident-communication`、`pro-severity-classification` | 利用者向け連絡とは別に、関係者ごとに開示範囲を分ける更新文の選別が新しく、重なりません |

### 第 30 弾：Stage 3〜4 の統合（仕上げ）

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-incident-triage` | ネットワーク障害の切り分け | scenario | `net-http-request`、`net-bgp-path`、`pro-outage-response` | 個別の追跡教材とは別に、症状から切り分ける統合判断が新しく、重なりません |
| 2 | `sec-incident-containment` | 封じ込めの判断 | scenario | `sec-vuln-remediation`、`pro-incident-response` | `pro-incident-response` は対応の進行まで。止める範囲の判断に絞った分岐は新しく、重なりません |
| 3 | `cloud-disaster-recovery` | 災害時の復旧判断 | scenario | `cloud-region-failover`、`pro-backup-restore-drill` | 復旧演習の実行とは別に、災害時の段階的な復旧判断が新しく、重なりません |
| 4 | `data-incident-analysis` | データ異常時の調査 | choice | `data-time-series`、`data-outlier-investigate` | 集計と外れ値の扱いとは別に、異常の出所を特定する調査選別が新しく、重なりません |
| 5 | `ml-model-incident` | モデル異常時の対応判断 | scenario | `ml-calibration`、`ml-overfit-curve`、`pro-incident-escalation` | 指標の計算とは別に、異常時に止める・直すの判断が新しく、重なりません |
| 6 | `llm-agent-incident` | エージェント障害時の対応判断 | scenario | `agent-log-triage`、`pro-agent-safe-ops`、`pro-incident-escalation` | ログ点検と安全な運用とは別に、障害時の対応判断の進行が新しく、重なりません |
| 7 | `pro-incident-commander` | 指揮役の判断 | scenario | `pro-incident-escalation`、`pro-severity-classification`、`pro-incident-communication` | 個々の判断教材とは別に、指揮役として束ねる統合判断が新しく、重なりません |
| 8 | `pro-service-recovery` | 復旧完了の判断 | scenario | `pro-drill-evaluation`、`pro-backup-restore-drill`、`pro-release-judgment` | 復旧の実行と演習の評価とは別に、完了を宣言する判断が新しく、重なりません |

前提はすべて既存教材か、それより前の弾の教材です。この 96 本が揃うと、図の枠線の候補はなくなります。

---

## 7. 高度人材への道（レーン分岐）

前提は、入門の第 31 弾（[`batches-31-intro.tsv`](./proposals/batches-31-intro.tsv) の 10 本）と既存 225 本（`catalog.jsonl`）です。
この上に、高度な IT・AI 人材として必要な知識を、レーン（専門の道）に分けて学べる教材群を設計します。型は value／command／choice／scenario のみを使い、教材はまだ作りません。
優先度は、セキュリティのレーン分岐（第 32〜37 弾）と、上位レベル（3〜4 相当の深掘り）を厚くすることです。なお、catalog の `level` は 1〜3 のままであり、ここでいう「上位レベル」はロードマップ上の深さの呼び方です。

参照先として挙げるもの（対応は要確認とし、断定しません）：IPA の ITSS+、情報処理安全確保支援士、[応用情報技術者試験](https://www.ipa.go.jp/shiken/kubun/ap.html)、高度試験（ネットワーク、データベース、システムアーキテクト、プロジェクトマネージャ、IT サービスマネージャ、システム監査）、[試験要綱・シラバスの索引](https://www.ipa.go.jp/shiken/syllabus/index.html)、NICE Framework など。
これらの試験区分やフレームワークの項目と教材の対応は、作る時点で公式ページ等で確認し直してください（要確認）。

各レーンの「使える既存教材」は現在の catalog の id です。「足りない教材」は下の割り付け表（7.4 節）で第 32〜41 弾に割り付けます。機械用には [`batches-32-41.tsv`](./proposals/batches-32-41.tsv) に同じ内容を書いています（列：batch, id, type, prereq, 題材とレーン名と詳しい作り方の指示）。

### 7.1 IT のレーン

**インフラ／SRE**

- 目的：システムを安定して動かし続け、障害時に速く戻す力を付ける。
- 到達像：監視の設計、展開方式の選択、エラーバジェットを前提とした運用判断ができる。
- 使える既存教材：`cloud-healthcheck`、`cloud-scaling`、`pro-ops-automation`、`pro-alert-tuning`、`pro-outage-response`、`net-incident-triage`、`cloud-observability`
- 足りない教材：第 38 弾の `sre-error-budget-policy`、`sre-deployment-strategy`、`sre-observability-design`、`sre-capacity-automation`

**クラウドアーキテクト**

- 目的：クラウド上の構成を設計し、見直せる力を付ける。
- 到達像：アカウント・ネットワーク・復旧を含めた構成案を作り、不足を指摘できる。
- 使える既存教材：`cloud-network`、`cloud-iam-policy`、`cloud-size`、`cloud-backup`、`pro-design-review`、`ap-network-redundancy`
- 足りない教材：第 38 弾の `cloud-well-architected`、`cloud-landing-zone`、`cloud-disaster-design`、`cloud-network-design-review`

**データベース／データ基盤**

- 目的：データの置き場と流れを設計し、性能と復旧を両立させる力を付ける。
- 到達像：索引・複製・バックアップ方式を選べ、データの流れ（パイプライン）を設計できる。
- 使える既存教材：`fe-sql`、`fe-normalize`、`fe-index-calc`、`ap-txn-lock`、`db-backup-strategy` 相当の `cloud-backup`、`data-time-series`、`py-pandas-window`
- 足りない教材：第 39 弾の `db-index-tuning`、`db-replication`、`db-backup-strategy`、`data-pipeline-design`

**ソフトウェア設計・開発**

- 目的：作り方（設計・テスト・出荷）を一通り確かめられる力を付ける。
- 到達像：アーキテクチャを選べ、テスト戦略を立て、CI/CD の流れを作れる。
- 使える既存教材：`pro-design-review`、`ap-quality-metrics`、`ap-software-estimation`、`pro-ops-automation`、`fe-pseudocode`、`sw` 系の基礎は `fe-*` 全般
- 足りない教材：第 39 弾の `sw-architecture-patterns`、`sw-testing-strategy`、`sw-cicd-pipeline`、`sw-code-review-principles`

**IT マネジメント**

- 目的：計画・サービスレベル・変更・監査をマネジメントできる力を付ける。
- 到達像：見積りとサービスレベルを見直せ、監査と変更管理の体制を設計できる。
- 使える既存教材：`fe-schedule`、`ap-service-level`、`ap-system-audit`、`pro-change-review`、`pro-change-window`、`ap-risk-quantify`
- 足りない教材：第 40 弾の `itmgmt-pm-estimation`、`itmgmt-service-level`、`itmgmt-audit-planning`、`itmgmt-change-governance`

### 7.2 AI のレーン

**ML エンジニア／MLOps**

- 目的：学習から運用までを回せる力を付ける。
- 到達像：モデルの登録・展開・監視・再学習の判断ができる。
- 使える既存教材：`ml-*` 全般、`mlops` の前提になる `cloud-scaling`、`pro-alert-tuning`、`ml-model-selection`
- 足りない教材：第 40 弾の `mlops-model-registry`、`mlops-monitoring`、`mlops-retraining`、`mlops-deployment`

**LLM アプリ・エージェント開発**

- 目的：LLM を使ったアプリとエージェントを設計・運用できる力を付ける。
- 到達像：構成を設計し、ツールの選択・タスク分解・記憶の運用・費用と時間の兼ね合いを判断できる。
- 使える既存教材：`llm-*` 全般、`agent-*` 全般、`llm-tool-choice`、`llm-context-budget`、`llm-cost-compare`
- 足りない教材：第 41 弾の `llm-app-architecture`、`llm-agent-evaluation`、`llm-cost-reliability`、`agent-memory-operations`

**AI ガバナンス／リスク**

- 目的：AI 利用のリスクを台帳・規程・報告の形で管理できる力を付ける。
- 到達像：リスクアセスメントとモデル台帳を作れ、AI インシデントの報告判断と規程の対応付けができる。
- 使える既存教材：`llm-safe-request`、`llm-answer-review`、`grc-*` 相当の `sec-privacy-handling`、`pro-incident-response`
- 足りない教材：第 41 弾の `aigov-risk-assessment`、`aigov-model-inventory`、`aigov-incident-reporting`、`aigov-regulation-mapping`

### 7.3 セキュリティのレーン（共通基盤の後に分岐）

共通基盤（第 32 弾）で土台を揃えてから、分岐のレーンに進みます。分岐の教材は、すべて教材内の架空環境・架空の記録で練習し、現実の攻撃手順の再現はしません。

**共通基盤**

- 目的：脅威の見方、身元とデータの扱い、リスクの数え方の土台を揃える。
- 到達像：脅威モデルを作れ、ゼロトラストの考え方で境界を外し、データ分類と初期設定の確認ができる。
- 使える既存教材：`sec-*` 全般、`sec-vuln-priority`、`sec-account-audit`、`splunk`
- 足りない教材：第 32 弾の `sec-threat-modeling`、`sec-zero-trust`、`sec-identity-lifecycle`、`sec-data-classification`、`sec-secure-baseline`、`sec-threat-intel`、`sec-risk-scoring`、`sec-awareness-metrics`

**SOC／ブルーチーム（検知・ハンティング）**

- 目的：検知して、仮説を立てて探せる力を付ける。
- 到達像：アラートを仕分け、検知ルールを作り、仮説に基づく調査と報告ができる。
- 使える既存教材：`splunk`、`sec-log-correlation`、`sec-web-log`、`sec-mail-log`、`soc` の前提は共通基盤
- 足りない教材：第 33 弾の `soc-alert-triage`、`soc-hunt-hypothesis`、`soc-sigma-rules`、`soc-kpi-metrics`、`soc-hunting-query`、`soc-escalation-to-ir`、`soc-baseline-anomaly`、`soc-reporting`

**インシデント対応／フォレンジック**

- 目的：証拠を保全して、対応と復旧を進められる力を付ける。
- 到達像：メモリ・ディスク・ネットワークの証拠を扱え、封じ込めを検証し、対応後の追跡ができる。
- 使える既存教材：`pro-incident-response`、`pro-incident-order`、`sec-evidence-handling`、`sec-log-integrity`、`sec-incident-containment`
- 足りない教材：第 34 弾の `ir-memory-evidence`、`ir-disk-image`、`ir-network-forensic`、`ir-malware-analysis-static`、`ir-ransomware-recovery`、`ir-chain-of-custody`、`ir-containment-validation`、`ir-lessons-learned`

**脆弱性診断・攻撃者視点（演習環境内の安全な題材のみ）**

- 目的：意図的に弱い演習環境の中で、弱さの確認と直し方を学ぶ。
- 到達像：演習用アプリの弱さを確認して修正でき、再現レポートを書ける。
- 使える既存教材：`sec-web-log`、`sec-vuln-priority`、`sec-vuln-remediation`、`fe-sql`
- 足りない教材：第 35 弾の `vuln-lab-web-sqli-lab`、`vuln-lab-xss-lab`、`vuln-lab-auth-bypass-lab`、`vuln-lab-privilege-lab`、`vuln-code-review`、`vuln-config-scan`、`vuln-repro-report`、`vuln-fix-priority-lab`

**クラウド／アプリケーションセキュリティ**

- 目的：クラウドとアプリの両方で、設定とコードの弱さに気付ける力を付ける。
- 到達像：静的・動的診断の結果を読め、秘密情報・API・依存関係・実行環境を点検できる。
- 使える既存教材：`cloud-iam-policy`、`cloud-k8s-basics`、`sec-web-log`、`vuln-*`（第 35 弾）、`cloud-credential-rotation`
- 足りない教材：第 36 弾の `appsec-sast`、`appsec-dast`、`appsec-secret-management`、`appsec-api-security`、`appsec-supply-chain`、`cloudsec-workload-protection`、`appsec-input-validation`、`cloudsec-incident`

**GRC（リスク評価、規程、監査、法令）**

- 目的：リスク・規程・監査・法令の対応付けを管理できる力を付ける。
- 到達像：リスク台帳と規程を作れ、監査証跡を集めて指摘に対応でき、法令との対応付けができる。
- 使える既存教材：`ap-risk-quantify`、`ap-system-audit`、`sec-privacy-handling`、`intro-copyright-privacy`（第 31 弾）
- 足りない教材：第 37 弾の `grc-risk-register`、`grc-policy-writing`、`grc-audit-evidence`、`grc-legal-mapping`、`grc-vendor-risk`、`grc-incident-governance`、`grc-training-metrics`、`grc-audit-finding`

### 7.4 割り付け（第 32〜41 弾、80 本）

選ぶ順番の決まり：(1) 前提は必ず既存教材（225 本）、第 31 弾、先行弾の id にすること、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存 225 本と第 31 弾と重ならないこと、(4) セキュリティの分岐を先にし、上位レベル（3〜4 相当）を厚くすること。機械用は [`batches-32-41.tsv`](./proposals/batches-32-41.tsv) です（題材とレーン名と詳しい作り方の指示まで含めています）。

#### 第 32 弾：セキュリティ共通基盤

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `sec-threat-modeling` | 脅威モデリング（セキュリティ共通基盤） | choice | `sec-vuln-priority`、`pro-design-review` | 優先度算定とは別に資産・脅威・対策の表作りが新しく、重なりません |
| 2 | `sec-zero-trust` | ゼロトラストの考え方（セキュリティ共通基盤） | choice | `sec-network-isolation`、`cloud-network` | 分離設計とは別に身元と機器の確認が新しく、重なりません |
| 3 | `sec-identity-lifecycle` | アイデンティティのライフサイクル管理（セキュリティ共通基盤） | choice | `sec-account-audit`、`windows-eventlog` | 棚卸しとは別に時点の判断が新しく、重なりません |
| 4 | `sec-data-classification` | データ分類と取り扱い区分（セキュリティ共通基盤） | choice | `sec-privacy-handling`、`cloud-storage-tier` | 取り扱い判断とは別に区分付けの選別が新しく、重なりません |
| 5 | `sec-secure-baseline` | 安全な初期設定の確認（セキュリティ共通基盤） | command | `sec-account-audit`、`cloud-cli-sandbox` | 棚卸しとは別に設定検査の実行が新しく、重なりません |
| 6 | `sec-threat-intel` | 脅威情報の読み方（セキュリティ共通基盤） | choice | `sec-web-log`、`sec-mail-log` | ログ調査とは別に外部情報との照合が新しく、重なりません |
| 7 | `sec-risk-scoring` | リスクスコアの算定（セキュリティ共通基盤） | value | `sec-vuln-priority`、`ap-risk-quantify` | 期待損失とは別に順位用スコアの算定が新しく、重なりません |
| 8 | `sec-awareness-metrics` | 意識向上施策の効果測定（セキュリティ共通基盤） | choice | `sec-phishing-triage`、`pro-postmortem` | 仕分け判断とは別に訓練結果の測定が新しく、重なりません |

#### 第 33 弾：SOC／ブルーチーム

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `soc-alert-triage` | アラートの仕分け（SOC/ブルーチーム） | choice | `splunk`、`sec-log-correlation` | ログ相関とは別にキュー判断が新しく、重なりません |
| 2 | `soc-hunt-hypothesis` | ハンティング仮説の立て方（SOC/ブルーチーム） | choice | `sec-log-correlation`、`sec-web-log` | 調査の実行とは別に仮説の立て方が新しく、重なりません |
| 3 | `soc-sigma-rules` | 検知ルールの作成（SOC/ブルーチーム） | command | `splunk`、`sec-web-log` | SPL の基礎とは別に検知条件の作成が新しく、重なりません |
| 4 | `soc-kpi-metrics` | 検知運用の指標計算（SOC/ブルーチーム） | value | `pro-slo-design`、`sec-log-correlation` | SLO の計算とは別に検知側の指標が新しく、重なりません |
| 5 | `soc-hunting-query` | 仮説に基づくログ調査（SOC/ブルーチーム） | command | `sec-log-correlation`、`sec-mail-log` | ルール作成とは別に仮説に沿った調査が新しく、重なりません |
| 6 | `soc-escalation-to-ir` | SOC からインシデントへのエスカレーション判断（SOC/ブルーチーム） | scenario | `pro-incident-escalation`、`sec-log-correlation` | エスカレーション判断の一般形とは別に、検知側から上げる判断が新しく、重なりません |
| 7 | `soc-baseline-anomaly` | 通常時ベースラインからの異常検出（SOC/ブルーチーム） | choice | `sec-web-log`、`stats-summary` | 統計の計算とは別に検出判断が新しく、重なりません |
| 8 | `soc-reporting` | 検知結果の報告（SOC/ブルーチーム） | choice | `pro-incident-communication`、`sec-log-correlation` | 連絡文の見直しとは別に検知報告が新しく、重なりません |

#### 第 34 弾：インシデント対応／フォレンジック

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `ir-memory-evidence` | メモリ証拠の保全と読み取り（インシデント対応/フォレンジック） | choice | `sec-evidence-handling`、`windows-eventlog` | 保全手順の選択とは別に記録の読み取りが新しく、重なりません |
| 2 | `ir-disk-image` | ディスクイメージの採取と検証（インシデント対応/フォレンジック） | command | `sec-log-integrity`、`pro-backup-restore-drill` | 復旧演習の実行とは別に採取と検証が新しく、重なりません |
| 3 | `ir-network-forensic` | ネットワークフォレンジック（通信の再構成）（インシデント対応/フォレンジック） | command | `net-tcp-session`、`sec-log-correlation` | TCP の状態追跡とは別に時系列の再構成が新しく、重なりません |
| 4 | `ir-malware-analysis-static` | マルウェア静的解析の読み方（インシデント対応/フォレンジック） | choice | `sec-malware-triage`、`sec-phishing-triage` | 判定メモとは別に静的記録の読み方が新しく、実行はしません |
| 5 | `ir-ransomware-recovery` | ランサムウェアからの復旧判断（インシデント対応/フォレンジック） | scenario | `cloud-backup`、`pro-backup-restore-drill` | 復旧演習とは別に侵害時の判断が新しく、重なりません |
| 6 | `ir-chain-of-custody` | 証拠の保管連鎖の記録（インシデント対応/フォレンジック） | choice | `sec-evidence-handling`、`sec-log-integrity` | 手順選択とは別に記録点検が新しく、重なりません |
| 7 | `ir-containment-validation` | 封じ込めの検証（インシデント対応/フォレンジック） | choice | `sec-incident-containment`、`sec-log-correlation` | 封じ込め判断とは別に検証が新しく、重なりません |
| 8 | `ir-lessons-learned` | 対応後の検証と改善追跡（インシデント対応/フォレンジック） | choice | `pro-postmortem`、`pro-action-tracking` | 振り返り選別とは別に実施確認が新しく、重なりません |

#### 第 35 弾：脆弱性診断・攻撃者視点（演習環境内の安全な題材のみ）

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `vuln-lab-web-sqli-lab` | 演習用 Web アプリの SQL インジェクション確認（脆弱性診断・攻撃者視点） | command | `sec-web-log`、`fe-sql` | ログ調査とは別に演習画面での確認と修正が新しく、外部への攻撃手順は扱いません |
| 2 | `vuln-lab-xss-lab` | 演習用 Web アプリの XSS 確認と修正（脆弱性診断・攻撃者視点） | command | `sec-web-log`、`intro-encoding` | 表示の仕組みの確認が新しく、実在サイトへの入力は扱いません |
| 3 | `vuln-lab-auth-bypass-lab` | 認証回避の確認（演習環境）（脆弱性診断・攻撃者視点） | scenario | `sec-authentication`、`sec-account-audit` | 認証方式の選択とは別に演習環境での確認が新しく、重なりません |
| 4 | `vuln-lab-privilege-lab` | 権限昇格の確認（演習環境）（脆弱性診断・攻撃者視点） | scenario | `sec-account-audit`、`sec-vuln-remediation` | 棚卸しとは別に権限表での確認が新しく、重なりません |
| 5 | `vuln-code-review` | 安全でないコードの見直し（脆弱性診断・攻撃者視点） | choice | `sec-web-log`、`fe-pseudocode` | 診断結果の判定とは別にコードの見直しが新しく、攻撃コードは書きません |
| 6 | `vuln-config-scan` | 設定不備のスキャン結果判定（脆弱性診断・攻撃者視点） | choice | `sec-vuln-priority`、`cloud-observability` | 優先度算定とは別に設定不備の判定が新しく、重なりません |
| 7 | `vuln-repro-report` | 再現レポートの書き方（脆弱性診断・攻撃者視点） | choice | `sec-patch-verification`、`pro-change-review` | 修正確認とは別にレポートの書き方が新しく、重なりません |
| 8 | `vuln-fix-priority-lab` | 演習環境での修正優先付け（脆弱性診断・攻撃者視点） | value | `sec-vuln-priority`、`pro-release-judgment` | 算定の基礎とは別に演習結果への適用が新しく、重なりません |

#### 第 36 弾：クラウド／アプリケーションセキュリティ

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `appsec-sast` | 静的解析結果の読み方（クラウド/アプリケーションセキュリティ） | choice | `vuln-code-review`、`fe-pseudocode` | コード見直しとは別に解析警告の読み方が新しく、重なりません |
| 2 | `appsec-dast` | 動的診断結果の判定（クラウド/アプリケーションセキュリティ） | choice | `sec-web-log`、`vuln-lab-xss-lab` | 演習での確認とは別に診断記録の判定が新しく、重なりません |
| 3 | `appsec-secret-management` | シークレット管理の確認（クラウド/アプリケーションセキュリティ） | command | `cloud-credential-rotation`、`pro-ops-automation` | 更新判断とは別に置き場所の検査が新しく、重なりません |
| 4 | `appsec-api-security` | API の認証と認可の確認（クラウド/アプリケーションセキュリティ） | choice | `cloud-iam-policy`、`llm-structured-output` | ポリシー判定とは別に API の確認が新しく、重なりません |
| 5 | `appsec-supply-chain` | 依存関係と SBOM の確認（クラウド/アプリケーションセキュリティ） | choice | `pro-ops-automation`、`sec-vuln-priority` | 優先度算定とは別に部品表の確認が新しく、重なりません |
| 6 | `cloudsec-workload-protection` | ワークロード保護の設定判定（クラウド/アプリケーションセキュリティ） | command | `cloud-k8s-basics`、`cloud-iam-policy` | 到達判定とは別に保護設定の判定が新しく、重なりません |
| 7 | `appsec-input-validation` | 入力検証の設計（クラウド/アプリケーションセキュリティ） | choice | `llm-structured-output`、`vuln-lab-web-sqli-lab` | 出力検証とは別に入力側の設計が新しく、重なりません |
| 8 | `cloudsec-incident` | クラウド侵害時の対応判断（クラウド/アプリケーションセキュリティ） | scenario | `cloud-iam-policy`、`pro-incident-response` | 更新判断とは別に侵害時の対応が新しく、重なりません |

#### 第 37 弾：GRC

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `grc-risk-register` | リスク台帳の作り方（GRC） | choice | `ap-risk-quantify`、`sec-threat-modeling` | 定量化とは別に台帳の作り方が新しく、重なりません |
| 2 | `grc-policy-writing` | 規程の書き方（GRC） | choice | `pro-design-review`、`sec-privacy-handling` | 文書レビューとは別に規程の書き方が新しく、重なりません |
| 3 | `grc-audit-evidence` | 監査証跡の集め方（GRC） | choice | `ap-system-audit`、`sec-account-audit` | 棚卸しとは別に証跡集めが新しく、重なりません |
| 4 | `grc-legal-mapping` | 法令と社内規程の対応付け（GRC） | choice | `sec-privacy-handling`、`intro-copyright-privacy` | 取り扱い判断とは別に対応付けが新しく、法令解釈は断定しません |
| 5 | `grc-vendor-risk` | 外部委託先リスクの評価（GRC） | choice | `pro-vendor-evaluation`、`sec-threat-modeling` | 導入評価とは別に継続管理が新しく、重なりません |
| 6 | `grc-incident-governance` | インシデント時の報告判断（GRC） | choice | `pro-incident-response`、`sec-privacy-handling` | 対応進行とは別に報告判断が新しく、重なりません |
| 7 | `grc-training-metrics` | 教育施策の効果指標（GRC） | value | `sec-awareness-metrics`、`stats-hypothesis` | 選別とは別に数値計算が新しく、重なりません |
| 8 | `grc-audit-finding` | 監査指摘への対応計画（GRC） | choice | `ap-system-audit`、`pro-postmortem` | 証跡集めとは別に対応計画が新しく、重なりません |

#### 第 38 弾：インフラ／SRE とクラウドアーキテクト

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `sre-error-budget-policy` | エラーバジェットの使い切り判断（インフラ/SRE） | choice | `pro-slo-design`、`pro-alert-tuning` | 計算とは別に運用判断が新しく、重なりません |
| 2 | `sre-deployment-strategy` | 展開方式の選択（インフラ/SRE） | choice | `pro-release-judgment`、`cloud-scaling` | 可否判断とは別に方式選択が新しく、重なりません |
| 3 | `sre-observability-design` | 監視設計（指標・ログ・トレース）（インフラ/SRE） | choice | `cloud-observability`、`cloud-logging-basics` | 指標設計とは別に3面の揃え方が新しく、重なりません |
| 4 | `sre-capacity-automation` | 容量の自動調整の見直し（インフラ/SRE） | choice | `cloud-cost-optimize`、`pro-capacity-plan` | 計画見直しとは別に自動化設定が新しく、重なりません |
| 5 | `cloud-well-architected` | アーキテクチャレビュー（クラウドアーキテクト） | choice | `pro-design-review`、`cloud-network` | 設計レビューとは別に観点ごとの点検が新しく、重なりません |
| 6 | `cloud-landing-zone` | ランディングゾーン設計（クラウドアーキテクト） | choice | `cloud-iam-policy`、`cloud-network` | 個別設定とは別に全体設計が新しく、重なりません |
| 7 | `cloud-disaster-design` | 災害復旧の設計（クラウドアーキテクト） | value | `cloud-region-failover`、`cloud-backup` | 切替時間の計算とは別に設計時の算定が新しく、重なりません |
| 8 | `cloud-network-design-review` | ネットワーク設計の見直し（クラウドアーキテクト） | choice | `cloud-network`、`net-ospf-area` | 設定操作とは別に見直し判断が新しく、重なりません |

#### 第 39 弾：データベース／データ基盤とソフトウェア設計・開発

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `db-index-tuning` | 索引の使い方の見直し（データベース/データ基盤） | command | `fe-index-calc`、`fe-sql-setops` | 段数の計算とは別に実行計画の読みが新しく、重なりません |
| 2 | `db-replication` | レプリケーションの遅延計算（データベース/データ基盤） | value | `ap-txn-lock`、`cloud-region-failover` | ロックとは別に遅延の計算が新しく、重なりません |
| 3 | `db-backup-strategy` | バックアップ方式の選択（データベース/データ基盤） | choice | `cloud-backup`、`pro-design-review` | 容量計算とは別に方式選択が新しく、重なりません |
| 4 | `data-pipeline-design` | パイプラインの設計（データベース/データ基盤） | choice | `data-time-series`、`py-pandas-window` | 異常時の調査とは別に設計時選別が新しく、重なりません |
| 5 | `sw-architecture-patterns` | アーキテクチャパターンの選択（ソフトウェア設計・開発） | choice | `pro-design-review`、`ap-data-modeling` | 誤り選別とは別に新規設計の選択が新しく、重なりません |
| 6 | `sw-testing-strategy` | テスト戦略の設計（ソフトウェア設計・開発） | choice | `ap-quality-metrics`、`pro-release-judgment` | 指標計算とは別に設計判断が新しく、重なりません |
| 7 | `sw-cicd-pipeline` | CI/CD パイプラインの構築（ソフトウェア設計・開発） | command | `pro-ops-automation`、`cloud-cli-sandbox` | 運用自動化とは別に出荷手順が新しく、重なりません |
| 8 | `sw-code-review-principles` | コードレビューの観点（ソフトウェア設計・開発） | choice | `pro-design-review`、`fe-pseudocode` | 設計レビューとは別にコードが新しく、重なりません |

#### 第 40 弾：IT マネジメントと ML エンジニア／MLOps

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `itmgmt-pm-estimation` | プロジェクト見積りの見直し（ITマネジメント） | choice | `ap-software-estimation`、`fe-schedule` | 工数算定とは別に見直し判断が新しく、重なりません |
| 2 | `itmgmt-service-level` | サービスレベルの運用改善（ITマネジメント） | choice | `ap-service-level`、`pro-slo-design` | 目標計算とは別に運用改善が新しく、重なりません |
| 3 | `itmgmt-audit-planning` | 監査計画の立て方（ITマネジメント） | choice | `ap-system-audit`、`grc-audit-evidence` | 証跡集めとは別に計画作りが新しく、重なりません |
| 4 | `itmgmt-change-governance` | 変更管理の体制設計（ITマネジメント） | choice | `pro-change-review`、`pro-change-window` | 手順レビューとは別に体制設計が新しく、重なりません |
| 5 | `mlops-model-registry` | モデル登録と版管理（MLエンジニア/MLOps） | command | `ml-model-selection`、`cloud-cli-sandbox` | モデル選択とは別に登録と版管理が新しく、重なりません |
| 6 | `mlops-monitoring` | 予測ドリフトの監視（MLエンジニア/MLOps） | value | `ml-calibration`、`pro-alert-tuning` | 確率の較正とは別に入力側のずれが新しく、重なりません |
| 7 | `mlops-retraining` | 再学習の判断（MLエンジニア/MLOps） | choice | `ml-overfit-curve`、`ml-calibration` | 監視の計算とは別に再学習の判断が新しく、重なりません |
| 8 | `mlops-deployment` | モデル展開の方式選択（MLエンジニア/MLOps） | choice | `cloud-scaling`、`ml-model-selection` | 登録とは別に展開方式の選択が新しく、重なりません |

#### 第 41 弾：LLM アプリ・エージェント開発と AI ガバナンス

| 優先順 | id 案 | 題材（レーン） | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `llm-app-architecture` | LLM アプリの構成設計（LLMアプリ・エージェント開発） | choice | `llm-tool-choice`、`agent-task-decomposition` | 道具選別とは別に全体構成が新しく、重なりません |
| 2 | `llm-agent-evaluation` | エージェントの評価設計（LLMアプリ・エージェント開発） | choice | `agent-run-metrics`、`llm-evaluation` | 生成物評価とは別に手順評価の設計が新しく、重なりません |
| 3 | `llm-cost-reliability` | 応答時間と費用のトレードオフ設計（LLMアプリ・エージェント開発） | value | `llm-cost-compare`、`llm-token-cost` | 損益分岐とは別に時間の制約が新しく、重なりません |
| 4 | `agent-memory-operations` | 記憶の運用と更新判断（LLMアプリ・エージェント開発） | choice | `agent-memory-design`、`llm-memory-management` | 記憶設計とは別に運用判断が新しく、重なりません |
| 5 | `aigov-risk-assessment` | AI リスクアセスメント（AIガバナンス/リスク） | choice | `grc-risk-register`、`llm-safe-request` | 一般リスク台帳とは別に AI 特有項目が新しく、重なりません |
| 6 | `aigov-model-inventory` | モデル台帳の管理（AIガバナンス/リスク） | choice | `llm-cost-compare`、`grc-audit-evidence` | 費用比較とは別に管理項目が新しく、重なりません |
| 7 | `aigov-incident-reporting` | AI インシデントの報告判断（AIガバナンス/リスク） | scenario | `pro-incident-response`、`grc-incident-governance` | 一般の対応とは別に AI 特有の報告が新しく、重なりません |
| 8 | `aigov-regulation-mapping` | AI 規程と法令の対応付け（AIガバナンス/リスク） | choice | `grc-legal-mapping`、`llm-safe-request` | 法令対応付けとは別に AI 規程側の対応付けが新しく、法令解釈は断定しません |

前提はすべて既存教材、第 31 弾、またはそれより前の弾の教材です。この 80 本が揃うと、図の枠線の候補はなくなります。

---

## 8. 品質の決まり（今の仕組み）

### 6.1 検証の自動化

教材を足したら、次をすべて通します。

- `npm run verify`：`scripts/check-catalog.mjs`（カタログ検査）→ `scripts/check-version-bump.mjs`（版上げ検査）→ `scripts/build-dist.mjs`（ビルド）→ Playwright のブラウザテスト、を一度に実行します（`package.json` の `verify`）。
- カタログ検査では、カタログの必須項目、`track` が `tracks.json` の id であること、`level` が 1〜3 であること、`prereq` が実在する id で循環がないこと、`tasks` が `spec.yaml` の問題数と一致すること、外部依存がないこと、`version` が `catalog.jsonl`・`spec.yaml`・HTML の `data-version` で一致すること、`role="status"` が 1 か所だけであることを確かめます。
- ブラウザテストでは、`dist/` を `file://` で開いてオフライン動作を確認し、全教材でコンソールエラーがないこと、幅 375px ではみ出さないこと、value 型は各 `accept` が「○ 正解」・各 `reject` が「✕ 不正解」になること、command 型は `accept` で対象タスクが「○ 達成」・`reject` で対象タスクが達成されないこと、choice 型は `accept` の選び方で「○ 正解」・`reject` の選び方で「✕ 不正解」になること、scenario 型は `accept` の経路で「○ 達成」・`reject` の経路で「✕ 未達成」になることを確かめます。トップページとコースページ（分野の絞り込み・検索・zip の件数）も確かめます。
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

- 教材は `lessons/<id>/index.html` 1 枚と `spec.yaml`、100KB 目安、外部依存なし、進捗は保存しません（`../common-spec.yaml`）。
- ヒントは最初は閉じて答えを書かず、正解と解説は正解したあとか「解答を見る」を押したときに出します。
- 教材を変えたら版を上げ、版を上げたら `catalog.jsonl` の `updated` もその日付に変えます。

---

## 9. 進み具合（日付つき）と未決事項

### 進み具合（2026-12-31 時点）

- カタログ 129 本。分野は 8 つ（`tracks.json`）、コースは 2 つ（`courses.json`：基本情報コース 11 本、AI 入門コース 14 本）。
- ステージ別（Stage 1 は `ap-*` を除く `fe`、Stage 2 は `ap-*` 4 本）：

| ステージ | 済み | 候補 |
| --- | --- | --- |
| Stage 0 入門 | 5 | 2 |
| Stage 1 基礎 | 15 | 6 |
| Stage 2 応用 | 4 | 0 |
| Stage 3 ネットワーク | 14 | 0 |
| Stage 3 セキュリティ | 13 | 0 |
| Stage 3 クラウド | 12 | 0 |
| Stage 3 データ／統計 | 19 | 0 |
| Stage 3 機械学習 | 12 | 0 |
| Stage 3 LLM・AI エージェント | 14 | 0 |
| Stage 4 プロ | 21 | 0 |

- 第 17 弾と第 18 弾の 16 本はカタログに登録済みで、この表の「済み」に含まれます（`pro-*` の 4 本は Stage 4 に数えます）。次の候補は 6 節で確定した第 19〜30 弾（96 本）です。この表の「候補」には、第 19 弾の 8 本だけを数えています。
- 横断点検は実施しました。結果は [`audit-2026-12.md`](./audit-2026-12.md) にまとめています。
- 既存 5 本（`cisco-router`、`wireshark`、`splunk`、`subnet`、`windows-eventlog`）は手直しが済みました。2026-12-31 に共通の決まりに合わせて v1.1.0 になり、[`common-spec.yaml`](../common-spec.yaml) の legacy は空です。全教材が共通仕様の対象になりました。

### 教材の数より質と修了率を見る段階に入る

100 本を超える段階では、新しい教材を数えるより、次の見方で残す候補と見直す候補を決めます。

- **残す候補の考え方**：前提がすべてカタログにある教材で揃うこと。既存の型（value／command／choice／scenario）で作れること。既存教材と内容が重ならないこと（5.3 節の表で確認）。系統ごとに不足している操作を埋めること。
- **見直す候補の考え方**：既存教材と重なることが分かったもの（第 12 弾の `py-pandas-merge` → `py-pandas-clean` の差し替えが先例）。前提教材の内容が変わり前提が崩れたもの。正解の判定があいまいになるもの（`reject` が決められない場合）。8 節の決まり（独立検証、ブラウザテスト、100KB、375px）を満たせないもの。見直すときは、差し替え後の id 案と型を明記し、図・表の候補も差し替えます。
- **修了率の見方**：進捗は教材に保存されないため、修了は「各ステージの教材をすべて全問達成したか」で数えます。数を増やすより、前提の連鎖が切れていないことと、全問達成まで進める問題数（8〜10 問前後）であることを優先します。測り方そのものは未決事項 10 に残します。

### 未決事項

1. **Stage 2 の修了条件**：`ap-*` の 4 本で確定しました。残るのは IPA の試験範囲との細かい対応（要確認）だけです。
2. **Stage 3 の修了条件**：系統ごとに「済み」で区切る暫定の決め方を、5.2 節の新しい候補を作ったあとにどう更新するか。
3. **新しい型の仕様**：`choice` 型と `scenario` 型は [`common-spec.yaml`](../common-spec.yaml) に正式に入っています（要約は 5.1 節）。見直しは新しい `review` 型を作らず choice 型の複数選択で代用し（4 節参照）、手順の並べ替えも scenario 型の経路で表しました。独立した `review` 型と `order` 型は当面作りません。
4. **`scenario` 型の分岐の量**：正式仕様の範囲で、1 枚 HTML と 100KB の目安の中に収める場面の数と分岐の深さ。
5. **コースの増やし方**：今は基本情報コースと AI 入門コースの 2 つに、ネットワーク・セキュリティ・クラウド・Stage 2・Stage 4 のコースを足すかどうか。
6. **クラウド教材の範囲**：`cloud-cli-sandbox` の提案は特定の CLI 風の書式に寄せています。教材名と説明で、どこまでを「その道具の練習」と言うか決めます。
7. **DSS・G検定との対応の細目**：本書では目安として併記するだけにしています。教材ごとに項目と対応させるときは、公式ページで確認し直します（要確認）。
8. **Stage 4 の修了の確かめ方**：教材の全問達成に加えて、本物の道具での確認課題をどう用意するか（教材の外の演習として案内するか）。
9. **横断点検の反映順序**：5.2 節の点検で見つかった問題数・目安時間・前提の連鎖・重なりの直し方と順番（教材そのものの修正は各フォルダの担当作業）。
10. **修了率の測り方**：進捗が保存されない決まりの下で、ステージごとの全問達成をどう数えるか（教材の外の記録に委ねるか、教材内の表示だけで分けるか）。

---

## 参考：前提資料と公式ページ

- 前提資料：`../README.md`、`../CONTRIBUTING.md`、`../common-spec.yaml`、`../catalog.jsonl`、`../site/tracks.json`、`../site/courses.json`、[`fe-curriculum.md`](./fe-curriculum.md)、`./proposals/*.yaml`
- 公式ページ（前回確認済みの URL のみ。再確認の日付は 2026-12-31）：
  - IPA デジタルスキル標準（DSS）：https://www.ipa.go.jp/jinzai/skill-standard/dss/index.html
  - DXリテラシー標準（DSS-L）概要：https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-l.html
  - DX推進スキル標準（DSS-P）概要：https://www.ipa.go.jp/jinzai/skill-standard/dss/about_dss-p.html
  - ITスキル標準（ITSS）：https://www.ipa.go.jp/jinzai/skill-standard/plus-it-ui/itss/index.html
  - 基本情報技術者試験：https://www.ipa.go.jp/shiken/kubun/fe.html
  - 応用情報技術者試験：https://www.ipa.go.jp/shiken/kubun/ap.html
  - 試験要綱・シラバス（索引）：https://www.ipa.go.jp/shiken/syllabus/index.html
  - G検定とは（一般社団法人日本ディープラーニング協会）：https://www.jdla.org/certificate/general/
