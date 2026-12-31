# edu-sim

ブラウザだけで動く学習シミュレータ集。各ページは単一 HTML・外部依存なし。

- `cisco-router/` — Cisco IOS ルータ基礎(hostname / interface / ip address / no shutdown / show / ping / write memory)
- `wireshark/` — Wireshark 表示フィルタ基礎(26パケット、ARP/DNS/TCP/HTTP/TLS/ICMP)
- `splunk/` — Splunk SPL 基礎(48ログ、index= / stats / sort / head / table / top)

各フォルダに `spec.yaml`(`schema: sim-spec/v1`)があり、AI が HTML を再生成するための仕様書になっている。

配布: https://edu-sim.to4kawa.dev/
