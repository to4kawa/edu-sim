# プロになるまでの道のり

edu-sim の教材を上から下にたどるための道のりです。
今ある教材（`catalog.jsonl` の 113 本）、分野（`tracks.json`）、コース（`courses.json`）、基本情報のカリキュラム（[`fe-curriculum.md`](./fe-curriculum.md)）、提案ファイル（`docs/proposals/*.yaml`）を正にして、ステージと系統で整理します。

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
- **修了の判定（案）**：登録済みの `pro-*` 17 本（[`pro-outage-response`](../pro-outage-response/)、[`pro-incident-order`](../pro-incident-order/)、[`pro-agent-safe-ops`](../pro-agent-safe-ops/)、[`pro-incident-response`](../pro-incident-response/)、[`pro-design-review`](../pro-design-review/)、[`pro-ops-automation`](../pro-ops-automation/)、[`pro-agent-approval`](../pro-agent-approval/)、[`pro-change-review`](../pro-change-review/)、[`pro-outage-report`](../pro-outage-report/)、[`pro-incident-communication`](../pro-incident-communication/)、[`pro-rollback-drill`](../pro-rollback-drill/)、[`pro-postmortem`](../pro-postmortem/)、[`pro-release-judgment`](../pro-release-judgment/)、[`pro-incident-escalation`](../pro-incident-escalation/)、[`pro-drill-evaluation`](../pro-drill-evaluation/)、[`pro-alert-tuning`](../pro-alert-tuning/)、[`pro-backup-restore-drill`](../pro-backup-restore-drill/)）をすべて全問達成し、本物の道具での確認課題（実際のログや設計書を読む演習）を教材の外で終えること。教材の全問達成だけでは「プロ」とはしません。

---

## 2. 系統ごとの道筋の図

色分け：青＝済み（カタログにある 113 本）、枠線のみ＝未作成の候補（作成中の第 17 弾 8 本と、第 18 弾 8 本）。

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
    class intro_units,intro_spreadsheet,intro_csv,fe_radix,fe_logic,fe_float,fe_availability,fe_network,fe_datastruct,fe_sort,fe_pseudocode,fe_sql,fe_normalize,fe_schedule,fe_os,fe_checksum,subnet,net_ipv6,cisco_router,wireshark,splunk,windows_eventlog,sec_acl,sec_crypto_calc,sec_log_correlation,cloud_size,ap_throughput,ap_txn_lock,net_routing,cloud_scaling,cloud_cli_sandbox,net_vlan,net_dns,sec_password_risk,cloud_healthcheck,ap_cost_effect,ap_control_cycle,fe_amdahl,fe_graph,pro_outage,pro_incident_order,intro_datetime,intro_encoding,cloud_backup,pro_incident_response,pro_design_review,pro_ops_automation,net_dhcp_nat,sec_web_log,cloud_iam_policy,pro_change_review,pro_outage_report,net_tcp_session,sec_mail_log,cloud_network,pro_incident_communication,pro_rollback_drill,net_bgp_path,sec_vuln_priority,cloud_k8s_basics,pro_postmortem,pro_release_judgment,net_tls_handshake,sec_account_audit,cloud_cost_optimize,pro_incident_escalation,pro_drill_evaluation,net_http_request,sec_phishing_triage,cloud_storage_tier,pro_alert_tuning,pro_backup_restore_drill done
    class net_ndp,sec_certificate_check,cloud_logging_basics,pro_runbook_improvement,pro_drill_design,net_lb_algorithm,sec_vuln_remediation,cloud_tag_policy,pro_severity_classification,pro_supplier_incident todo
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
    class intro_units,intro_spreadsheet,intro_csv,stats_summary,data_csv_select,data_aggregate,stats_bayes,stats_correlation,stats_regression,py_pandas_filter,ml_confusion,ml_error_metrics,ml_split,llm_token_cost,py_pandas_groupby,agent_log_triage,agent_policy,data_join,stats_sampling,ml_threshold,llm_prompt_slots,data_dirty,py_array_ops,ai_neuron_calc,llm_output_check,llm_safe_request,pro_agent_safe_ops,llm_answer_review,agent_run_metrics,py_pandas_clean,ml_overfit_curve,pro_agent_approval,data_time_series,ml_feature_scale,llm_rag_check,py_pandas_window,ml_class_imbalance,llm_context_budget,stats_hypothesis,ml_calibration,llm_tool_choice,stats_anova,ml_decision_tree,llm_structured_output done
    class data_ab_test,ml_ensemble_basics,llm_cost_compare,data_outlier_investigate,ml_clustering,llm_memory_management todo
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
| 候補 | `net-ndp` | 近傍探索（NDP）の追跡 | command（前提: `net-ipv6`、`wireshark`） |
| 候補 | `net-lb-algorithm` | ロードバランサの振り分け（ラウンドロビン、最小接続、IP ハッシュ） | command（前提: `cloud-healthcheck`、`net-routing`） |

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
| 候補 | `sec-certificate-check` | 証明書の確認と期限切れへの対応 | choice（前提: `net-tls-handshake`、`sec-web-log`） |
| 候補 | `sec-vuln-remediation` | 脆弱性対応の確認（再スキャン結果の判定） | choice（前提: `sec-vuln-priority`、`pro-change-review`） |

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
| 候補 | `cloud-logging-basics` | クラウド監査ログの調査 | command（前提: `cloud-cli-sandbox`、`splunk`） |
| 候補 | `cloud-tag-policy` | タグ付け規約の判定（必須タグと値の検査） | command（前提: `cloud-cli-sandbox`、`cloud-iam-policy`） |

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
| 候補 | `data-ab-test` | A/B テスト結果の読み方 | choice（前提: `stats-hypothesis`、`stats-sampling`） |
| 候補 | `data-outlier-investigate` | 外れ値の調査と扱いの判断（残す・直す・外す） | choice（前提: `stats-summary`、`data-dirty`） |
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
| 候補 | `ml-ensemble-basics` | アンサンブルの基礎計算（投票と平均） | value（前提: `ml-confusion`、`ml-error-metrics`） |
| 候補 | `ml-clustering` | クラスタリングの計算（k-means の割り当てと中心の更新） | value（前提: `ml-feature-scale`、`stats-summary`） |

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
| 候補 | `llm-cost-compare` | モデルと方式の費用比較（キャッシュ、バッチ、自前運用の損益分岐） | value（前提: `llm-token-cost`、`cloud-cost-optimize`） |
| 候補 | `llm-memory-management` | 会話履歴の保持と削除の判断 | choice（前提: `llm-context-budget`、`llm-token-cost`） |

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
| 候補 | `pro-runbook-improvement` | 運用手順書の改善レビュー | choice（前提: `pro-ops-automation`、`pro-postmortem`） |
| 候補 | `pro-drill-design` | 復旧演習の設計 | choice（前提: `cloud-backup`、`pro-drill-evaluation`、`pro-backup-restore-drill`） |
| 候補 | `pro-severity-classification` | 深刻度の分類（初動時のレベル判定） | scenario（前提: `pro-incident-order`、`pro-incident-escalation`） |
| 候補 | `pro-supplier-incident` | 外部サービス障害への対応 | scenario（前提: `pro-outage-response`、`pro-incident-response`） |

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

## 5. 作る順番（第 16 弾の登録、横断点検の結果と、第 17 弾・第 18 弾の確定）

第 16 弾の 8 本はカタログに登録済みです（カタログは 113 本）。

- `net-http-request`（command）、`sec-phishing-triage`（choice）、`cloud-storage-tier`（value）、`stats-anova`（value）、`ml-decision-tree`（value）、`llm-structured-output`（choice）、`pro-alert-tuning`（choice）、`pro-backup-restore-drill`（scenario）

5.2 節の横断点検は実施しました。結果は [`audit-2026-12.md`](./audit-2026-12.md) に書いています（教材は直していません）。
そのうえで、第 17 弾の 8 本（5.3 節）は作成中です。続く第 18 弾の 8 本（5.4 節）を、既存 113 本と重ならない候補として確定版にします。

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
- **同じ題材の重なり**：タイトルと説明（`desc`）が似る教材を並べ、同じ操作・同じ問いがないかを確認します。重なりが見つかったら、7 節の「見直す候補の考え方」に沿って差し替え案を明記します。

**初期集計（2026-12-31、カタログ 113 本を集計）**

| 観点 | 集計 |
| --- | --- |
| 問題数（型別） | value 型 53 本（8 問が 35 本、10 問が 17 本、9 問が 1 本）、command 型 36 本（8 問が 32 本、5 問が 1 本、6 問が 2 本、9 問が 1 本）、choice 型 15 本（8 問が 13 本、7 問が 2 本）、scenario 型 9 本（すべて 3 問） |
| 目安時間 | 15 分が 34 本、20 分が 67 本、25 分が 12 本 |
| 前提の連鎖 | 前提なしの教材は 6 本。連鎖の深さの最大は 8（`llm-structured-output` と `pro-backup-restore-drill`）。タイトルの完全な重複はありませんでした |

点検で意図を確認する主な外れ値：scenario 型がすべて 3 問であること（設計どおりか確認）、command 型で 5〜6 問の教材（`cisco-router` 5 問、`wireshark` と `splunk` 6 問。既存 5 本の手直し後も問題数は当時のままです）。

実施結果と詳細（問題数・目安時間・前提の連鎖・題材の重なりの集計と、外れ値の表）は [`audit-2026-12.md`](./audit-2026-12.md) にまとめました。教材そのものは直していません。

### 5.3 次バッチ（第 17 弾・確定版、作成中）：Stage 3〜4 の不足から選ぶ 8 本

この 8 本は作成中です。カタログにはまだ登録されていないため、図でも「済み」にはしません。

選ぶ順番の決まり：(1) 前提がすべてカタログ（113 本）にある教材で揃うこと、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存教材と内容が重ならないこと、(4) 系統ごとに不足している操作を埋めること。

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-ndp` | 近傍探索（NDP）の追跡（RS・RA・NS・NA） | command | `net-ipv6`、`wireshark` | `net-ipv6` はアドレス表記と種類まで。NDP の送受信と近傍表の更新は新しく、`net-dhcp-nat`（IPv4 の割当）とも重なりません |
| 2 | `sec-certificate-check` | 証明書の確認と期限切れへの対応（棚卸し表の判定） | choice（複数選択） | `net-tls-handshake`、`sec-web-log` | `net-tls-handshake` は接続時の検証の流れ。証明書の一覧から期限切れ・対象外れ・チェーン不足を選ぶ棚卸し判断は新しく、重なりません |
| 3 | `cloud-logging-basics` | クラウド監査ログの調査（API 呼び出し履歴の絞り込み） | command | `cloud-cli-sandbox`、`splunk` | `splunk` は汎用のログ集計、`agent-log-triage` はエージェントのツール呼び出し。クラウド API の呼び出し履歴の調査は新しい対象で、重なりません |
| 4 | `data-ab-test` | A/B テスト結果の読み方（層別の違いと結論の誤り） | choice（複数選択） | `stats-hypothesis`、`stats-sampling` | `stats-hypothesis` は検定統計量の計算。結果の表から結論の誤りをすべて選ぶ読み方は新しく、`stats-sampling`（信頼区間）とも重なりません |
| 5 | `ml-ensemble-basics` | アンサンブルの基礎計算（投票と平均） | value | `ml-confusion`、`ml-error-metrics` | 既存のモデルは分類の指標、回帰の誤差、決定木、ニューロンまで。複数モデルの投票と平均で1つにまとめる計算は新しく、重なりません |
| 6 | `llm-cost-compare` | モデルと方式の費用比較（キャッシュ、バッチ、自前運用の損益分岐） | value | `llm-token-cost`、`cloud-cost-optimize` | `llm-token-cost` は 1 方式の料金と上限の見積もり。方式同士の損益分岐の比較は新しく、`cloud-cost-optimize`（インフラの削減）とも重なりません |
| 7 | `pro-runbook-improvement` | 運用手順書の改善レビュー | choice（複数選択） | `pro-ops-automation`、`pro-postmortem` | `pro-change-review` は変更手順書のレビュー、`pro-postmortem` は再発防止策の選別。定常運用の手順書（順序、手順の検証可能性、属人化）の改善選別は新しく、重なりません |
| 8 | `pro-drill-design` | 復旧演習の設計（目的、範囲、成功基準） | choice（複数選択） | `cloud-backup`、`pro-drill-evaluation`、`pro-backup-restore-drill` | `pro-drill-evaluation` は終わった演習の評価、`pro-backup-restore-drill` は復旧の実行。演習を始める前の設計の選別は新しく、重なりません |

前提はすべてカタログにある教材です。

### 5.4 次バッチ（第 18 弾・確定版）：既存 113 本と重ならない 8 本

選ぶ順番の決まり：(1) 前提がすべてカタログ（113 本）にある教材で揃うこと、(2) 既存の型（value／command／choice／scenario）で作れること、(3) 既存 113 本および作成中の第 17 弾 8 本と内容が重ならないこと、(4) 系統ごとに不足している操作を埋めること。

| 優先順 | id 案 | 題材 | 型 | 前提 | 重ならないことの確認 |
| --- | --- | --- | --- | --- | --- |
| 1 | `net-lb-algorithm` | ロードバランサの振り分け（ラウンドロビン、最小接続、IP ハッシュ） | command | `cloud-healthcheck`、`net-routing` | `cloud-healthcheck` はヘルスチェックの設定と切り替えまで。振り分け方式そのものの追跡は新しく、`net-bgp-path`（経路選択）とも重なりません |
| 2 | `sec-vuln-remediation` | 脆弱性対応の確認（再スキャン結果の判定） | choice（複数選択） | `sec-vuln-priority`、`pro-change-review` | `sec-vuln-priority` は優先度の算定まで。対応後の再スキャンで直ったかを判定する点は新しく、重なりません |
| 3 | `cloud-tag-policy` | タグ付け規約の判定（必須タグと値の検査） | command | `cloud-cli-sandbox`、`cloud-iam-policy` | `cloud-cli-sandbox` はタグ付けの操作まで。規約に合わないリソースを見つけて直す判定は新しく、`cloud-iam-policy`（権限）とも重なりません |
| 4 | `data-outlier-investigate` | 外れ値の調査と扱いの判断（残す・直す・外す） | choice（複数選択） | `stats-summary`、`data-dirty` | `data-dirty` は欠損・重複・型違いの検出、`stats-summary` は外れ値の影響の計算。個別の値に扱いを決める判断は新しく、重なりません |
| 5 | `ml-clustering` | クラスタリングの計算（k-means の割り当てと中心の更新） | value | `ml-feature-scale`、`stats-summary` | 既存の機械学習は教師ありの分類・回帰・決定木まで。教師なしの割り当てと中心更新の計算は新しく、重なりません |
| 6 | `llm-memory-management` | 会話履歴の保持と削除の判断 | choice（複数選択） | `llm-context-budget`、`llm-token-cost` | `llm-context-budget` は 1 回の依頼の中の断片選び。履歴を残す・要約して残す・消すの判断は新しく、`llm-safe-request`（機密を入れない）とも重なりません |
| 7 | `pro-severity-classification` | 深刻度の分類（初動時のレベル判定） | scenario | `pro-incident-order`、`pro-incident-escalation` | `pro-incident-order` は手順の順番、`pro-incident-escalation` は上げるタイミング。初動でレベルを付ける分類は新しく、重なりません |
| 8 | `pro-supplier-incident` | 外部サービス障害への対応 | scenario | `pro-outage-response`、`pro-incident-response` | 既存の障害・インシデント対応は自組織側の場面。外部サービスの障害で代替手段と連絡を選ぶ点は新しく、重なりません |

前提はすべてカタログにある教材です。この 8 本が揃うと、図の枠線の候補はなくなります。

---

## 6. 品質の決まり（今の仕組み）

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

- 教材は `<フォルダ>/index.html` 1 枚と `spec.yaml`、100KB 目安、外部依存なし、進捗は保存しません（`../common-spec.yaml`）。
- ヒントは最初は閉じて答えを書かず、正解と解説は正解したあとか「解答を見る」を押したときに出します。
- 教材を変えたら版を上げ、版を上げたら `catalog.jsonl` の `updated` もその日付に変えます。

---

## 7. 進み具合（日付つき）と未決事項

### 進み具合（2026-12-31 時点）

- カタログ 113 本。分野は 8 つ（`tracks.json`）、コースは 2 つ（`courses.json`：基本情報コース 11 本、AI 入門コース 14 本）。
- ステージ別（Stage 1 は `ap-*` を除く `fe`、Stage 2 は `ap-*` 4 本）：

| ステージ | 済み | 候補 |
| --- | --- | --- |
| Stage 0 入門 | 5 | 0 |
| Stage 1 基礎 | 15 | 0 |
| Stage 2 応用 | 4 | 0 |
| Stage 3 ネットワーク | 12 | 2 |
| Stage 3 セキュリティ | 11 | 2 |
| Stage 3 クラウド | 10 | 2 |
| Stage 3 データ／統計 | 17 | 2 |
| Stage 3 機械学習 | 10 | 2 |
| Stage 3 LLM・AI エージェント | 12 | 2 |
| Stage 4 プロ | 17 | 4（作成中の第 17 弾 2 本と第 18 弾 2 本） |

- 第 16 弾の 8 本はカタログに登録済みで、この表の「済み」に含まれます（`pro-*` の 2 本は Stage 4 に数えます）。第 17 弾の 8 本は作成中です（5.3 節）。候補の合計 16 本は、作成中の第 17 弾と、5.4 節で確定した第 18 弾です。
- 横断点検は実施しました。結果は [`audit-2026-12.md`](./audit-2026-12.md) にまとめています。
- 既存 5 本（`cisco-router`、`wireshark`、`splunk`、`subnet`、`windows-eventlog`）は手直しが済みました。2026-12-31 に共通の決まりに合わせて v1.1.0 になり、[`common-spec.yaml`](../common-spec.yaml) の legacy は空です。全教材が共通仕様の対象になりました。

### 教材の数より質と修了率を見る段階に入る

100 本を超える段階では、新しい教材を数えるより、次の見方で残す候補と見直す候補を決めます。

- **残す候補の考え方**：前提がすべてカタログにある教材で揃うこと。既存の型（value／command／choice／scenario）で作れること。既存教材と内容が重ならないこと（5.3 節の表で確認）。系統ごとに不足している操作を埋めること。
- **見直す候補の考え方**：既存教材と重なることが分かったもの（第 12 弾の `py-pandas-merge` → `py-pandas-clean` の差し替えが先例）。前提教材の内容が変わり前提が崩れたもの。正解の判定があいまいになるもの（`reject` が決められない場合）。6 節の決まり（独立検証、ブラウザテスト、100KB、375px）を満たせないもの。見直すときは、差し替え後の id 案と型を明記し、図・表の候補も差し替えます。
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
