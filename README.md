# Medikan

マンガ・アニメ・ラノベ・ゲームの積み作品を、4つの状態（未視聴・未読 / 視聴中・読書中 / 完結・読了 / 断念）で管理するカンバンボード。

- カードの追加・編集・削除、ドラッグ＆ドロップまたは状態セレクトによる移動
- カンバン／表ビューの切り替え、モバイルでは列を左右スワイプ・下部ボタンで移動
- 表の絞り込み（状態・タイトル・タグ）と条件サマリー
- アカウントアイコンの設定（JPEG / PNG / WebP。正方形に整えてサーバーへ保存し、削除も可能）
- CSV エクスポート
- リンク共有用のOGP・Twitter Card（1200×630のプレビュー画像つき）
- CSV インポート（Gemini Decision 2 による列判定 + 手動修正・プレビュー、重複スキップ）
- 読み出し専用の共有リンク（アカウントメニューでつくる・作り直す・消す／外部ページの iframe に埋められる）
- パスキー専用ログイン（メール＋パスワードなし）
- 復旧用メールアドレス + ワンタイムコードによるアカウント復旧
- 確認付きログアウトと、アカウント・保存データの完全削除（物理削除）

## 技術構成

| 役割 | 使用技術 |
| --- | --- |
| フロントエンド | TypeScript（ビルドは esbuild）、バニラ DOM |
| サーバー | Hono + `@hono/node-server` |
| データベース | SQLite（Node組み込み `node:sqlite`、ファイルは1個） |
| 認証 | better-auth + `@better-auth/passkey` |
| メール送信 | Resend |
| CSV 列判定 | Google AI Studio Gemini Decision 2（Decisions API） |
| 運用形態 | 自宅サーバー（Coolify / Docker / Cloudflare Tunnel → Traefik） |

Cloudflare Workers と D1 は使わず、静的アセットと API は同じ Node コンテナが提供する。

## セットアップ

```powershell
npm install
Copy-Item .env.example .env
```

`.env` の値をリポジトリにコミットしない。テンプレに記載した項目は次のとおり。

- `APP_ORIGIN`: アプリの公開元オリジン。ローカルでは `http://localhost:8787`、本番は `https://medikan.mofh.dev`
- `BETTER_AUTH_SECRET`: 32文字以上のランダムなシークレット

- `RESEND_API_KEY`: 復旧メールを使う場合のみ
- `GEMINI_API_KEY`: CSVの列自動判定を使う場合のみ

`GEMINI_API_KEY` が未設定でも CSV インポート自体は使える（Gemini による列の自動判定は無効になり、手動で列を対応付ける）。

```powershell
# ビルドし、マイグレーションを適用して起動（http://localhost:8787）
npm run dev
```

ログイン画面の「アカウントの新規作成」から、表示名を入力してパスキーを登録すれば誰でも使える。登録に必要なコードはない。

> ローカルでは必ず `http://localhost:8787` を開くこと。`127.0.0.1` は WebAuthn の RP ID として無効なため、パスキー登録・ログインが失敗する。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run build` | フロントエンドとサーバーの型チェック後、`dist/` と `build/` を生成 |
| `npm run typecheck` | 型チェックのみ |
| `npm run dev` | ビルドして `.env` を読み込みながらローカル起動 |
| `npm start` | ビルド済みの `build/server.mjs` を起動 |
| `npm test` | ビルド後、一時 SQLite を使ったスモークテストを実行 |
| `npm run db:migrate` | 明示的にマイグレーションだけ適用（起動時にも自動適用される） |
| `npm run backup` | オンラインSQLiteバックアップを `BACKUP_DIR`（既定: `backups/`）へ作成 |

## ディレクトリ構成

```
index.html                    画面のマークアップ
embed.html                    読み出し専用共有ビューの画面
src/ts/main.ts                ボード UI・カード操作・CSV 入出力・認証/復旧フロー
src/ts/share.ts               共有ビュー側の実装（閲覧のみ・自動更新・列移動）
src/ts/auth-client.ts         better-auth クライアント
src/ts/api.ts                 API・認証・カード CRUD・CSV インポート・Gemini 列判定・復旧処理
src/ts/server.ts              Hono・静的配信・起動・マイグレーション実行
src/ts/db.ts                  node:sqlite ラッパー・トランザクション・移行管理
src/ts/migrate-cli.ts         マイグレーション単独CLI
scripts/backup.mjs            SQLiteのオンラインバックアップヘルパー
src/css/style.css             スタイル
public/                       そのまま配信する静的ファイル（favicon / OGP画像 / robots）
migrations/                   マイグレーションSQLと schema_migrations の追跡
tests/smoke.test.mjs          Nodeサーバーを起動するスモークテスト
docs/coolify-setup.md         自宅サーバーでの本番運用・デプロイ手順
Dockerfile                    Coolifyで使う軽量イメージビルド
```

## セキュリティ・公開設定

- パスキー専用認証（メール/パスワードは無効）。アカウント作成は登録コードなしで誰でも可能。
- 認証 API 以外の書き込み系 API は同一オリジンの `Origin` のみ許可。
- すべての API と状態の変わる応答に `Cache-Control: no-store` とセキュリティヘッダーを付与。
- 静的ファイルにも同じセキュリティヘッダーを付ける（favicon / OGP画像のみ短いキャッシュ）。
- 読み出し専用ページ `/embed/<リンク文字列>` に限って `frame-ancestors *` を使い、`X-Frame-Options` を付けない。それ以外の画面は今までの保護を維持する。共有ビューのページ自身は `noindex` のまま、埋め込み先のURLに依存しないOGP画像だけを使う。
- `/api/share/.../cards` は認証不要。リンク文字列を知る人だけに閲覧でき、そのボードの作品名とタグだけを返す（アカウント名・アイコン・他のボードは送らない）。作り直しや削除では、そのアカウントが過去に作った読み出し用リンクはすべて無効になる。
- `meta robots` で検索エンジンへのインデックスを拒否したまま、`robots.txt` はクロールを許可する。リンク埋め込みのカード生成にはページとOGP画像が必要になる。
- CSV の列判定はサーバー側から Gemini Decisions API を呼び出す。`GEMINI_API_KEY` はサーバー側だけで使い、クライアントへ返さない。このとき CSV の列見出しと先頭5行のサンプル（各セル先頭120文字）が Google へ送信される。
- 秘密情報は `.env` または Coolify の環境変数のみに置き、リポジトリへコミットしない。

## 本番デプロイ

自宅サーバーの Coolify に Docker アプリとして登録し、`/data` を永続化して `medikan.mofh.dev` に公開する。

手順・環境変数・バックアップ・リリース前チェックリストは [docs/coolify-setup.md](docs/coolify-setup.md) を参照。
