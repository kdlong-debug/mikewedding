# Vercel へのデプロイ手順

結婚式クイズアプリを Vercel にデプロイし、どこからでもアクセスできるようにします。

---

## 前提条件

- GitHub アカウント（ない場合は [github.com](https://github.com) で無料作成）
- Vercel アカウント（ない場合は [vercel.com](https://vercel.com) で無料作成）
- `.env.local` に Firebase の設定が完了していること

---

## Step 1: GitHub にプロジェクトをアップロード

### 1.1 GitHub でリポジトリを作成

1. [GitHub](https://github.com) にログイン
2. 右上の **＋** → **New repository**
3. Repository name: `wedding-quiz`（任意）
4. **Public** を選択
5. **Create repository** をクリック
6. 「Quick setup」の画面は閉じてOK（次のステップでコマンドを実行します）

### 1.2 ターミナルでプロジェクトをプッシュ

プロジェクトフォルダで以下を実行：

```bash
cd /Users/kudouharuki/cursor/wedding

# Git が初期化されていない場合
git init

# すべてのファイルをステージング
git add .

# 初回コミット
git commit -m "Initial commit: wedding quiz app"

# メインブランチの名前を確認（main または master）
git branch -M main

# GitHub のリポジトリをリモートに追加
# ※ YOUR_USERNAME を GitHub のユーザー名に、wedding-quiz をリポジトリ名に変更
git remote add origin https://github.com/YOUR_USERNAME/wedding-quiz.git

# プッシュ
git push -u origin main
```

**注意**: `YOUR_USERNAME` と `wedding-quiz` は、Step 1.1 で作成したリポジトリのURLに合わせて変更してください。

---

## Step 2: Vercel でプロジェクトをインポート

### 2.1 Vercel にログイン

1. [vercel.com](https://vercel.com) にアクセス
2. **Sign Up** または **Log In**
3. **Continue with GitHub** を選択し、GitHub アカウントで連携

### 2.2 プロジェクトをインポート

1. ダッシュボードで **Add New...** → **Project**
2. **Import Git Repository** で `wedding-quiz` を選択
3. **Import** をクリック

---

## Step 3: 環境変数を設定

**Configure Project** の画面で、**Environment Variables** を開きます。

`.env.local` の内容を以下の変数名で追加します：

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | （.env.local の値） |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | （.env.local の値） |

**入力方法**:
1. Name に変数名を入力
2. Value に `.env.local` からコピーした値を入力
3. **Add** をクリック
4. 7つすべて追加する

---

## Step 4: デプロイ実行

1. 環境変数を追加したら **Deploy** をクリック
2. ビルドが開始されます（1〜3分程度）
3. 完了すると **Congratulations!** と表示され、URL が発行されます

**発行されるURL例**: `https://wedding-quiz-xxx.vercel.app`

---

## Step 5: 動作確認

1. 発行されたURLをブラウザで開く
2. トップページが表示されることを確認
3. 開催者としてルーム作成 → 参加者として参加できるかテスト

---

## トラブルシューティング

### ビルドが失敗する

- ターミナルで `npm run build` を実行し、ローカルでビルドできるか確認
- エラーメッセージを確認し、不足しているパッケージがないか確認

### Firebase に接続できない

- 環境変数が正しく設定されているか確認
- Firebase コンソールで Realtime Database のセキュリティルールを確認（テストモードでOK）
- Vercel のダッシュボード → プロジェクト → Settings → Environment Variables で再入力

### デプロイ後にコードを変更した場合

- 変更をコミットして GitHub にプッシュすると、Vercel が自動で再デプロイします
  ```bash
  git add .
  git commit -m "Update: 変更内容"
  git push
  ```

---

## 結婚式当日の流れ

1. デプロイされたURLを参加者に共有（QRコードや短縮URLも便利）
2. 開催者はPCまたはスマホでURLを開き、ルーム作成
3. 参加者はスマホでURLを開き、ルームコードを入力して参加
4. Wi-Fi でもモバイルデータでもアクセス可能
