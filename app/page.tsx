export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-rose-50 to-pink-100">
      <h1 className="text-3xl font-bold text-rose-800 mb-4">
        結婚式2次会 クイズ
      </h1>
      <p className="text-gray-600 mb-8">新郎新婦クイズで盛り上がろう！</p>
      <div className="flex gap-4">
        <a
          href="/host"
          className="px-6 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
        >
          開催者
        </a>
        <a
          href="/play"
          className="px-6 py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition"
        >
          参加者
        </a>
      </div>
      <a
        href="/test"
        className="mt-6 text-sm text-gray-500 hover:underline"
      >
        接続テスト（スマホからのアクセス確認用）
      </a>
    </main>
  );
}
