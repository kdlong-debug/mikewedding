"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { subscribeToRoom, joinRoom, submitAnswer } from "@/lib/rooms";
import Timer from "@/components/Timer";
import type { Room, Question } from "@/types/quiz";

export default function PlayRoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const [room, setRoom] = useState<Room | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [joinForm, setJoinForm] = useState({ name: "", teamName: "" });
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [loadTimeout, setLoadTimeout] = useState(false);

  useEffect(() => {
    setLoadTimeout(false);
    const unsubscribe = subscribeToRoom(roomId, setRoom);
    const timer = setTimeout(() => setLoadTimeout(true), 15000);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [roomId]);

  // リロード時に参加者IDを復元
  useEffect(() => {
    if (participantId || !room?.participants) return;
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem(`quiz_participant_${roomId}`);
      if (saved && room.participants[saved]) {
        setParticipantId(saved);
      }
    }
  }, [roomId, room?.participants, participantId]);

  // 参加済み - 参加者IDを保存（リロード時の復元用）
  useEffect(() => {
    if (participantId && typeof localStorage !== "undefined") {
      localStorage.setItem(`quiz_participant_${roomId}`, participantId);
    }
  }, [participantId, roomId]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = joinForm.name.trim();
    if (!name) {
      setJoinError("名前を入力してください");
      return;
    }
    setIsJoining(true);
    setJoinError(null);
    try {
      const id = await joinRoom(roomId, {
        name,
        teamName:
          room?.mode === "group" && joinForm.teamName.trim()
            ? joinForm.teamName.trim()
            : undefined,
      });
      setParticipantId(id);
    } catch (err) {
      console.error("参加エラー:", err);
      const message =
        err instanceof Error ? err.message : "参加に失敗しました。";
      setJoinError(
        message.includes("Room not found")
          ? "ルームが見つかりません。コードを確認してください。"
          : "参加に失敗しました。もう一度お試しください。"
      );
    } finally {
      setIsJoining(false);
    }
  };

  if (!room) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
        <p className="text-slate-600 mb-4">
          {loadTimeout ? "接続がタイムアウトしました" : "読み込み中..."}
        </p>
        {loadTimeout && (
          <div className="max-w-sm text-sm text-slate-600 mb-6 p-4 bg-amber-50 rounded-lg">
            <p className="font-bold mb-2">確認してください：</p>
            <ul className="list-disc list-inside space-y-1">
              <li>スマホのWi-Fiにインターネット接続がありますか？</li>
              <li>PCと同じWi-Fiに接続していますか？</li>
              <li>PCで npm run dev:network で起動していますか？</li>
            </ul>
          </div>
        )}
        <Link href="/play" className="text-rose-600 hover:underline">
          ← 参加者トップに戻る
        </Link>
        <Link href="/test" className="mt-4 text-sm text-slate-500 hover:underline">
          接続テストページを開く
        </Link>
      </main>
    );
  }

  // 参加していない場合は参加フォームを表示
  if (!participantId) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
        <div className="w-full max-w-sm">
          <h1 className="text-xl font-bold text-slate-800 text-center mb-2">
            ルームに参加
          </h1>
          <p className="text-slate-600 text-center mb-6 text-sm">
            コード: {room.roomCode}
          </p>
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                ニックネーム
              </label>
              <input
                type="text"
                value={joinForm.name}
                onChange={(e) => {
                  setJoinForm((f) => ({ ...f, name: e.target.value }));
                  setJoinError(null);
                }}
                placeholder="例: 田中太郎"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg"
                maxLength={20}
              />
            </div>
            {room.mode === "group" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  チーム名（任意）
                </label>
                <input
                  type="text"
                  value={joinForm.teamName}
                  onChange={(e) =>
                    setJoinForm((f) => ({ ...f, teamName: e.target.value }))
                  }
                  placeholder="例: チームA"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg"
                  maxLength={20}
                />
              </div>
            )}
            {joinError && (
              <p className="text-red-600 text-sm">{joinError}</p>
            )}
            <button
              type="submit"
              disabled={isJoining}
              className="w-full py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition disabled:opacity-50"
            >
              {isJoining ? "参加中..." : "参加する"}
            </button>
          </form>
        </div>
        <Link href="/play" className="mt-8 text-rose-600 hover:underline text-sm">
          ← 参加者トップに戻る
        </Link>
      </main>
    );
  }

  const questionOrder = room.questionOrder;
  const questionIds = Array.isArray(questionOrder)
    ? questionOrder
    : questionOrder
      ? Object.values(questionOrder)
      : [];
  const questions = questionIds
    .map((id) => room.questions?.[id])
    .filter(Boolean) as Question[];
  const currentQuestion = questions[room.currentQuestionIndex];

  const answers = room.answers ?? {};
  const myAnswerKey = `${participantId}_${room.currentQuestionIndex}`;
  const myAnswer = answers[myAnswerKey];

  const choicesArray = (q: Question): string[] =>
    Array.isArray(q.choices) ? q.choices : Object.values(q.choices ?? {});

  // 待機中
  if (room.status === "waiting") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
        <h1 className="text-xl font-bold text-slate-800 mb-2">参加完了！</h1>
        <p className="text-slate-600 text-center">
          まもなく始まります
          <br />
          画面をお待ちください
        </p>
        <div className="mt-8 w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        <Link href="/play" className="mt-8 text-rose-600 hover:underline text-sm">
          ← 退出する
        </Link>
      </main>
    );
  }

  // 問題表示中
  if (room.status === "question" && currentQuestion) {
    const participants = room.participants ?? {};
    const participantsObj =
      typeof participants === "object" && !Array.isArray(participants)
        ? participants
        : {};
    const participant =
      participantsObj[participantId] ??
      Object.values(participantsObj).find(
        (p: { id?: string }) => p?.id === participantId
      );
    const participantName = participant?.name ?? "";
    const participantTeam = participant?.teamName;

    const choices = choicesArray(currentQuestion);
    const hasAnswered = !!myAnswer;

    const handleSelectAnswer = async (chosenIndex: number) => {
      if (hasAnswered || isSubmitting) return;
      if (!participantName) {
        alert("参加情報を読み込み中です。しばらく待ってからお試しください。");
        return;
      }
      setIsSubmitting(true);
      setJoinError(null);
      try {
        await submitAnswer(
          roomId,
          participantId,
          participantName,
          participantTeam,
          room.currentQuestionIndex,
          chosenIndex,
          Number(currentQuestion.correctIndex)
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        console.error("解答エラー:", err);
        if (msg !== "Already answered") {
          setJoinError(
            msg.includes("permission")
              ? "解答の送信に失敗しました。接続を確認してください。"
              : "解答の送信に失敗しました。もう一度お試しください。"
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <main className="min-h-screen p-4 bg-slate-100 flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm text-slate-500">
            問題 {room.currentQuestionIndex + 1} / {questions.length}
          </p>
          {room.questionStartTime && (
            <div className="flex items-center gap-1">
              <Timer
                startTime={room.questionStartTime}
                durationSeconds={room.timerSeconds}
                size="sm"
              />
              <span className="text-sm text-slate-600">秒</span>
            </div>
          )}
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-6 text-center flex-1">
          {currentQuestion.text}
        </h2>
        {joinError && (
          <p className="text-red-600 text-sm mb-4 text-center">{joinError}</p>
        )}
        <div className="space-y-3">
          {choices.map((choice, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSelectAnswer(i)}
              disabled={hasAnswered || isSubmitting}
              style={{ touchAction: "manipulation" }}
              className={`w-full p-4 rounded-lg border-2 text-center font-medium transition ${
                hasAnswered && myAnswer?.chosenIndex === i
                  ? "border-rose-500 bg-rose-50 text-rose-800"
                  : hasAnswered
                    ? "border-slate-200 bg-slate-50 text-slate-500 cursor-default"
                    : "border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:bg-rose-50 active:scale-[0.98] cursor-pointer"
              }`}
            >
              {i + 1}. {choice}
              {hasAnswered && myAnswer?.chosenIndex === i && (
                <span className="ml-2 text-rose-600">✓ 回答済み</span>
              )}
            </button>
          ))}
        </div>
        <Link href="/play" className="mt-6 text-rose-600 hover:underline text-sm text-center">
          退出する
        </Link>
      </main>
    );
  }

  // 答え発表中
  if (room.status === "answer" && currentQuestion) {
    const choices = choicesArray(currentQuestion);
    const ranked = Object.values(room.answers ?? {})
      .filter(
        (a) =>
          a.questionIndex === room.currentQuestionIndex &&
          a.chosenIndex === currentQuestion.correctIndex
      )
      .sort((a, b) => a.timestamp - b.timestamp);
    const myRank =
      myAnswer?.isCorrect
        ? ranked.findIndex((a) => a.participantId === participantId) + 1
        : 0;

    return (
      <main className="min-h-screen p-4 bg-slate-100 flex flex-col">
        <p className="text-sm text-slate-500 text-center mb-2">正解発表</p>
        <h2 className="text-lg font-bold text-slate-800 mb-4 text-center">
          {currentQuestion.text}
        </h2>
        {myAnswer && (
          <div
            className={`mb-4 p-3 rounded-lg text-center font-bold ${
              myAnswer.isCorrect
                ? "bg-green-100 text-green-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            {myAnswer.isCorrect ? (
              <>✓ 正解！ {myRank > 0 && `${myRank}位で正解`}</>
            ) : (
              <>✗ 不正解</>
            )}
          </div>
        )}
        <div className="space-y-3 flex-1">
          {choices.map((choice, i) => (
            <div
              key={i}
              className={`p-4 rounded-lg border-2 text-center font-medium ${
                i === currentQuestion.correctIndex
                  ? "bg-green-100 border-green-500 text-green-800"
                  : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              {i + 1}. {choice}
              {i === currentQuestion.correctIndex && (
                <span className="ml-2 text-green-600">○ 正解</span>
              )}
            </div>
          ))}
        </div>
        <p className="text-center text-slate-500 text-sm mt-6">
          次の問題をお待ちください
        </p>
      </main>
    );
  }

  // results / finished
  const participants = Object.values(room.participants ?? {});
  const ranked = [...participants].sort(
    (a, b) => (b.score ?? 0) - (a.score ?? 0)
  );
  const myParticipant = room.participants?.[participantId];
  const myRank = myParticipant
    ? ranked.findIndex((p) => p.id === participantId) + 1
    : 0;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
      <h1 className="text-xl font-bold text-slate-800 mb-4">
        {room.status === "finished" ? "お疲れ様でした！" : "結果発表"}
      </h1>
      {myParticipant && (
        <div className="bg-rose-50 rounded-lg p-4 mb-6 w-full max-w-sm text-center">
          <p className="text-slate-600 text-sm">あなたの結果</p>
          <p className="text-2xl font-bold text-rose-600">
            {myRank}位 / {participants.length}人中
          </p>
          <p className="text-xl font-bold text-slate-800 mt-1">
            {myParticipant.score ?? 0}pt
          </p>
        </div>
      )}
      <div className="w-full max-w-sm mb-6">
        <p className="text-sm text-slate-600 mb-2">総合ランキング</p>
        <ol className="space-y-1">
          {ranked.slice(0, 5).map((p, i) => (
            <li
              key={p.id}
              className={`flex justify-between p-2 rounded ${
                p.id === participantId ? "bg-rose-100 font-bold" : "bg-white"
              }`}
            >
              <span>
                {i + 1}位:{" "}
                {room.mode === "group" && p.teamName
                  ? `${p.teamName} - ${p.name}`
                  : p.name}
              </span>
              <span className="font-bold">{p.score ?? 0}pt</span>
            </li>
          ))}
        </ol>
      </div>
      <Link href="/play" className="text-rose-600 hover:underline">
        ← 退出する
      </Link>
    </main>
  );
}
