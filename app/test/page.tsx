/**
 * 接続テスト用ページ（Firebaseを使用しない）
 * スマホでこのページが表示されれば、PCへの接続は成功しています
 */
export default function TestPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-green-50">
      <p className="text-4xl mb-4">✅</p>
      <h1 className="text-2xl font-bold text-green-800 mb-2">接続成功！</h1>
      <p className="text-green-700 text-center">
        このページが表示されていれば、
        <br />
        スマホからPCへの接続は問題ありません。
      </p>
      <a
        href="/"
        className="mt-8 px-6 py-3 bg-green-500 text-white rounded-lg"
      >
        トップに戻る
      </a>
    </main>
  );
}
