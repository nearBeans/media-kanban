# Media Kanban

マンガ・アニメ・ラノベ・ゲームの積み作品を、4つの状態（未視聴・未読 / 視聴中・読書中 / 完結・読了 / 断念）で管理する個人用カンバンボード。

- カードの追加・編集・削除、ドラッグ＆ドロップまたは状態セレクトによる移動
- 表形式ビュー（状態・タイトル・メディアタイプでの絞り込み）
- CSV エクスポート
- CSV インポート（Gemini Decision 2 による列判定 + 手動修正・プレビュー、重複スキップ）
- パスキー専用ログイン（メール＋パスワードなし）
- 復旧用メールアドレス + ワンタイムコードによるアカウント復旧

## 技術構成

| 役割 | 使用技術 |
| --- | --- |
| フロントエンド | TypeScript（ビルドは esbuild）、バニラ DOM |
| ホスティング | Cloudflare Workers（Static Assets） |
| データベース | Cloudflare D1 |
| 認証 | better-auth + `@better-auth/passkey` |
| メール送信 | Resend |
| CSV 列判定 | Google AI Studio Gemini Decision 2（Decisions API） |
| 実行環境 | Wrangler 4 / Node.js 26 |

## セットアップ

```powershell
npm install
```

`docs/cloudflare-setup.md` を参考に、プロジェクトルートへ `.dev.vars`（Git 管理外）を作成する。

```dotenv
BETTER_AUTH_SECRET=32文字以上のランダムな文字列
INITIAL_SETUP_CODE=初回アカウント登録用のランダムなコード
RESEND_API_KEY=Resend の送信専用 API キー
GEMINI_API_KEY=Google AI Studio の Gemini API キー
```

`GEMINI_API_KEY` が未設定でも CSV インポート自体は使える（Gemini による列の自動判定は無効になり、手動で列を対応付ける）。

`RESEND_FROM_EMAIL` は `wrangler.jsonc` の `vars` で設定済み。

```powershell
# ローカル D1 にマイグレーションを適用
npm run db:migrate:local

# ビルドしてローカル起動 (http://localhost:8787)
npm run dev
```

初回のみ、ログイン画面の「アカウントの新規作成」から `INITIAL_SETUP_CODE` を入力してパスキーを登録する。

> ローカルでは必ず `http://localhost:8787` を開くこと。`127.0.0.1` は WebAuthn の RP ID として無効なため、パスキー登録・ログインが失敗する。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run build` | 型チェック + フロントエンドのバンドル + `dist/` 生成 |
| `npm run typecheck` | フロントエンド / Worker の型チェックのみ |
| `npm run dev` | ビルドして `wrangler dev` を起動 |
| `npm test` | ビルド後、一時 D1 環境で Worker のスモークテストを実行 |
| `npm run db:migrate:local` | ローカル D1 にマイグレーション適用 |
| `npm run db:migrate:remote` | 本番 D1 にマイグレーション適用 |
| `npm run deploy` | ビルドして `wrangler deploy` |

## ディレクトリ構成

```
index.html                 画面のマークアップ
src/ts/main.ts             ボード UI・カード操作・CSV 入出力・認証/復旧フロー
src/ts/auth-client.ts      better-auth クライアント
src/ts/worker.ts           Worker API・認証・カード CRUD・CSV インポート・Gemini 列判定・復旧処理
src/css/style.css          スタイル
public/                    そのまま配信する静的ファイル（_headers, favicon, robots.txt）
migrations/                D1 マイグレーション
tests/smoke.test.mjs       Worker スモークテスト
docs/cloudflare-setup.md   Cloudflare 本番セットアップ手順
```

## セキュリティ・公開設定

- パスキー専用認証（メール/パスワードは無効）。2人目以降のサインアップは DB で拒否。
- 認証 API 以外の書き込み系 API は同一オリジンの `Origin` のみ許可。
- すべての API レスポンスに `Cache-Control: no-store` とセキュリティヘッダーを付与。
- 静的ファイルは `public/_headers` で CSP・HSTS・`X-Frame-Options: DENY` などを付与。
- `robots.txt` と `meta robots` で検索エンジンへのインデックスを拒否。
- CSV の列判定は Worker から Gemini Decisions API を呼び出す。`GEMINI_API_KEY` はサーバー側だけで使い、クライアントへ返さない。このとき CSV の列見出しと先頭5行のサンプル（各セル先頭120文字）が Google へ送信される。
- 秘密情報は `.dev.vars` と Wrangler secrets のみに置き、リポジトリへコミットしない。

## 本番デプロイ

手順とリリース前チェックリストは [docs/cloudflare-setup.md](docs/cloudflare-setup.md) を参照。
