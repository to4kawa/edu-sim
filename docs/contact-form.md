# 問い合わせフォーム（functions/contact.js）の運用

サイトの「問い合わせ・不具合の報告」フォームは Cloudflare Pages Functions（`functions/contact.js`）が受けて、KV に保存します。管理者は定期的に KV から取り出して確認します。記録は90日で自動的に失効します。

## 初回設定（管理者が一度だけ行う）

この環境（CI・作業セッション）からは Cloudflare にログインできないため、KV namespace の作成と id の差し替えは管理者が行います。ここまで未設定だと、フォーム送信は「問い合わせの受付はまだ設定されていません」と返します（デプロイ自体は壊れません）。

1. KV namespace を作る:

   ```sh
   npx wrangler kv namespace create CONTACT_KV
   ```

   出力に namespace id が出ます。

2. `wrangler.jsonc` の `kv_namespaces` のコメントを外し、`<namespace id>` を実物の id に差し替えてコミットします。

3. （任意）Turnstile で画面確認を有効にする:
   - Cloudflare ダッシュボードで Turnstile サイトを作り、サイトキーとシークレットキーを取得します。
   - サイトキーは `site/index.html` の `turnstile-box` の `data-sitekey` に書きます（公開情報です）。
   - シークレットキーはリポジトリには書かず、Pages プロジェクトの環境変数 `TURNSTILE_SECRET` に設定します（ダッシュボードの Settings → Environment variables、または `wrangler pages secret put TURNSTILE_SECRET`）。
   - シークレットが未設定の間は、画面確認なしで受け付けます（下記の蜜壺・レート制限で防ぎます）。
   - ウィジェットは HTTPS 接続時のみ読み込まれます。

4. デプロイ後に動作確認する（KV を汚すので、テスト送信であることが分かる件名にします）:

   ```sh
   curl -X POST https://edu-sim.to4kawa.dev/contact \
     -H 'content-type: application/json' \
     -H 'Origin: https://edu-sim.to4kawa.dev' \
     -d '{"kind":"other","title":"動作確認テスト","message":"テストです","started_at":0}'
   ```

   `{"ok":true}` が返れば設定完了です。`started_at` を省略（0）した場合は最低送信間隔の検査をしません（curl 確認用です）。ブラウザからの送信では、画面を開いてから2秒未満の送信は保存されません。

## 定期回収（記録の読み方）

```sh
# 一覧（contact: で始まるキーが時系列順）
npx wrangler kv key list --namespace-id <namespace id> --prefix contact:

# 1件ずつ読む
npx wrangler kv key get --namespace-id <namespace id> "<key>"
```

記録の形式（JSON）: `received_at`（受信日時）、`kind`（種別）、`lesson`（教材 id）、`lesson_title`（教材名）、`title`（件名）、`message`（内容）、`name`、`email`（任意）、`ip_hash`（送信元IPの SHA-256 ハッシュ。レート制限用で、生のIPは保存しません）、`user_agent`。

読んだ記録は90日で自動的に失効します。長く残したい場合は回収時に控えてください。削除したいときは `npx wrangler kv key delete --namespace-id <id> <key>` です。

## スパム対策

- 蜜壺: 画面に見えない欄（`website`）に入力があった送信は、成功したふりをして保存しません。
- 最低送信間隔: 画面を開いてから2秒未満の送信は保存しません。
- レート制限: 同じ送信元（IPのハッシュ）から1時間に5件まで、全体で1日に200件まで。それ以上は 429 を返します（KV のカウンタはキーごとに2〜25時間で失効します）。
- 入力の上限: 本文4000字・件名200字・リクエスト全体16KBを超えるものは受けません。
- 同じサイトからの送信だけ受けます（Origin 検査）。
- Turnstile は任意（設定手順は上記）。スパムが増えたら有効化してください。上限値（`functions/contact.js` の `IP_HOURLY_LIMIT` / `GLOBAL_DAILY_LIMIT`）もそこで調整します。

## 注意

- フォームは HTTPS（オンライン）接続時だけ使えます。ダウンロードした単一 HTML（教材）からは送信できません。
- Pages Functions はリポジトリ直下の `functions/` からデプロイされます（GitHub Actions の `wrangler pages deploy dist`）。初回デプロイで curl 確認をして、届かなければ `functions/` の置き場所を見直してください。
- ローカルで試すときは `npm run build` の後に `npx wrangler pages dev dist --kv CONTACT_KV` を使います（要ログイン。KV の実物ではなくローカル模擬が使われます）。
