# opencode セッション管理

- opencode v2.7.0（`~/.opencode/bin/opencode`）。モデルは `opencode.json` で `opencode-go/muse-ember-1.1` に固定。
- `opencode.json` を変えたら `opencode reload` を実行する（常駐サーバーは再読み込みしないと古い設定のまま動く）。
- 教材 1 本につきセッション 1 つ。ID は `ses_<教材id>`（opencode は ses で始まる ID しか受け付けない）、題名は教材の id。直すときは同じセッションを続ける:
  `opencode run -s ses_<id> "修正内容"`（対話なら `opencode -s ses_<id>`）
- 一覧: `opencode session list` / 退避: `opencode session export ses_<id> > docs/sessions/<id>.json`

| セッション | 担当 | 状態 |
| --- | --- | --- |
| `ses_fe-radix` | `lessons/fe-radix/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-logic` | `lessons/fe-logic/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-availability` | `lessons/fe-availability/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-datastruct` | `lessons/fe-datastruct/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-pseudocode` | `lessons/fe-pseudocode/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-sql` | `lessons/fe-sql/` | 完成 v1.0.0（2026-12-31） |
| `ses_infra` | 構成（build-dist・版上げ検査・ブラウザテスト・CI） | 完了（2026-12-31、未コミット） |
| `ses_roadmap` | `docs/roadmap-it-ai.md` | 完了（2026-12-31、未コミット） |
| `ses_fe-schedule` | `lessons/fe-schedule/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-sort` | `lessons/fe-sort/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-network` | `lessons/fe-network/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-normalize` | `lessons/fe-normalize/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-float` | `lessons/fe-float/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-units` | `lessons/intro-units/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-spreadsheet` | `lessons/intro-spreadsheet/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-csv` | `lessons/intro-csv/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-summary` | `lessons/stats-summary/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-csv-select` | `lessons/data-csv-select/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-aggregate` | `lessons/data-aggregate/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-bayes` | `lessons/stats-bayes/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-correlation` | `lessons/stats-correlation/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-regression` | `lessons/stats-regression/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-confusion` | `lessons/ml-confusion/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-error-metrics` | `lessons/ml-error-metrics/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-os-scheduling` | `lessons/fe-os-scheduling/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-ipv6` | `lessons/net-ipv6/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-filter` | `lessons/py-pandas-filter/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-acl` | `lessons/sec-acl/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-log-correlation` | `lessons/sec-log-correlation/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-size` | `lessons/cloud-size/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-checksum` | `lessons/fe-checksum/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-crypto-calc` | `lessons/sec-crypto-calc/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-token-cost` | `lessons/llm-token-cost/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-split` | `lessons/ml-split/` | 完成 v1.0.0（2026-12-31） |
| `ses_site` | トップページ・コース・一括ダウンロード | 完了（2026-12-31、未コミット） |
| `ses_py-pandas-groupby` | `lessons/py-pandas-groupby/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-scaling` | `lessons/cloud-scaling/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-cli-sandbox` | `lessons/cloud-cli-sandbox/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-log-triage` | `lessons/agent-log-triage/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-throughput` | `lessons/ap-throughput/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-txn-lock` | `lessons/ap-txn-lock/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-policy` | `lessons/agent-policy/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-routing` | `lessons/net-routing/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-vlan` | `lessons/net-vlan/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-dns` | `lessons/net-dns/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-password-risk` | `lessons/sec-password-risk/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-healthcheck` | `lessons/cloud-healthcheck/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-join` | `lessons/data-join/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-sampling` | `lessons/stats-sampling/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-threshold` | `lessons/ml-threshold/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-prompt-slots` | `lessons/llm-prompt-slots/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-cost-effect` | `lessons/ap-cost-effect/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-control-cycle` | `lessons/ap-control-cycle/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-amdahl` | `lessons/fe-amdahl/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-graph` | `lessons/fe-graph/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-dirty` | `lessons/data-dirty/` | 完成 v1.0.0（2026-12-31） |
| `ses_ai-neuron-calc` | `lessons/ai-neuron-calc/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-array-ops` | `lessons/py-array-ops/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-output-check` | `lessons/llm-output-check/` | 完成 v1.0.0（2026-12-31） |
| `ses_spec` | common-spec の choice / scenario 型 | 完了（2026-12-31、未コミット） |
| `ses_llm-safe-request` | `lessons/llm-safe-request/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-agent-safe-ops` | `lessons/pro-agent-safe-ops/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-order` | `lessons/pro-incident-order/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-outage-response` | `lessons/pro-outage-response/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-response` | `lessons/pro-incident-response/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-answer-review` | `lessons/llm-answer-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-design-review` | `lessons/pro-design-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-ops-automation` | `lessons/pro-ops-automation/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-run-metrics` | `lessons/agent-run-metrics/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-backup` | `lessons/cloud-backup/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-datetime` | `lessons/intro-datetime/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-encoding` | `lessons/intro-encoding/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-clean` | `lessons/py-pandas-clean/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-dhcp-nat` | `lessons/net-dhcp-nat/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-web-log` | `lessons/sec-web-log/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-iam-policy` | `lessons/cloud-iam-policy/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-overfit-curve` | `lessons/ml-overfit-curve/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-agent-approval` | `lessons/pro-agent-approval/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-change-review` | `lessons/pro-change-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-outage-report` | `lessons/pro-outage-report/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-tcp-session` | `lessons/net-tcp-session/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-mail-log` | `lessons/sec-mail-log/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-network` | `lessons/cloud-network/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-time-series` | `lessons/data-time-series/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-feature-scale` | `lessons/ml-feature-scale/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-rag-check` | `lessons/llm-rag-check/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-communication` | `lessons/pro-incident-communication/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-rollback-drill` | `lessons/pro-rollback-drill/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-bgp-path` | `lessons/net-bgp-path/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-vuln-priority` | `lessons/sec-vuln-priority/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-k8s-basics` | `lessons/cloud-k8s-basics/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-window` | `lessons/py-pandas-window/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-class-imbalance` | `lessons/ml-class-imbalance/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-context-budget` | `lessons/llm-context-budget/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-postmortem` | `lessons/pro-postmortem/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-release-judgment` | `lessons/pro-release-judgment/` | 完成 v1.0.0（2026-12-31） |
| `ses_cisco-router` | `lessons/cisco-router/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_wireshark` | `lessons/wireshark/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_splunk` | `lessons/splunk/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_subnet` | `lessons/subnet/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_windows-eventlog` | `lessons/windows-eventlog/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_net-tls-handshake` | `lessons/net-tls-handshake/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-account-audit` | `lessons/sec-account-audit/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-cost-optimize` | `lessons/cloud-cost-optimize/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-hypothesis` | `lessons/stats-hypothesis/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-calibration` | `lessons/ml-calibration/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-tool-choice` | `lessons/llm-tool-choice/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-escalation` | `lessons/pro-incident-escalation/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-drill-evaluation` | `lessons/pro-drill-evaluation/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-http-request` | `lessons/net-http-request/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-phishing-triage` | `lessons/sec-phishing-triage/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-storage-tier` | `lessons/cloud-storage-tier/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-anova` | `lessons/stats-anova/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-decision-tree` | `lessons/ml-decision-tree/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-structured-output` | `lessons/llm-structured-output/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-alert-tuning` | `lessons/pro-alert-tuning/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-backup-restore-drill` | `lessons/pro-backup-restore-drill/` | 完成 v1.0.0（2026-12-31） |
