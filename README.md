# PicScore

PicScore は、写真をアップロードするだけで AI が「写真偏差値」をユーモアと分析の両方で評価する、スマホファーストの Web アプリです。

## 概要

- React + TypeScript + Vite で構築
- スマホからはカメラ起動、PCではファイル選択
- Gemini API を利用して画像内容を分析し、写真の魅力を総評・4観点で評価
- Render へそのままデプロイできるサーバー付き構成

## ディレクトリ構成

```text
src/
  services/
  utils/
  App.tsx
server/
```

## セットアップ

```bash
npm install
```

## npm scripts

```bash
npm run dev          # Vite 開発サーバー
npm run dev:server   # Express API サーバー
npm run build        # 本番ビルド
npm run preview      # Vite プレビュー
npm test             # Vitest テスト
npm start            # 本番用サーバー起動
```

## ローカル実行

1. プロジェクト直下に `.env` を作成します。

```env
GEMINI_API_KEY=your_api_key_here
PORT=3001
```

2. 開発サーバーを起動します。

```bash
npm run dev
```

Vite の開発サーバーから `/api/analyze` へ転送され、Express サーバーが Gemini API を呼び出します。

## Render へのデプロイ手順

1. GitHub にこのリポジトリを push します。
2. Render で New Web Service を作成します。
3. GitHub リポジトリを接続します。
4. Build Command を次のように設定します。

```bash
npm install && npm run build
```

5. Start Command を次のように設定します。

```bash
npm start
```

6. Environment Variables で次を設定します。

```text
GEMINI_API_KEY=your_api_key_here
PORT=10000
```

Render のポートは自動で割り当てられるため、`PORT` は基本的に Render 側で設定した値を使います。必要に応じて `BASIC_AUTH_USERNAME` / `BASIC_AUTH_PASSWORD` も追加してください。

## Basic 認証設定方法

Render では、Express 側で Basic 認証を有効にできます。

### 1. Render の環境変数を設定する

Render の Web Service の Environment で、以下を追加します。

```text
BASIC_AUTH_USERNAME=picscore
BASIC_AUTH_PASSWORD=your-strong-password
```

### 2. アプリを再デプロイする

環境変数を設定したら、Render で再デプロイします。

### 3. ブラウザで確認する

サイトにアクセスすると、ブラウザの認証ダイアログが表示されます。ここで `BASIC_AUTH_USERNAME` / `BASIC_AUTH_PASSWORD` を入力すると、アプリに入れます。

## ビルド方法

```bash
npm run build
```

## トラブルシューティング

- Gemini API が 500 エラーを返す場合: `.env` の `GEMINI_API_KEY` を確認してください。
- 画像が読み込めない場合: ファイルサイズが大きすぎないか確認してください。
- ローカルで API が動かない場合: `npm run dev:server` を別ターミナルで起動してください。
