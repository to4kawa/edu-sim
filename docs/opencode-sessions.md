# opencode セッション管理

- opencode v2.7.0（`~/.opencode/bin/opencode`）。モデルは `opencode.json` で `opencode-go/muse-ember-1.1` に固定。リポジトリの外で動かす解き直しは、`-m` で同じモデルを指定する。
- `opencode.json` を変えたら `opencode reload` を実行する（常駐サーバーは再読み込みしないと古い設定のまま動く）。
- ID は用途ごとに分ける（opencode は ses で始まる ID しか受け付けない）。
  - `ses_<教材id>`：作成。教材 1 本につき 1 つ。内容を足す・変えるときは同じセッションを続ける（`opencode run -s ses_<id> "修正内容"`、対話なら `opencode -s ses_<id>`）。
  - `ses_review-<教材id>`：解き直し。作成した側の思い込みを引き継がないよう、必ず別のセッションにする。作業場所はリポジトリの外（`~/work/edu-review/<教材id>/`）。
  - `ses_fix-<教材id>`：解き直しで見つかった誤りの修正。
- 一覧: `opencode session list -n 1000`（解き直しのセッションは作業場所が違うため出ない） / 退避: `opencode session export ses_<id> > docs/sessions/<id>.json`
- 下の教材の表は `node scripts/session-table.mjs` が作る。`scripts/run-batch.sh` が弾ごとに自動で更新するので、手で書き換えない。

## 共通のセッション

| セッション | 担当 |
| --- | --- |
| `ses_infra` | 構成（build-dist・版上げ検査・ブラウザテスト・CI・フォルダ整理） |
| `ses_roadmap` | `docs/roadmap-it-ai.md` と弾の計画 |
| `ses_site` | トップページ・コース・一括ダウンロード |
| `ses_spec` | common-spec の choice / scenario 型 |

## 教材のセッション

<!-- lessons:start -->

教材 501 本（日付は UTC）

| 作成セッション | 担当 | 作成日 | 現在の版（更新日） | 解き直し | 修正セッション |
| --- | --- | --- | --- | --- | --- |
| `ses_cisco-router` | `lessons/cisco-router/` | 2026-12-31 | v1.1.1（2027-01-01） | 済 | `ses_fix-cisco-router` |
| `ses_wireshark` | `lessons/wireshark/` | 2026-12-31 | v1.1.1（2027-01-01） | 済 | `ses_fix-wireshark` |
| `ses_splunk` | `lessons/splunk/` | 2026-12-31 | v1.1.0（2026-12-31） | 済 | - |
| `ses_subnet` | `lessons/subnet/` | 2026-12-31 | v1.1.1（2027-01-01） | 済 | - |
| `ses_windows-eventlog` | `lessons/windows-eventlog/` | 2026-12-31 | v1.1.1（2027-01-01） | 済 | `ses_fix-windows-eventlog` |
| `ses_fe-radix` | `lessons/fe-radix/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-logic` | `lessons/fe-logic/` | 2026-12-31 | v1.0.2（2027-01-01） | 済 | `ses_fix-fe-logic` |
| `ses_fe-availability` | `lessons/fe-availability/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-datastruct` | `lessons/fe-datastruct/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-datastruct` |
| `ses_fe-pseudocode` | `lessons/fe-pseudocode/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-pseudocode` |
| `ses_fe-sql` | `lessons/fe-sql/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-sql` |
| `ses_fe-schedule` | `lessons/fe-schedule/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-sort` | `lessons/fe-sort/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-sort` |
| `ses_fe-network` | `lessons/fe-network/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-network` |
| `ses_fe-normalize` | `lessons/fe-normalize/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-float` | `lessons/fe-float/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-float` |
| `ses_intro-units` | `lessons/intro-units/` | 2026-12-31 | v1.0.2（2027-01-01） | 済 | `ses_fix-intro-units` |
| `ses_intro-spreadsheet` | `lessons/intro-spreadsheet/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-intro-spreadsheet` |
| `ses_intro-csv` | `lessons/intro-csv/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-summary` | `lessons/stats-summary/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-csv-select` | `lessons/data-csv-select/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-csv-select` |
| `ses_data-aggregate` | `lessons/data-aggregate/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-aggregate` |
| `ses_stats-bayes` | `lessons/stats-bayes/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-correlation` | `lessons/stats-correlation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-regression` | `lessons/stats-regression/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-confusion` | `lessons/ml-confusion/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-error-metrics` | `lessons/ml-error-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-os-scheduling` | `lessons/fe-os-scheduling/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-os-scheduling` |
| `ses_net-ipv6` | `lessons/net-ipv6/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_py-pandas-filter` | `lessons/py-pandas-filter/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-acl` | `lessons/sec-acl/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-acl` |
| `ses_sec-log-correlation` | `lessons/sec-log-correlation/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-log-correlation` |
| `ses_cloud-size` | `lessons/cloud-size/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-checksum` | `lessons/fe-checksum/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-crypto-calc` | `lessons/sec-crypto-calc/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-token-cost` | `lessons/llm-token-cost/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-split` | `lessons/ml-split/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_py-pandas-groupby` | `lessons/py-pandas-groupby/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-scaling` | `lessons/cloud-scaling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-cli-sandbox` | `lessons/cloud-cli-sandbox/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-cli-sandbox` |
| `ses_agent-log-triage` | `lessons/agent-log-triage/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-throughput` | `lessons/ap-throughput/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-txn-lock` | `lessons/ap-txn-lock/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_agent-policy` | `lessons/agent-policy/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-routing` | `lessons/net-routing/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-vlan` | `lessons/net-vlan/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-vlan` |
| `ses_net-dns` | `lessons/net-dns/` | 2026-12-31 | v1.0.2（2027-01-01） | 済 | `ses_fix-net-dns` |
| `ses_sec-password-risk` | `lessons/sec-password-risk/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-healthcheck` | `lessons/cloud-healthcheck/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-healthcheck` |
| `ses_data-join` | `lessons/data-join/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-join` |
| `ses_stats-sampling` | `lessons/stats-sampling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-threshold` | `lessons/ml-threshold/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-prompt-slots` | `lessons/llm-prompt-slots/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-cost-effect` | `lessons/ap-cost-effect/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-control-cycle` | `lessons/ap-control-cycle/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-amdahl` | `lessons/fe-amdahl/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-graph` | `lessons/fe-graph/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-dirty` | `lessons/data-dirty/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ai-neuron-calc` | `lessons/ai-neuron-calc/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_py-array-ops` | `lessons/py-array-ops/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-py-array-ops` |
| `ses_llm-output-check` | `lessons/llm-output-check/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-safe-request` | `lessons/llm-safe-request/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-agent-safe-ops` | `lessons/pro-agent-safe-ops/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-incident-order` | `lessons/pro-incident-order/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-outage-response` | `lessons/pro-outage-response/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-incident-response` | `lessons/pro-incident-response/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-answer-review` | `lessons/llm-answer-review/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_pro-design-review` | `lessons/pro-design-review/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-design-review` |
| `ses_pro-ops-automation` | `lessons/pro-ops-automation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_agent-run-metrics` | `lessons/agent-run-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-backup` | `lessons/cloud-backup/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-datetime` | `lessons/intro-datetime/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-intro-datetime` |
| `ses_intro-encoding` | `lessons/intro-encoding/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_py-pandas-clean` | `lessons/py-pandas-clean/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-py-pandas-clean` |
| `ses_net-dhcp-nat` | `lessons/net-dhcp-nat/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_sec-web-log` | `lessons/sec-web-log/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-iam-policy` | `lessons/cloud-iam-policy/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-iam-policy` |
| `ses_ml-overfit-curve` | `lessons/ml-overfit-curve/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-agent-approval` | `lessons/pro-agent-approval/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-change-review` | `lessons/pro-change-review/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-outage-report` | `lessons/pro-outage-report/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-tcp-session` | `lessons/net-tcp-session/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-tcp-session` |
| `ses_sec-mail-log` | `lessons/sec-mail-log/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-mail-log` |
| `ses_cloud-network` | `lessons/cloud-network/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-network` |
| `ses_data-time-series` | `lessons/data-time-series/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-time-series` |
| `ses_ml-feature-scale` | `lessons/ml-feature-scale/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-rag-check` | `lessons/llm-rag-check/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_pro-incident-communication` | `lessons/pro-incident-communication/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-incident-communication` |
| `ses_pro-rollback-drill` | `lessons/pro-rollback-drill/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-bgp-path` | `lessons/net-bgp-path/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-vuln-priority` | `lessons/sec-vuln-priority/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-vuln-priority` |
| `ses_cloud-k8s-basics` | `lessons/cloud-k8s-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_py-pandas-window` | `lessons/py-pandas-window/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-py-pandas-window` |
| `ses_ml-class-imbalance` | `lessons/ml-class-imbalance/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-context-budget` | `lessons/llm-context-budget/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-postmortem` | `lessons/pro-postmortem/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-release-judgment` | `lessons/pro-release-judgment/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-tls-handshake` | `lessons/net-tls-handshake/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-tls-handshake` |
| `ses_sec-account-audit` | `lessons/sec-account-audit/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-cost-optimize` | `lessons/cloud-cost-optimize/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-hypothesis` | `lessons/stats-hypothesis/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-calibration` | `lessons/ml-calibration/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ml-calibration` |
| `ses_llm-tool-choice` | `lessons/llm-tool-choice/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-incident-escalation` | `lessons/pro-incident-escalation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-drill-evaluation` | `lessons/pro-drill-evaluation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-http-request` | `lessons/net-http-request/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-http-request` |
| `ses_sec-phishing-triage` | `lessons/sec-phishing-triage/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-phishing-triage` |
| `ses_cloud-storage-tier` | `lessons/cloud-storage-tier/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-anova` | `lessons/stats-anova/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-decision-tree` | `lessons/ml-decision-tree/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ml-decision-tree` |
| `ses_llm-structured-output` | `lessons/llm-structured-output/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-llm-structured-output` |
| `ses_pro-alert-tuning` | `lessons/pro-alert-tuning/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-backup-restore-drill` | `lessons/pro-backup-restore-drill/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-ndp` | `lessons/net-ndp/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_sec-certificate-check` | `lessons/sec-certificate-check/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-logging-basics` | `lessons/cloud-logging-basics/` | 2026-12-31 | v1.0.2（2027-01-01） | 済 | - |
| `ses_data-ab-test` | `lessons/data-ab-test/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-ensemble-basics` | `lessons/ml-ensemble-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-cost-compare` | `lessons/llm-cost-compare/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-runbook-improvement` | `lessons/pro-runbook-improvement/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-drill-design` | `lessons/pro-drill-design/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-lb-algorithm` | `lessons/net-lb-algorithm/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-vuln-remediation` | `lessons/sec-vuln-remediation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-tag-policy` | `lessons/cloud-tag-policy/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-outlier-investigate` | `lessons/data-outlier-investigate/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-clustering` | `lessons/ml-clustering/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-memory-management` | `lessons/llm-memory-management/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-severity-classification` | `lessons/pro-severity-classification/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-severity-classification` |
| `ses_pro-supplier-incident` | `lessons/pro-supplier-incident/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-file-path` | `lessons/intro-file-path/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-graph-read` | `lessons/intro-graph-read/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-probability` | `lessons/fe-probability/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-logic-simplify` | `lessons/fe-logic-simplify/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-file-system` | `lessons/fe-file-system/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-syntax-tree` | `lessons/fe-syntax-tree/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-syntax-tree` |
| `ses_fe-data-comm` | `lessons/fe-data-comm/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-access-model` | `lessons/fe-access-model/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-sql-setops` | `lessons/fe-sql-setops/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-fe-sql-setops` |
| `ses_fe-index-calc` | `lessons/fe-index-calc/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-process-state` | `lessons/fe-process-state/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-protocol-stack` | `lessons/fe-protocol-stack/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-storage-raid` | `lessons/fe-storage-raid/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-scheduling-priority` | `lessons/fe-scheduling-priority/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-data-constraints` | `lessons/fe-data-constraints/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_fe-interrupt` | `lessons/fe-interrupt/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-service-level` | `lessons/ap-service-level/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-risk-quantify` | `lessons/ap-risk-quantify/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-data-modeling` | `lessons/ap-data-modeling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-network-redundancy` | `lessons/ap-network-redundancy/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ap-network-redundancy` |
| `ses_ap-software-estimation` | `lessons/ap-software-estimation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-quality-metrics` | `lessons/ap-quality-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-cloud-migration` | `lessons/ap-cloud-migration/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ap-system-audit` | `lessons/ap-system-audit/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ap-system-audit` |
| `ses_net-ospf-area` | `lessons/net-ospf-area/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-ospf-area` |
| `ses_net-wifi-roaming` | `lessons/net-wifi-roaming/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-snmp-monitor` | `lessons/net-snmp-monitor/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-snmp-monitor` |
| `ses_net-qos-priority` | `lessons/net-qos-priority/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-multicast` | `lessons/net-multicast/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-vpn-tunnel` | `lessons/net-vpn-tunnel/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-vpn-tunnel` |
| `ses_net-physical-layer` | `lessons/net-physical-layer/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-switching-fdb` | `lessons/net-switching-fdb/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-evidence-handling` | `lessons/sec-evidence-handling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-malware-triage` | `lessons/sec-malware-triage/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-authentication` | `lessons/sec-authentication/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-authentication` |
| `ses_sec-log-integrity` | `lessons/sec-log-integrity/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-network-isolation` | `lessons/sec-network-isolation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-privacy-handling` | `lessons/sec-privacy-handling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-patch-verification` | `lessons/sec-patch-verification/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-incident-scoping` | `lessons/sec-incident-scoping/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-database-select` | `lessons/cloud-database-select/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-event-driven` | `lessons/cloud-event-driven/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-credential-rotation` | `lessons/cloud-credential-rotation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-region-failover` | `lessons/cloud-region-failover/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-region-failover` |
| `ses_cloud-data-migration` | `lessons/cloud-data-migration/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-cost-allocation` | `lessons/cloud-cost-allocation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-serverless-basics` | `lessons/cloud-serverless-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloud-observability` | `lessons/cloud-observability/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-observability` |
| `ses_stats-nonparametric` | `lessons/stats-nonparametric/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-quality-metrics` | `lessons/data-quality-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_py-pandas-reshape` | `lessons/py-pandas-reshape/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-py-pandas-reshape` |
| `ses_data-dashboard-read` | `lessons/data-dashboard-read/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-dashboard-read` |
| `ses_stats-forecast-basics` | `lessons/stats-forecast-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-text-count` | `lessons/data-text-count/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-data-text-count` |
| `ses_data-survey-sampling` | `lessons/data-survey-sampling/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_stats-partial-correlation` | `lessons/stats-partial-correlation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-linear-model` | `lessons/ml-linear-model/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ml-linear-model` |
| `ses_ml-logistic-calc` | `lessons/ml-logistic-calc/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-knn-distance` | `lessons/ml-knn-distance/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-svm-margin` | `lessons/ml-svm-margin/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-pca-basics` | `lessons/ml-pca-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-loss-functions` | `lessons/ml-loss-functions/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-data-leakage-audit` | `lessons/ml-data-leakage-audit/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-model-selection` | `lessons/ml-model-selection/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-evaluation` | `lessons/llm-evaluation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-injection-defense` | `lessons/llm-injection-defense/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_agent-memory-design` | `lessons/agent-memory-design/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-multimodal-input` | `lessons/llm-multimodal-input/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-llm-multimodal-input` |
| `ses_agent-task-decomposition` | `lessons/agent-task-decomposition/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-agent-task-decomposition` |
| `ses_llm-language-model-basics` | `lessons/llm-language-model-basics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_agent-rag-operations` | `lessons/agent-rag-operations/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-hallucination-mitigation` | `lessons/llm-hallucination-mitigation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-runbook-execution` | `lessons/pro-runbook-execution/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-capacity-plan` | `lessons/pro-capacity-plan/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-capacity-plan` |
| `ses_pro-change-window` | `lessons/pro-change-window/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-vendor-evaluation` | `lessons/pro-vendor-evaluation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-incident-handover` | `lessons/pro-incident-handover/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-observability-review` | `lessons/pro-observability-review/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-observability-review` |
| `ses_pro-maintenance-plan` | `lessons/pro-maintenance-plan/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-maintenance-plan` |
| `ses_pro-slo-design` | `lessons/pro-slo-design/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-timeline-rebuild` | `lessons/pro-timeline-rebuild/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-support-reply` | `lessons/pro-support-reply/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-support-reply` |
| `ses_pro-root-cause-analysis` | `lessons/pro-root-cause-analysis/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-pro-root-cause-analysis` |
| `ses_pro-action-tracking` | `lessons/pro-action-tracking/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-knowledge-base-update` | `lessons/pro-knowledge-base-update/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-oncall-handover` | `lessons/pro-oncall-handover/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-retrospective-facilitation` | `lessons/pro-retrospective-facilitation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-stakeholder-update` | `lessons/pro-stakeholder-update/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_net-incident-triage` | `lessons/net-incident-triage/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-incident-containment` | `lessons/sec-incident-containment/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-incident-containment` |
| `ses_cloud-disaster-recovery` | `lessons/cloud-disaster-recovery/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_data-incident-analysis` | `lessons/data-incident-analysis/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ml-model-incident` | `lessons/ml-model-incident/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_llm-agent-incident` | `lessons/llm-agent-incident/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-incident-commander` | `lessons/pro-incident-commander/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_pro-service-recovery` | `lessons/pro-service-recovery/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-phone-inside` | `lessons/intro-phone-inside/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-tiny-cpu` | `lessons/intro-tiny-cpu/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-intro-tiny-cpu` |
| `ses_intro-memory-address` | `lessons/intro-memory-address/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-program-flow` | `lessons/intro-program-flow/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-simulation` | `lessons/intro-simulation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-info-design` | `lessons/intro-info-design/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-copyright-privacy` | `lessons/intro-copyright-privacy/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_intro-ai-society` | `lessons/intro-ai-society/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | - |
| `ses_intro-image-pixels` | `lessons/intro-image-pixels/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_intro-sound-digital` | `lessons/intro-sound-digital/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-threat-modeling` | `lessons/sec-threat-modeling/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-threat-modeling` |
| `ses_sec-zero-trust` | `lessons/sec-zero-trust/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-identity-lifecycle` | `lessons/sec-identity-lifecycle/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-data-classification` | `lessons/sec-data-classification/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-secure-baseline` | `lessons/sec-secure-baseline/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-threat-intel` | `lessons/sec-threat-intel/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-risk-scoring` | `lessons/sec-risk-scoring/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sec-awareness-metrics` | `lessons/sec-awareness-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-alert-triage` | `lessons/soc-alert-triage/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-hunt-hypothesis` | `lessons/soc-hunt-hypothesis/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-sigma-rules` | `lessons/soc-sigma-rules/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-soc-sigma-rules` |
| `ses_soc-kpi-metrics` | `lessons/soc-kpi-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-hunting-query` | `lessons/soc-hunting-query/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-soc-hunting-query` |
| `ses_soc-escalation-to-ir` | `lessons/soc-escalation-to-ir/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-baseline-anomaly` | `lessons/soc-baseline-anomaly/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_soc-reporting` | `lessons/soc-reporting/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-memory-evidence` | `lessons/ir-memory-evidence/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-malware-analysis-static` | `lessons/ir-malware-analysis-static/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-ransomware-recovery` | `lessons/ir-ransomware-recovery/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-chain-of-custody` | `lessons/ir-chain-of-custody/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-containment-validation` | `lessons/ir-containment-validation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-lessons-learned` | `lessons/ir-lessons-learned/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_ir-disk-image` | `lessons/ir-disk-image/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-ir-disk-image` |
| `ses_ir-network-forensic` | `lessons/ir-network-forensic/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-lab-web-sqli-lab` | `lessons/vuln-lab-web-sqli-lab/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-vuln-lab-web-sqli-lab` |
| `ses_vuln-lab-xss-lab` | `lessons/vuln-lab-xss-lab/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-vuln-lab-xss-lab` |
| `ses_vuln-lab-auth-bypass-lab` | `lessons/vuln-lab-auth-bypass-lab/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-lab-privilege-lab` | `lessons/vuln-lab-privilege-lab/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-code-review` | `lessons/vuln-code-review/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-config-scan` | `lessons/vuln-config-scan/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-repro-report` | `lessons/vuln-repro-report/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_vuln-fix-priority-lab` | `lessons/vuln-fix-priority-lab/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_appsec-sast` | `lessons/appsec-sast/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_appsec-dast` | `lessons/appsec-dast/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_appsec-secret-management` | `lessons/appsec-secret-management/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_appsec-api-security` | `lessons/appsec-api-security/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_appsec-supply-chain` | `lessons/appsec-supply-chain/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloudsec-workload-protection` | `lessons/cloudsec-workload-protection/` | 2026-12-31 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloudsec-workload-protection` |
| `ses_appsec-input-validation` | `lessons/appsec-input-validation/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_cloudsec-incident` | `lessons/cloudsec-incident/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-risk-register` | `lessons/grc-risk-register/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-policy-writing` | `lessons/grc-policy-writing/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-audit-evidence` | `lessons/grc-audit-evidence/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-legal-mapping` | `lessons/grc-legal-mapping/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-vendor-risk` | `lessons/grc-vendor-risk/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-incident-governance` | `lessons/grc-incident-governance/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-training-metrics` | `lessons/grc-training-metrics/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_grc-audit-finding` | `lessons/grc-audit-finding/` | 2026-12-31 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sre-error-budget-policy` | `lessons/sre-error-budget-policy/` | 2027-01-01 | v1.0.0（2026-12-31） | 済 | - |
| `ses_sre-deployment-strategy` | `lessons/sre-deployment-strategy/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sre-deployment-strategy` |
| `ses_sre-observability-design` | `lessons/sre-observability-design/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sre-observability-design` |
| `ses_sre-capacity-automation` | `lessons/sre-capacity-automation/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sre-capacity-automation` |
| `ses_cloud-well-architected` | `lessons/cloud-well-architected/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cloud-landing-zone` | `lessons/cloud-landing-zone/` | 2027-01-01 | v2.0.0（2027-01-01） | 済 | `ses_fix-cloud-landing-zone` |
| `ses_cloud-disaster-design` | `lessons/cloud-disaster-design/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cloud-network-design-review` | `lessons/cloud-network-design-review/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-cloud-network-design-review` |
| `ses_db-index-tuning` | `lessons/db-index-tuning/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_db-replication` | `lessons/db-replication/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_db-backup-strategy` | `lessons/db-backup-strategy/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-db-backup-strategy` |
| `ses_data-pipeline-design` | `lessons/data-pipeline-design/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sw-architecture-patterns` | `lessons/sw-architecture-patterns/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sw-testing-strategy` | `lessons/sw-testing-strategy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sw-code-review-principles` | `lessons/sw-code-review-principles/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sw-cicd-pipeline` | `lessons/sw-cicd-pipeline/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sw-cicd-pipeline` |
| `ses_itmgmt-pm-estimation` | `lessons/itmgmt-pm-estimation/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-itmgmt-pm-estimation` |
| `ses_itmgmt-service-level` | `lessons/itmgmt-service-level/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-itmgmt-service-level` |
| `ses_itmgmt-audit-planning` | `lessons/itmgmt-audit-planning/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_itmgmt-change-governance` | `lessons/itmgmt-change-governance/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_mlops-model-registry` | `lessons/mlops-model-registry/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-mlops-model-registry` |
| `ses_mlops-monitoring` | `lessons/mlops-monitoring/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-mlops-monitoring` |
| `ses_mlops-retraining` | `lessons/mlops-retraining/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_mlops-deployment` | `lessons/mlops-deployment/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_llm-app-architecture` | `lessons/llm-app-architecture/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_llm-agent-evaluation` | `lessons/llm-agent-evaluation/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-llm-agent-evaluation` |
| `ses_llm-cost-reliability` | `lessons/llm-cost-reliability/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_agent-memory-operations` | `lessons/agent-memory-operations/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-agent-memory-operations` |
| `ses_aigov-risk-assessment` | `lessons/aigov-risk-assessment/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-aigov-risk-assessment` |
| `ses_aigov-model-inventory` | `lessons/aigov-model-inventory/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_aigov-regulation-mapping` | `lessons/aigov-regulation-mapping/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_aigov-incident-reporting` | `lessons/aigov-incident-reporting/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-guideline-map` | `lessons/gov-guideline-map/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-project-lifecycle` | `lessons/gov-project-lifecycle/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-security-by-design` | `lessons/gov-security-by-design/` | 2027-01-01 | v1.0.2（2027-01-01） | 済 | `ses_fix-gov-security-by-design` |
| `ses_gov-cloud-by-default` | `lessons/gov-cloud-by-default/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_gov-zero-trust` | `lessons/gov-zero-trust/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-data-interop` | `lessons/gov-data-interop/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_gov-identity-assurance` | `lessons/gov-identity-assurance/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-service-design` | `lessons/gov-service-design/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_net-wifi-internet` | `lessons/net-wifi-internet/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_net-address-name` | `lessons/net-address-name/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_net-cant-connect` | `lessons/net-cant-connect/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-net-cant-connect` |
| `ses_sec-password-intro` | `lessons/sec-password-intro/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-scam-message` | `lessons/sec-scam-message/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-lost-phone` | `lessons/sec-lost-phone/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-update-backup` | `lessons/sec-update-backup/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-update-backup` |
| `ses_sec-share-setting` | `lessons/sec-share-setting/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cloud-what-is` | `lessons/cloud-what-is/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cloud-who-protects` | `lessons/cloud-who-protects/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cloud-pay-per-use` | `lessons/cloud-pay-per-use/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ml-what-is` | `lessons/ml-what-is/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ml-nearest-example` | `lessons/ml-nearest-example/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-ml-nearest-example` |
| `ses_ml-count-mistakes` | `lessons/ml-count-mistakes/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_data-table-read` | `lessons/data-table-read/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_data-percent-trap` | `lessons/data-percent-trap/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_linux-move` | `lessons/linux-move/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-linux-move` |
| `ses_linux-permission` | `lessons/linux-permission/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-linux-permission` |
| `ses_linux-pipe` | `lessons/linux-pipe/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_linux-process` | `lessons/linux-process/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_git-commit` | `lessons/git-commit/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_git-pull-request` | `lessons/git-pull-request/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_git-branch` | `lessons/git-branch/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-git-branch` |
| `ses_git-conflict` | `lessons/git-conflict/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-array` | `lessons/fe-b-array/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-string` | `lessons/fe-b-string/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-stack-queue` | `lessons/fe-b-stack-queue/` | 2027-01-01 | v1.0.2（2027-01-01） | 済 | `ses_fix-fe-b-stack-queue` |
| `ses_fe-b-linked-list` | `lessons/fe-b-linked-list/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-recursion` | `lessons/fe-b-recursion/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-tree` | `lessons/fe-b-tree/` | 2027-01-01 | v1.0.2（2027-01-01） | 済 | `ses_fix-fe-b-tree` |
| `ses_fe-b-fill-blank` | `lessons/fe-b-fill-blank/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-b-security-case` | `lessons/fe-b-security-case/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-breakeven` | `lessons/fe-breakeven/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-inventory` | `lessons/fe-inventory/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-accounting` | `lessons/fe-accounting/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-decision` | `lessons/fe-decision/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-test-technique` | `lessons/fe-test-technique/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-dev-process` | `lessons/fe-dev-process/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-service-management` | `lessons/fe-service-management/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_fe-law-contract` | `lessons/fe-law-contract/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_sec-crypto-deadline` | `lessons/sec-crypto-deadline/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-sec-crypto-deadline` |
| PR（opencode 以外） | `lessons/debug-error-message/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/debug-stack-trace/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/debug-reproduce/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/debug-log-narrow/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/debug-fix-verify/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/regex-basic/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/regex-repeat/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/regex-escape/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/regex-group/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/regex-log-extract/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/http-status/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/http-request-parts/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/http-json-read/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/http-auth-errors/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/http-retry/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/container-basic/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/container-port-volume/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/container-dockerfile/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/container-logs/` | - | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/container-compose/` | - | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-csf-functions` | `lessons/nist-csf-functions/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-csf-functions` |
| `ses_nist-csf-tier` | `lessons/nist-csf-tier/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-rmf-steps` | `lessons/nist-rmf-steps/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-security-categorization` | `lessons/nist-security-categorization/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-nist-security-categorization` |
| `ses_nist-800-53-family` | `lessons/nist-800-53-family/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-nist-800-53-family` |
| `ses_nist-ssdf-practice` | `lessons/nist-ssdf-practice/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_nist-ai-rmf` | `lessons/nist-ai-rmf/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_nist-800-88-disposal` | `lessons/nist-800-88-disposal/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_nist-fips-140-level` | `lessons/nist-fips-140-level/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | - |
| `ses_nist-800-61-phase` | `lessons/nist-800-61-phase/` | 2027-01-01 | v1.0.1（2027-01-01） | 済 | `ses_fix-nist-800-61-phase` |
| `ses_py-intro-print` | `lessons/py-intro-print/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-input` | `lessons/py-intro-input/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-if` | `lessons/py-intro-if/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-list` | `lessons/py-intro-list/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-func` | `lessons/py-intro-func/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-debug` | `lessons/py-intro-debug/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-dict` | `lessons/py-intro-dict/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_py-intro-loop` | `lessons/py-intro-loop/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-800-63b-password` | `lessons/nist-800-63b-password/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-800-63b-password` |
| `ses_nist-800-190-container` | `lessons/nist-800-190-container/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-pqc-algorithms` | `lessons/nist-pqc-algorithms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-cnsa2-timeline` | `lessons/nist-cnsa2-timeline/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-cnsa2-timeline` |
| `ses_nist-nvd-cve` | `lessons/nist-nvd-cve/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-800-160-sse` | `lessons/nist-800-160-sse/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-800-171-spray` | `lessons/nist-800-171-spray/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-800-171-spray` |
| `ses_nist-hash-signature-pqc` | `lessons/nist-hash-signature-pqc/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-hash-signature-pqc` |
| `ses_nist-800-207-terms` | `lessons/nist-800-207-terms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-maturity-cmmi` | `lessons/nist-maturity-cmmi/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-vector` | `lessons/cvss-v4-vector/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-severity` | `lessons/cvss-v4-severity/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-metrics-map` | `lessons/cvss-v4-metrics-map/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v4-metrics-map` |
| `ses_cvss-v3-vs-v4` | `lessons/cvss-v3-vs-v4/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v3-vs-v4` |
| `ses_cvss-qualitative-terms` | `lessons/cvss-qualitative-terms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-qualitative-terms` |
| `ses_cvss-threat-metrics` | `lessons/cvss-threat-metrics/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-threat-metrics` |
| `ses_cvss-environmental` | `lessons/cvss-environmental/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v2-legacy` | `lessons/cvss-v2-legacy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v2-legacy` |
| `ses_cvss-calculation-flow` | `lessons/cvss-calculation-flow/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-calculation-flow` |
| `ses_cvss-misuse-pitfalls` | `lessons/cvss-misuse-pitfalls/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ssvc-decision-tree` | `lessons/ssvc-decision-tree/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_kev-catalog-use` | `lessons/kev-catalog-use/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-kev-catalog-use` |
| `ses_epss-basics` | `lessons/epss-basics/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-epss-basics` |
| `ses_kev-vs-cvss` | `lessons/kev-vs-cvss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_scap-oval-reading` | `lessons/scap-oval-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cve-record-structure` | `lessons/cve-record-structure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cwe-classification` | `lessons/cwe-classification/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cwe-top-weaknesses` | `lessons/cwe-top-weaknesses/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cwe-top-weaknesses` |
| `ses_vex-document` | `lessons/vex-document/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_osv-advisory` | `lessons/osv-advisory/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-advisory-reading` | `lessons/cisa-advisory-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-kev-fields` | `lessons/cisa-kev-fields/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-bod-series` | `lessons/cisa-bod-series/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cisa-bod-series` |
| `ses_cisa-ransomware-guide` | `lessons/cisa-ransomware-guide/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-maturity-model` | `lessons/cisa-maturity-model/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-secure-by-design` | `lessons/cisa-secure-by-design/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-shields-up` | `lessons/cisa-shields-up/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-emergency-directive` | `lessons/cisa-emergency-directive/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-jcdc` | `lessons/cisa-jcdc/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cisa-jcdc` |
| `ses_cisa-known-exploited-flow` | `lessons/cisa-known-exploited-flow/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-c-danger` | `lessons/ipa-secure-c-danger/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-c-integer` | `lessons/ipa-secure-c-integer/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/ipa-secure-website/` | - | v1.0.0（2027-01-01） | - | - |
| `ses_ipa-jvn-notice` | `lessons/ipa-jvn-notice/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-ssh-safe-config` | `lessons/ipa-ssh-safe-config/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-android-secure` | `lessons/ipa-android-secure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-cloud-risk-read` | `lessons/ipa-cloud-risk-read/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-vulnerability-report` | `lessons/ipa-vulnerability-report/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/sec-report-reading/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sec-home-safety/` | - | v1.0.0（2027-01-01） | - | - |
| `ses_ipa-secure-sd-json` | `lessons/ipa-secure-sd-json/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-session` | `lessons/ipa-secure-sd-session/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-file` | `lessons/ipa-secure-sd-file/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-redirect` | `lessons/ipa-secure-sd-redirect/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-crypto-use` | `lessons/ipa-secure-sd-crypto-use/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-top-10-trend` | `lessons/ipa-top-10-trend/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/sec-isms-27001/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/ipa-riss-system/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-quality-model/` | - | v1.0.0（2027-01-01） | - | - |
| `ses_ipa-untrusted-source` | `lessons/ipa-untrusted-source/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-nist-adaptation` | `lessons/gov-nist-adaptation/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-ipa-guide-cloud` | `lessons/gov-ipa-guide-cloud/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-vuln-triage-policy` | `lessons/gov-vuln-triage-policy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-cvss-report` | `lessons/gov-cvss-report/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-password-policy` | `lessons/gov-password-policy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-incident-scale` | `lessons/gov-incident-scale/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-backup-321` | `lessons/gov-backup-321/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-supplier-cvss` | `lessons/gov-supplier-cvss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-log-retention` | `lessons/gov-log-retention/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-mfa-rollout` | `lessons/gov-mfa-rollout/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-xss` | `lessons/ipa-secure-sd-xss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-csrf` | `lessons/ipa-secure-sd-csrf/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-injection` | `lessons/ipa-secure-sd-injection/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-error` | `lessons/ipa-secure-sd-error/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-cloud-shared-responsibility` | `lessons/ipa-cloud-shared-responsibility/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-vulnerability-disclosure` | `lessons/ipa-vulnerability-disclosure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-telework-security` | `lessons/ipa-telework-security/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-iot-office` | `lessons/ipa-iot-office/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/gov-invoice-reading/` | - | v1.0.0（2027-01-01） | - | - |
| `ses_ipa-myjvn-api` | `lessons/ipa-myjvn-api/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| PR（opencode 以外） | `lessons/sw-impact-analysis/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-refactoring/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-module-split/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-regression-select/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-defect-analysis/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sw-release-judgment/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/req-ambiguous/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/req-conflict/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/req-acceptance/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/data-code-table/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/data-lineage/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/data-definition/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/data-name-matching/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/pm-change-impact/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sec-human-factors/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sec-boot-chain/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/sec-ics-priority/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/biz-flow-bottleneck/` | - | v1.0.0（2027-01-01） | - | - |
| PR（opencode 以外） | `lessons/learn-unknown-tool/` | - | v1.0.0（2027-01-01） | - | - |

<!-- lessons:end -->
| `ses_nist-800-63b-password` | `lessons/nist-800-63b-password/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-800-63b-password` |
| `ses_nist-800-190-container` | `lessons/nist-800-190-container/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-pqc-algorithms` | `lessons/nist-pqc-algorithms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-cnsa2-timeline` | `lessons/nist-cnsa2-timeline/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-cnsa2-timeline` |
| `ses_nist-nvd-cve` | `lessons/nist-nvd-cve/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-800-160-sse` | `lessons/nist-800-160-sse/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-800-171-spray` | `lessons/nist-800-171-spray/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-800-171-spray` |
| `ses_nist-hash-signature-pqc` | `lessons/nist-hash-signature-pqc/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-nist-hash-signature-pqc` |
| `ses_nist-800-207-terms` | `lessons/nist-800-207-terms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_nist-maturity-cmmi` | `lessons/nist-maturity-cmmi/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-vector` | `lessons/cvss-v4-vector/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-severity` | `lessons/cvss-v4-severity/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v4-metrics-map` | `lessons/cvss-v4-metrics-map/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v4-metrics-map` |
| `ses_cvss-v3-vs-v4` | `lessons/cvss-v3-vs-v4/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v3-vs-v4` |
| `ses_cvss-qualitative-terms` | `lessons/cvss-qualitative-terms/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-qualitative-terms` |
| `ses_cvss-threat-metrics` | `lessons/cvss-threat-metrics/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-threat-metrics` |
| `ses_cvss-environmental` | `lessons/cvss-environmental/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cvss-v2-legacy` | `lessons/cvss-v2-legacy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-v2-legacy` |
| `ses_cvss-calculation-flow` | `lessons/cvss-calculation-flow/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cvss-calculation-flow` |
| `ses_cvss-misuse-pitfalls` | `lessons/cvss-misuse-pitfalls/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ssvc-decision-tree` | `lessons/ssvc-decision-tree/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_kev-catalog-use` | `lessons/kev-catalog-use/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-kev-catalog-use` |
| `ses_epss-basics` | `lessons/epss-basics/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-epss-basics` |
| `ses_kev-vs-cvss` | `lessons/kev-vs-cvss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_scap-oval-reading` | `lessons/scap-oval-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cve-record-structure` | `lessons/cve-record-structure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cwe-classification` | `lessons/cwe-classification/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cwe-top-weaknesses` | `lessons/cwe-top-weaknesses/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cwe-top-weaknesses` |
| `ses_vex-document` | `lessons/vex-document/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_osv-advisory` | `lessons/osv-advisory/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-advisory-reading` | `lessons/cisa-advisory-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-kev-fields` | `lessons/cisa-kev-fields/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-bod-series` | `lessons/cisa-bod-series/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cisa-bod-series` |
| `ses_cisa-ransomware-guide` | `lessons/cisa-ransomware-guide/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-maturity-model` | `lessons/cisa-maturity-model/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-secure-by-design` | `lessons/cisa-secure-by-design/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-shields-up` | `lessons/cisa-shields-up/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-emergency-directive` | `lessons/cisa-emergency-directive/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_cisa-jcdc` | `lessons/cisa-jcdc/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | `ses_fix-cisa-jcdc` |
| `ses_cisa-known-exploited-flow` | `lessons/cisa-known-exploited-flow/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-c-danger` | `lessons/ipa-secure-c-danger/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-c-integer` | `lessons/ipa-secure-c-integer/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-website` | `lessons/ipa-secure-website/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-jvn-notice` | `lessons/ipa-jvn-notice/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-ssh-safe-config` | `lessons/ipa-ssh-safe-config/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-android-secure` | `lessons/ipa-android-secure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-cloud-risk-read` | `lessons/ipa-cloud-risk-read/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-vulnerability-report` | `lessons/ipa-vulnerability-report/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-report-reading` | `lessons/sec-report-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-home-safety` | `lessons/sec-home-safety/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-json` | `lessons/ipa-secure-sd-json/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-session` | `lessons/ipa-secure-sd-session/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-file` | `lessons/ipa-secure-sd-file/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-redirect` | `lessons/ipa-secure-sd-redirect/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-crypto-use` | `lessons/ipa-secure-sd-crypto-use/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-top-10-trend` | `lessons/ipa-top-10-trend/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sec-isms-27001` | `lessons/sec-isms-27001/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-riss-system` | `lessons/ipa-riss-system/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_sw-quality-model` | `lessons/sw-quality-model/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-untrusted-source` | `lessons/ipa-untrusted-source/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-nist-adaptation` | `lessons/gov-nist-adaptation/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-ipa-guide-cloud` | `lessons/gov-ipa-guide-cloud/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-vuln-triage-policy` | `lessons/gov-vuln-triage-policy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-cvss-report` | `lessons/gov-cvss-report/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-password-policy` | `lessons/gov-password-policy/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-incident-scale` | `lessons/gov-incident-scale/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-backup-321` | `lessons/gov-backup-321/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-supplier-cvss` | `lessons/gov-supplier-cvss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-log-retention` | `lessons/gov-log-retention/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-mfa-rollout` | `lessons/gov-mfa-rollout/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-xss` | `lessons/ipa-secure-sd-xss/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-csrf` | `lessons/ipa-secure-sd-csrf/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-injection` | `lessons/ipa-secure-sd-injection/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-secure-sd-error` | `lessons/ipa-secure-sd-error/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-cloud-shared-responsibility` | `lessons/ipa-cloud-shared-responsibility/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-vulnerability-disclosure` | `lessons/ipa-vulnerability-disclosure/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-telework-security` | `lessons/ipa-telework-security/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-iot-office` | `lessons/ipa-iot-office/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_gov-invoice-reading` | `lessons/gov-invoice-reading/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
| `ses_ipa-myjvn-api` | `lessons/ipa-myjvn-api/` | 2027-01-01 | v1.0.0（2027-01-01） | 済 | - |
