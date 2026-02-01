"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createRoom } from "@/lib/rooms";
import type { GameMode } from "@/types/quiz";

export default function HostPage() {
  const [mode, setMode] = useState<GameMode>("individual");
  const [timerSeconds, setTimerSeconds] = useState(10);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError(null);
    try {
      const { roomId } = await createRoom(mode, timerSeconds);
      router.push(`/host/room/${roomId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ルームの作成に失敗しました");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
      <h1 className="text-2xl font-bold text-slate-800">開催者画面</h1>
      <p className="text-slate-600 mt-2 mb-6">ルームを作成してクイズを開催します</p>

      <form onSubmit={handleCreateRoom} className="w-full max-w-sm space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            ゲームモード
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="mode"
                value="individual"
                checked={mode === "individual"}
                onChange={() => setMode("individual")}
                className="text-rose-500"
              />
              個人戦
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="mode"
                value="group"
                checked={mode === "group"}
                onChange={() => setMode("group")}
                className="text-rose-500"
              />
              グループ戦
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            制限時間（秒）
          </label>
          <input
            type="number"
            min={5}
            max={60}
            value={timerSeconds}
            onChange={(e) => setTimerSeconds(Number(e.target.value))}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        {error && (
          <p className="text-red-600 text-sm">{error}</p>
        )}

        <button
          type="submit"
          disabled={isCreating}
          className="w-full px-6 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isCreating ? "作成中..." : "ルームを作成"}
        </button>
      </form>

      <Link href="/" className="mt-8 text-rose-600 hover:underline">
        ← トップに戻る
      </Link>
    </main>
  );
}
