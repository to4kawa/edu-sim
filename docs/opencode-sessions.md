# opencode セッション管理

- opencode v2.7.0（`~/.opencode/bin/opencode`）。モデルは `opencode.json` で `opencode-go/muse-ember-1.1` に固定。
- `opencode.json` を変えたら `opencode reload` を実行する（常駐サーバーは再読み込みしないと古い設定のまま動く）。
- 教材 1 本につきセッション 1 つ。ID は `ses_<教材id>`（opencode は ses で始まる ID しか受け付けない）、題名は教材の id。直すときは同じセッションを続ける:
  `opencode run -s ses_<id> "修正内容"`（対話なら `opencode -s ses_<id>`）
- 一覧: `opencode session list` / 退避: `opencode session export ses_<id> > docs/sessions/<id>.json`

| セッション | 担当 | 状態 |
| --- | --- | --- |
| `ses_fe-radix` | `fe-radix/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-logic` | `fe-logic/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-availability` | `fe-availability/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-datastruct` | `fe-datastruct/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-pseudocode` | `fe-pseudocode/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-sql` | `fe-sql/` | 完成 v1.0.0（2026-12-31） |
| `ses_infra` | 構成（build-dist・版上げ検査・ブラウザテスト・CI） | 完了（2026-12-31、未コミット） |
| `ses_roadmap` | `docs/roadmap-it-ai.md` | 完了（2026-12-31、未コミット） |
| `ses_fe-schedule` | `fe-schedule/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-sort` | `fe-sort/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-network` | `fe-network/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-normalize` | `fe-normalize/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-float` | `fe-float/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-units` | `intro-units/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-spreadsheet` | `intro-spreadsheet/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-csv` | `intro-csv/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-summary` | `stats-summary/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-csv-select` | `data-csv-select/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-aggregate` | `data-aggregate/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-bayes` | `stats-bayes/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-correlation` | `stats-correlation/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-regression` | `stats-regression/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-confusion` | `ml-confusion/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-error-metrics` | `ml-error-metrics/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-os-scheduling` | `fe-os-scheduling/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-ipv6` | `net-ipv6/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-filter` | `py-pandas-filter/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-acl` | `sec-acl/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-log-correlation` | `sec-log-correlation/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-size` | `cloud-size/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-checksum` | `fe-checksum/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-crypto-calc` | `sec-crypto-calc/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-token-cost` | `llm-token-cost/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-split` | `ml-split/` | 完成 v1.0.0（2026-12-31） |
| `ses_site` | トップページ・コース・一括ダウンロード | 完了（2026-12-31、未コミット） |
| `ses_py-pandas-groupby` | `py-pandas-groupby/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-scaling` | `cloud-scaling/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-cli-sandbox` | `cloud-cli-sandbox/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-log-triage` | `agent-log-triage/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-throughput` | `ap-throughput/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-txn-lock` | `ap-txn-lock/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-policy` | `agent-policy/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-routing` | `net-routing/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-vlan` | `net-vlan/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-dns` | `net-dns/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-password-risk` | `sec-password-risk/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-healthcheck` | `cloud-healthcheck/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-join` | `data-join/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-sampling` | `stats-sampling/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-threshold` | `ml-threshold/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-prompt-slots` | `llm-prompt-slots/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-cost-effect` | `ap-cost-effect/` | 完成 v1.0.0（2026-12-31） |
| `ses_ap-control-cycle` | `ap-control-cycle/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-amdahl` | `fe-amdahl/` | 完成 v1.0.0（2026-12-31） |
| `ses_fe-graph` | `fe-graph/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-dirty` | `data-dirty/` | 完成 v1.0.0（2026-12-31） |
| `ses_ai-neuron-calc` | `ai-neuron-calc/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-array-ops` | `py-array-ops/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-output-check` | `llm-output-check/` | 完成 v1.0.0（2026-12-31） |
| `ses_spec` | common-spec の choice / scenario 型 | 完了（2026-12-31、未コミット） |
| `ses_llm-safe-request` | `llm-safe-request/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-agent-safe-ops` | `pro-agent-safe-ops/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-order` | `pro-incident-order/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-outage-response` | `pro-outage-response/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-response` | `pro-incident-response/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-answer-review` | `llm-answer-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-design-review` | `pro-design-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-ops-automation` | `pro-ops-automation/` | 完成 v1.0.0（2026-12-31） |
| `ses_agent-run-metrics` | `agent-run-metrics/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-backup` | `cloud-backup/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-datetime` | `intro-datetime/` | 完成 v1.0.0（2026-12-31） |
| `ses_intro-encoding` | `intro-encoding/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-clean` | `py-pandas-clean/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-dhcp-nat` | `net-dhcp-nat/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-web-log` | `sec-web-log/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-iam-policy` | `cloud-iam-policy/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-overfit-curve` | `ml-overfit-curve/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-agent-approval` | `pro-agent-approval/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-change-review` | `pro-change-review/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-outage-report` | `pro-outage-report/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-tcp-session` | `net-tcp-session/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-mail-log` | `sec-mail-log/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-network` | `cloud-network/` | 完成 v1.0.0（2026-12-31） |
| `ses_data-time-series` | `data-time-series/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-feature-scale` | `ml-feature-scale/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-rag-check` | `llm-rag-check/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-communication` | `pro-incident-communication/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-rollback-drill` | `pro-rollback-drill/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-bgp-path` | `net-bgp-path/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-vuln-priority` | `sec-vuln-priority/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-k8s-basics` | `cloud-k8s-basics/` | 完成 v1.0.0（2026-12-31） |
| `ses_py-pandas-window` | `py-pandas-window/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-class-imbalance` | `ml-class-imbalance/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-context-budget` | `llm-context-budget/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-postmortem` | `pro-postmortem/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-release-judgment` | `pro-release-judgment/` | 完成 v1.0.0（2026-12-31） |
| `ses_cisco-router` | `cisco-router/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_wireshark` | `wireshark/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_splunk` | `splunk/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_subnet` | `subnet/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_windows-eventlog` | `windows-eventlog/`（共通の決まりへの手直し、v1.1.0） | 完成（2026-12-31） |
| `ses_net-tls-handshake` | `net-tls-handshake/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-account-audit` | `sec-account-audit/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-cost-optimize` | `cloud-cost-optimize/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-hypothesis` | `stats-hypothesis/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-calibration` | `ml-calibration/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-tool-choice` | `llm-tool-choice/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-incident-escalation` | `pro-incident-escalation/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-drill-evaluation` | `pro-drill-evaluation/` | 完成 v1.0.0（2026-12-31） |
| `ses_net-http-request` | `net-http-request/` | 完成 v1.0.0（2026-12-31） |
| `ses_sec-phishing-triage` | `sec-phishing-triage/` | 完成 v1.0.0（2026-12-31） |
| `ses_cloud-storage-tier` | `cloud-storage-tier/` | 完成 v1.0.0（2026-12-31） |
| `ses_stats-anova` | `stats-anova/` | 完成 v1.0.0（2026-12-31） |
| `ses_ml-decision-tree` | `ml-decision-tree/` | 完成 v1.0.0（2026-12-31） |
| `ses_llm-structured-output` | `llm-structured-output/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-alert-tuning` | `pro-alert-tuning/` | 完成 v1.0.0（2026-12-31） |
| `ses_pro-backup-restore-drill` | `pro-backup-restore-drill/` | 完成 v1.0.0（2026-12-31） |
