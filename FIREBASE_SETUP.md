# Firebase セットアップ手順

Phase 1 の Step 2〜3 で実施する内容です。

---

## Step 2: Firebase プロジェクトの作成

### 2.1 Firebase コンソールにアクセス

1. ブラウザで [Firebase Console](https://console.firebase.google.com/) を開く
2. Google アカウントでログイン
3. **「プロジェクトを追加」** をクリック

### 2.2 プロジェクトを作成

1. **プロジェクト名**: `wedding-quiz` など任意の名前を入力
2. **Google アナリティクス**: オフのままでOK（必要に応じてオン可）
3. **プロジェクトの作成** をクリック
4. 作成完了まで数十秒待つ

### 2.3 Realtime Database を有効化

1. 左メニュー **「ビルド」** → **「Realtime Database」** をクリック
2. **「データベースを作成」** をクリック
3. **ロケーション**: `asia-northeast1`（東京）を選択（推奨）
4. **セキュリティルール**: 最初は **「テストモードで開始」** を選択
   - ※ 本番運用時は適切なルールに変更が必要です
5. **「有効にする」** をクリック

### 2.4 データベースURLを確認

Realtime Database の画面で、データベースのURLをメモしておいてください。

例: `https://wedding-quiz-xxxxx-default-rtdb.asia-northeast1.firebasedatabase.app`

---

## Step 3: アプリに Firebase を接続

### 3.1 Web アプリを登録

1. Firebase コンソールの **プロジェクトの概要** で、歯車アイコン → **「プロジェクトの設定」** をクリック
2. **「一般」** タブで下にスクロール
3. **「マイアプリ」** セクションで **`</>`（ウェブ）** アイコンをクリック
4. **アプリのニックネーム**: `wedding-quiz-web` など任意
5. **Firebase Hosting**: チェック不要（Vercel を使用するため）
6. **「アプリを登録」** をクリック
7. 表示される `firebaseConfig` の値をメモする

### 3.2 環境変数を設定

1. プロジェクト直下の `.env.example` を `.env.local` にコピー
   ```bash
   cp .env.example .env.local
   ```

2. `.env.local` を開き、Firebase の設定値を入力
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=wedding-quiz-xxxxx.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://wedding-quiz-xxxxx-default-rtdb.asia-northeast1.firebasedatabase.app
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=wedding-quiz-xxxxx
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=wedding-quiz-xxxxx.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
   ```

3. `.env.local` は **git にコミットしない**（`.gitignore` に含まれています）

### 3.3 接続確認

次のコマンドで開発サーバーを起動し、エラーが出なければ接続成功です。

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いて動作を確認してください。

---

## トラブルシューティング

| 現象 | 確認事項 |
|------|----------|
| `NEXT_PUBLIC_FIREBASE_DATABASE_URL is undefined` | `.env.local` がプロジェクト直下にあるか、変数名が正しいか確認 |
| Realtime Database に接続できない | Firebase コンソールで Realtime Database が有効か確認 |
| セキュリティエラー / 参加に失敗 | Realtime Database のルールがテストモードになっているか確認。ルールの有効期限（30日）が切れていないか確認 |
| 参加に失敗する | ブラウザの開発者ツール（F12）→ コンソールタブでエラー内容を確認。`permission_denied` の場合はセキュリティルールを修正 |

---

## 次のステップ

Phase 1 が完了したら、**Phase 2: 設計と基盤** に進みます。
