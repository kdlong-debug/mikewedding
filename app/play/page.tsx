"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getRoomIdByCode } from "@/lib/rooms";

export default function PlayPage() {
  const [roomCode, setRoomCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!code) return;

    setIsJoining(true);
    setError(null);
    try {
      const roomId = await getRoomIdByCode(code);
      if (roomId) {
        router.push(`/play/room/${roomId}`);
      } else {
        setError("ルームが見つかりません。コードを確認してください。");
      }
    } catch (err) {
      setError("接続に失敗しました。もう一度お試しください。");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
      <h1 className="text-2xl font-bold text-slate-800">参加者画面</h1>
      <p className="text-slate-600 mt-2 mb-6">ルームコードを入力して参加</p>
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <input
          type="text"
          value={roomCode}
          onChange={(e) => {
            setRoomCode(e.target.value.toUpperCase());
            setError(null);
          }}
          placeholder="例: ABC123"
          className="w-full px-4 py-3 border border-slate-300 rounded-lg text-center text-lg tracking-widest"
          maxLength={6}
        />
        {error && (
          <p className="text-red-600 text-sm mt-2">{error}</p>
        )}
        <button
          type="submit"
          disabled={isJoining}
          className="w-full mt-4 px-6 py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition disabled:opacity-50"
        >
          {isJoining ? "検索中..." : "参加する"}
        </button>
      </form>
      <Link href="/" className="mt-8 text-rose-600 hover:underline">
        ← トップに戻る
      </Link>
    </main>
  );
}
