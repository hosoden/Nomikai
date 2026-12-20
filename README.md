# NOMISCORE

NOMISCORE は、会社の忘年会写真を AI が真面目な撮影評価と宴会ならではのおふざけの両方で採点する、スマホファーストの Web アプリです。

## 概要

- React + TypeScript + Vite で構築
- スマホからはカメラ起動、PCではファイル選択
- Gemini API を利用して画像内容を分析し、写真の魅力を総評・4観点（真面目な観点2つ、おふざけ観点2つ）で評価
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
npm ci --include=dev && npm run build
```

`node_modules` は Git に含めず、ロックファイルに基づいて Render 上で依存関係を再現します。ビルドには TypeScript と Vite が必要なため、Render の Build Command にも上記を設定してください。

5. Start Command を次のように設定します。

```bash
npm start
```

6. Environment Variables で次を設定します。

```text
GEMINI_API_KEY=your_api_key_here
PORT=10000
```

Render のポートは自動で割り当てられるため、`PORT` は基本的に Render 側で設定した値を使います。Basic 認証は実装していません。通常時は Render のダッシュボードでサービスを一時停止し、忘年会当日に再開してください。`GEMINI_API_KEY` は Render の Environment Variables に登録してください。

## ビルド方法

```bash
npm run build
```

## トラブルシューティング

- Gemini API がエラーを返す場合: `.env` または Render の `GEMINI_API_KEY` と、Render のログに記録された Gemini API のエラー内容を確認してください。
- 画像が読み込めない場合: ファイルサイズが大きすぎないか確認してください。
- ローカルで API が動かない場合: `npm run dev:server` を別ターミナルで起動してください。
