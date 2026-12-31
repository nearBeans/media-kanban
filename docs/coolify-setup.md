# セルフホスト運用・デプロイ手順（自宅サーバー / Coolify）

## 1. 前提

- 自宅サーバーの Coolify にアプリとして登録できること
- `*.mofh.dev` が Cloudflare Tunnel を経由して Traefik に届いていること
  → `medikan.mofh.dev` のための新しいトンネル設定は不要
- Resend で送信元 `recovery@medikan.mofh.dev` が検証済みであること
- ローカルビルドと型チェック、テストが通ること

## 2. 起動に必要なもの

コンテナ起動時、次の順序で初期化する。

1. `DATABASE_PATH` で指した SQLite ファイルを開き、存在しなければ作成する
2. `MIGRATIONS_DIR`（既定値はイメージ内の `/app/migrations`）へ未適用のものだけを適用し、`schema_migrations` に記録する
3. `STATIC_DIR`（既定値はイメージ内の `/app/dist`）から静的ファイルを配信する
4. `/healthz` と API を待ち受ける

本番では `NODE_ENV=production` にしているため、`APP_ORIGIN` の明示設定が必須になる。

### 必須環境変数

| 変数 | 値 |
| --- | --- |
| `NODE_ENV` | `production` |
| `APP_ORIGIN` | `https://medikan.mofh.dev` |
| `BETTER_AUTH_SECRET` | 32文字以上のランダム値 |

ランダム値はリポジトリへコミットせず、次のような方法でその場で作る。

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### オプション

| 変数 | 用途 | 既定値 |
| --- | --- | --- |
| `RESEND_API_KEY` | 復旧メール送信 | 未設定（未設定なら復旧メールは使えない） |
| `GEMINI_API_KEY` | CSV の列判定 | 未設定（自動判定なしで手動マッピングのみ） |
| `RESEND_FROM_EMAIL` | 復旧メールの From | `Media Kanban <recovery@medikan.mofh.dev>` |
| `PORT` | コンテナ内部の待ち受けポート | Dockerfile では `8787` |
| `DATABASE_PATH` | SQLite ファイル | `/data/media-kanban.sqlite` |
| `MIGRATIONS_DIR` | マイグレーション SQL を置く場所 | `/app/migrations` |
| `STATIC_DIR` | ビルド済み静的ファイルの場所 | `/app/dist` |

秘密情報は Coolify の環境変数またはサーバー側のシークレット管理に置き、リポジトリにもチャットにも書かない。

## 3. ローカル開発

```powershell
npm install
npm run build
node --env-file-if-exists=.env build/server.mjs
```

`.env` に同じキーを入れてよいが、値をコミットしない。ローカルでパスキーを使う場合は必ず `http://localhost` を使う。`127.0.0.1` は WebAuthn の RP ID として使えない。

```dotenv
APP_ORIGIN=http://localhost:8787
NODE_ENV=development
BETTER_AUTH_SECRET=ランダム値
```

必要なら明示的にマイグレーションだけ実行できる（サーバー起動時も自動適用される）。

```powershell
npm run db:migrate
```

## 4. Coolify への登録

Dockerfile はマルチステージで、ビルド後に Node の本番依存だけを含む軽量なイメージを作る。

Coolify の設定で最低限指定する。

- **Git リポジトリ**: このプライベートリポジトリの `main`
- **ビルド方法**: Dockerfile（自動検出）
- **カスタムドメイン**: `medikan.mofh.dev`
- **永続ストレージ**: `/data`（SQLite 用）
- **公開ポート**: `8787`
- **ヘルスチェック**: `GET /healthz`

`NODE_ENV` をビルド時にも見えるようにしている場合、ビルド段では `development` に上書きして開発用依存を必ずインストールする。TypeScript と esbuild は開発依存でしか入らないため。Coolify の明示的な HTTP ヘルスチェックを使う場合はランタイム側に `curl` が必要なので、Dockerfile で入れている（Node スリムイメージには既定で無い）。

既存の Cloudflare Tunnel は `*.mofh.dev` を Traefik に送るだけなので、Traefik と Cloudflare で個別ルートを作る必要はない。Coolify のアプリ独自ドメインが有効になっていれば、既存のサーバーと同じ経路で `https://medikan.mofh.dev/` に到達する。

## 5. デプロイ後チェック

> 2026-12-31 に自宅サーバーへ初回デプロイし、続けて登録コード自体を廃止した。現在は `/healthz`、静的ファイル、未認証 API の 401、コードなしで作れること、`/api/setup-status` が無くなったことを本番で確認した。使わなくなった `INITIAL_SETUP_CODE` は環境変数から削除し、再起動後も影響がないことを確認済み。あわせて画面の文言とエラー表示を見直し、技術的な内部表現や生のエラー詳細を画面に出さないようにした。ローカルの仮想パスキーで、アカウント作成、カード操作、CSV 入出力、ログアウト後の再ログインまで確認済み。JS/CSS はビルド時に内容ハッシュ付き URL にして、更新直後に古いキャッシュが使われないようにした。実機パスキーでの本番アカウント作成はこれから。

```bash
curl -fsS https://medikan.mofh.dev/healthz
curl -I https://medikan.mofh.dev/
curl -I https://medikan.mofh.dev/api/cards
```

次を確認する。

- [x] `/healthz` が `{"ok":true}` を返す
- [x] `/` が 200、セキュリティヘッダー付きで表示される
- [x] 未認証の `/api/cards` が 401 を返す
- [x] 画面の HTML・JS に技術用語（Gemini / Decision 2 / API など）や生のエラー文言が出ない
- [ ] パスキーで新規登録・ログインができる
- [ ] カード作成・編集・移動・削除、表ビュー、CSV エクスポートが動く
- [ ] CSV インポートの手動マッピングが動く（`GEMINI_API_KEY` 設定時は列自動判定も確認）
- [ ] 復旧用メールアドレスの確認メールが届く
- [ ] パスキー紛失後にコード復旧で新しいパスキーを登録できる
- [x] 使わなくなった `INITIAL_SETUP_CODE` を Coolify の環境変数から削除し、再起動しても影響がないことを確認した

## 6. バックアップと復元

`.backup` は SQLite のオンラインバック機能を使うため、アプリを止めずにスナップショットを取れる。

```bash
node scripts/backup.mjs
```

既定ではプロジェクトルートの `backups/` に時刻付きファイルを作る。コンテナでは次を設定する。

```dotenv
DATABASE_PATH=/data/media-kanban.sqlite
BACKUP_DIR=/data/backups
```

Coolify の定期実行（またはサーバー側の予約タスク）で `node scripts/backup.mjs` を呼び、Syncthing で別マシンへ複製するのが現実的である。生きている SQLite ファイルや WAL をそのままコピーせず、必ずこの方法を使う。

復元はアプリを停止してから、`/data/media-kanban.sqlite` をバックアップファイルに置き換える。

## 7. データについて

- SQLite はローカルファイルのみで完結するため、別 DB サーバーはない
- データは永続ストレージ `/data` に残す
- イメージの再ビルドだけでデータは消えない
- 初回起動でテーブルと `schema_migrations` が作られる
- 同じファイルへ複数プロセスを書く場合は WAL と `busy_timeout` を使うが、当面は単一インスタンス運用

## 8. アカウント復旧の仕組み

- ログイン後、**復旧設定** でメールアドレスを入力し、確認メールのリンクから有効化する
- すべてのパスキーを失った場合、**アカウント復旧** で復旧用アドレスに送られたワンタイムコードを使い、新しいパスキーを登録する
- コードは20分有効・単一利用、DBにはソルト付きハッシュだけ保存
- メール送信は1アドレスあたり1分に1通、1日5通まで
- 復旧完了時に既存の全セッションと旧パスキーを無効化する
- パスキー登録が中断された場合、コードは最大10分予約され、その後再試行できる
- **アカウント削除** は確認チェック必須のうえ、アカウントと保存データ（作品・タグ・復旧用メール情報・アイコン画像・パスキー・セッション等）を物理削除する。復元はできない
