# Cloudflare セットアップ・デプロイ手順

## 1. 前提

- Cloudflare アカウントで `mofh.dev` ゾーンが管理されていること
- `npx wrangler login` 済みであること（非対話環境では `CLOUDFLARE_API_TOKEN` を設定）
- 送信元 `recovery@medikan.mofh.dev` を Resend で検証済みであること
- `wrangler.jsonc` の D1 データベース `media-kanban-dev`（ID: `7ca7bb65-9909-42e9-8803-bcfbc4945407`）が対象環境であること

## 2. Worker secrets

本番 Worker には次の secret を設定する。値はチャットやリポジトリに書かない。

```powershell
# BETTER_AUTH_SECRET: 32文字以上のランダム値
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
npx wrangler secret put BETTER_AUTH_SECRET

# INITIAL_SETUP_CODE: 初回アカウント登録専用の別のランダム値
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
npx wrangler secret put INITIAL_SETUP_CODE

# Resend の送信専用 API キー（medikan.mofh.dev に制限）
npx wrangler secret put RESEND_API_KEY

# Google AI Studio の Gemini API キー（CSV インポートの列判定用）
npx wrangler secret put GEMINI_API_KEY
```

- `RESEND_FROM_EMAIL` は `wrangler.jsonc` の非 secret 変数 `Media Kanban <recovery@medikan.mofh.dev>`。
- 初回アカウント登録が完了したら `INITIAL_SETUP_CODE` は削除する。

```powershell
npx wrangler secret delete INITIAL_SETUP_CODE
```

ローカル開発用はプロジェクトルートの `.dev.vars`（Git 管理外）。

```dotenv
BETTER_AUTH_SECRET=replace-with-a-random-secret-at-least-32-characters
INITIAL_SETUP_CODE=replace-with-a-separate-random-code
RESEND_API_KEY=replace-with-your-resend-api-key
GEMINI_API_KEY=replace-with-your-google-ai-studio-api-key
```

- `GEMINI_API_KEY` が未設定でも CSV インポートは使える（列の自動判定は無効になり、手動対応付けのみ）。
- 列判定時は CSV の列見出しと先頭5行のサンプル（各セル先頭120文字）が Google の Gemini Decisions API へ送信される。API キーは Worker のサーバー側だけで使い、クライアントへ返さない。

## 3. リリース前チェック

```powershell
npm run typecheck
npm test
```

`npm test` は一時 D1 環境で Worker を起動し、静的配信・セキュリティヘッダー・認証必須・オリジン検査・初回登録コード検証・404 を確認する。

手動でも次を確認する。

- [ ] `npm run dev` でログイン、カード追加・編集・削除・移動、表ビュー、CSV エクスポートが動く
- [ ] CSV インポートで「Geminiで列を判定」が動き、プレビュー修正・重複スキップ・インポートが動く（`GEMINI_API_KEY` 未設定時は手動対応付けにフォールバックする）
- [ ] スマホ幅で列スワイプとカード状態セレクトが動く
- [ ] 復旧用メールアドレスの確認メールが届き、リンクから確認できる
- [ ] 復旧コードで新しいパスキーを登録し、再ログインできる
- [ ] 本番で `BETTER_AUTH_SECRET` が32文字以上、`INITIAL_SETUP_CODE` が初期登録後に削除済み

## 4. デプロイ

```powershell
npm run db:migrate:remote
npm run deploy
```

- `npm run deploy` は型チェック・フロントエンドビルド・`dist/` 生成の後に `wrangler deploy` を実行する。
- カスタムドメイン `medikan.mofh.dev` を Worker に紐づける（Cloudflare ダッシュボードの Workers → Settings → Domains & Routes、または `wrangler.jsonc` の `routes`）。
- デプロイ後、`https://medikan.mofh.dev/` が 200 で表示され、セキュリティヘッダー（CSP / HSTS / `X-Content-Type-Options`）が付いていることを確認する。

## 5. 初回アカウント

1. デプロイしたサイトで「アカウントの新規作成」を開く。
2. `INITIAL_SETUP_CODE` と表示名を入力し、ブラウザのパスキー登録を完了する。
3. 登録完了後に `npx wrangler secret delete INITIAL_SETUP_CODE` を実行する。
4. ログイン後、「復旧設定」から復旧用メールアドレスを登録し、確認メールのリンクを開く。

データベース側でも2人目の初期アカウント登録は拒否される。

## 6. アカウント復旧の仕組み

- ログイン後、**復旧設定** でメールアドレスを入力し、確認メールのリンクから確認すると復旧用アドレスとして有効になる。
- 全パスキーを紛失した場合、**アカウント復旧** で復旧用メールアドレスを入力し、届いたコードで新しいパスキーを登録する。
- コードは20分有効・単回利用。DB にはソルト付きハッシュのみ保存。
- メール送信は1アドレスあたり1分に1通、1日5通まで。
- 復旧完了時に既存の全セッションと旧パスキーを無効化する。
- パスキー登録が中断された場合、コードは最大10分予約され、その後再試行できる。
- 復旧はメールボックスの安全性に依存する（メールボックスを支配できる人が復旧コードを要求できる）。
