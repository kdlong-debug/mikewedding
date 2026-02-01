"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  subscribeToRoom,
  addQuestion,
  updateRoomState,
  updateScoresFromAnswers,
  getCorrectAnswersBySpeed,
} from "@/lib/rooms";
import Timer from "@/components/Timer";
import type { Room, Question } from "@/types/quiz";

function SpeedRanking({
  room,
  questionIndex,
  correctIndex,
}: {
  room: Room;
  questionIndex: number;
  correctIndex: number;
}) {
  const ranked = getCorrectAnswersBySpeed(room, questionIndex, correctIndex);
  if (ranked.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-4 text-center">
        正解者はいませんでした
      </p>
    );
  }
  const points = [30, 20, 10, 5];
  return (
    <div className="bg-amber-50 rounded-lg p-4 mb-4">
      <h3 className="font-bold text-slate-800 mb-2">🏆 正解者ランキング（速さ順）</h3>
      <ol className="space-y-1">
        {ranked.map((answer, i) => (
          <li key={answer.participantId} className="flex justify-between text-sm">
            <span>
              {i + 1}位: {room.mode === "group" && answer.teamName
                ? `${answer.teamName} - ${answer.participantName}`
                : answer.participantName}
            </span>
            <span className="font-bold text-amber-600">
              +{points[Math.min(i, points.length - 1)]}pt
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HostRoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  const [room, setRoom] = useState<Room | null>(null);
  const [questionForm, setQuestionForm] = useState({
    text: "",
    choice0: "",
    choice1: "",
    choice2: "",
    choice3: "",
    correctIndex: 0,
  });

  useEffect(() => {
    const unsubscribe = subscribeToRoom(roomId, setRoom);
    return unsubscribe;
  }, [roomId]);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !questionForm.text ||
      !questionForm.choice0 ||
      !questionForm.choice1 ||
      !questionForm.choice2 ||
      !questionForm.choice3
    ) {
      alert("すべての項目を入力してください");
      return;
    }
    await addQuestion(roomId, {
      text: questionForm.text,
      choices: [
        questionForm.choice0,
        questionForm.choice1,
        questionForm.choice2,
        questionForm.choice3,
      ],
      correctIndex: questionForm.correctIndex,
    });
    setQuestionForm({
      text: "",
      choice0: "",
      choice1: "",
      choice2: "",
      choice3: "",
      correctIndex: 0,
    });
  };

  const handleStartGame = async () => {
    await updateRoomState(roomId, {
      status: "question",
      currentQuestionIndex: 0,
      questionStartTime: Date.now(),
    });
  };

  const handleRevealAnswer = async () => {
    if (room && currentQuestion !== undefined) {
      await updateScoresFromAnswers(
        roomId,
        room,
        room.currentQuestionIndex,
        currentQuestion.correctIndex
      );
    }
    await updateRoomState(roomId, { status: "answer" });
  };

  const handleNextQuestion = async () => {
    const questionOrder = room?.questionOrder ?? [];
    const orderIds = Array.isArray(questionOrder)
      ? questionOrder
      : questionOrder
        ? Object.values(questionOrder)
        : [];
    const nextIndex = (room?.currentQuestionIndex ?? 0) + 1;
    if (nextIndex >= orderIds.length) {
      await updateRoomState(roomId, { status: "finished" });
    } else {
      await updateRoomState(roomId, {
        status: "question",
        currentQuestionIndex: nextIndex,
        questionStartTime: Date.now(),
      });
    }
  };

  const handleBackToWaiting = async () => {
    await updateRoomState(roomId, {
      status: "waiting",
      currentQuestionIndex: 0,
    });
  };

  const handleAddSampleQuestions = async () => {
    const samples = [
      {
        text: "新郎と新婦の出会いはどこですか？",
        choices: ["学校", "職場", "合コン", "紹介"] as const,
        correctIndex: 1,
      },
      {
        text: "新郎の好きな食べ物は？",
        choices: ["寿司", "ラーメン", "カレー", "ピザ"] as const,
        correctIndex: 0,
      },
      {
        text: "新婦の好きな花は？",
        choices: ["バラ", "ひまわり", "チューリップ", "桜"] as const,
        correctIndex: 2,
      },
    ];
    for (const q of samples) {
      await addQuestion(roomId, q);
    }
  };

  if (!room) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-100">
        <p className="text-slate-600">読み込み中...</p>
        <Link href="/host" className="mt-4 text-rose-600 hover:underline">
          ← 開催者トップに戻る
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
  const participantCount = Object.keys(room.participants ?? {}).length;

  const choicesArray = (q: Question): string[] =>
    Array.isArray(q.choices) ? q.choices : Object.values(q.choices ?? {});

  return (
    <main className="min-h-screen p-4 bg-slate-100">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-slate-800">ルーム管理</h1>
          <Link href="/host" className="text-rose-600 hover:underline text-sm">
            ← トップに戻る
          </Link>
        </div>

        {/* ルームコード表示 */}
        <div className="bg-white rounded-lg p-4 mb-6 shadow">
          <p className="text-sm text-slate-600">参加者にこのコードを伝えてください</p>
          <p className="text-3xl font-bold tracking-widest text-rose-600 mt-1">
            {room.roomCode}
          </p>
          <p className="text-sm text-slate-500 mt-2">
            参加者: {participantCount}名
          </p>
        </div>

        {room.status === "waiting" && (
          <>
            {/* 問題追加フォーム */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow">
              <h2 className="font-bold text-slate-800 mb-4">問題を追加</h2>
              <form onSubmit={handleAddQuestion} className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">問題文</label>
                  <input
                    type="text"
                    value={questionForm.text}
                    onChange={(e) =>
                      setQuestionForm((f) => ({ ...f, text: e.target.value }))
                    }
                    placeholder="例: 新郎と新婦の出会いはどこ？"
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <span className="text-sm w-6">{(i + 1)}.</span>
                    <input
                      type="text"
                      value={questionForm[`choice${i}` as keyof typeof questionForm]}
                      onChange={(e) =>
                        setQuestionForm((f) => ({
                          ...f,
                          [`choice${i}`]: e.target.value,
                        }))
                      }
                      placeholder={`選択肢${i + 1}`}
                      className="flex-1 px-3 py-2 border rounded-lg"
                    />
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="radio"
                        name="correct"
                        checked={questionForm.correctIndex === i}
                        onChange={() =>
                          setQuestionForm((f) => ({ ...f, correctIndex: i }))
                        }
                      />
                      正解
                    </label>
                  </div>
                ))}
                <button
                  type="submit"
                  className="w-full py-2 bg-slate-200 rounded-lg hover:bg-slate-300 transition"
                >
                  問題を追加
                </button>
                <button
                  type="button"
                  onClick={handleAddSampleQuestions}
                  className="w-full py-2 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200 transition mt-2"
                >
                  サンプル問題を追加（3問）
                </button>
              </form>
            </div>

            {/* 問題一覧 */}
            {questions.length > 0 && (
              <div className="bg-white rounded-lg p-4 mb-6 shadow">
                <h2 className="font-bold text-slate-800 mb-3">
                  問題一覧 ({questions.length}問)
                </h2>
                <ul className="space-y-2">
                  {questions.map((q, i) => (
                    <li key={q.id} className="text-sm text-slate-700">
                      {i + 1}. {q.text}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handleStartGame}
                  className="mt-4 w-full py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
                >
                  ゲームを開始
                </button>
              </div>
            )}

            {questions.length === 0 && (
              <p className="text-slate-500 text-center py-8">
                問題を1問以上追加してからゲームを開始してください
              </p>
            )}
          </>
        )}

        {(room.status === "question" || room.status === "answer") &&
          currentQuestion !== undefined && (
            <div className="bg-white rounded-lg p-6 shadow">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-slate-500">
                  問題 {room.currentQuestionIndex + 1} / {questions.length}
                </p>
                {room.status === "question" && room.questionStartTime && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-600">残り</span>
                    <Timer
                      startTime={room.questionStartTime}
                      durationSeconds={room.timerSeconds}
                      size="sm"
                    />
                    <span className="text-sm text-slate-600">秒</span>
                  </div>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                {currentQuestion.text}
              </h2>
              <div className="space-y-2 mb-6">
                {choicesArray(currentQuestion).map((choice, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border ${
                      room.status === "answer" && i === currentQuestion.correctIndex
                        ? "border-green-500 bg-green-50"
                        : "border-slate-200"
                    }`}
                  >
                    {i + 1}. {choice}
                    {room.status === "answer" &&
                  i === currentQuestion.correctIndex && (
                    <span className="ml-2 text-green-600 font-bold">○ 正解</span>
                  )}
                  </div>
                ))}
              </div>
              {room.status === "answer" && (
                <SpeedRanking
                  room={room}
                  questionIndex={room.currentQuestionIndex}
                  correctIndex={currentQuestion.correctIndex}
                />
              )}
              <div className="flex gap-3 mt-6">
                {room.status === "question" && (
                  <button
                    onClick={handleRevealAnswer}
                    className="flex-1 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition"
                  >
                    答えを発表
                  </button>
                )}
                {room.status === "answer" && (
                  <button
                    onClick={handleNextQuestion}
                    className="flex-1 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
                  >
                    {room.currentQuestionIndex + 1 >= questions.length
                      ? "結果を見る"
                      : "次の問題"}
                  </button>
                )}
                <button
                  onClick={handleBackToWaiting}
                  className="py-3 px-4 bg-slate-200 rounded-lg hover:bg-slate-300 transition text-sm"
                >
                  待機に戻る
                </button>
              </div>
            </div>
          )}

        {room.status === "finished" && (
          <div className="bg-white rounded-lg p-6 shadow">
            <h2 className="text-xl font-bold text-slate-800 mb-4">🏆 最終結果</h2>
            <div className="mb-6">
              {(() => {
                const participants = Object.values(room.participants ?? {});
                const ranked = [...participants].sort(
                  (a, b) => (b.score ?? 0) - (a.score ?? 0)
                );
                return (
                  <ol className="space-y-2">
                    {ranked.map((p, i) => (
                      <li
                        key={p.id}
                        className={`flex justify-between p-3 rounded-lg ${
                          i === 0 ? "bg-amber-50 font-bold" : "bg-slate-50"
                        }`}
                      >
                        <span>
                          {i + 1}位:{" "}
                          {room.mode === "group" && p.teamName
                            ? `${p.teamName} - ${p.name}`
                            : p.name}
                        </span>
                        <span className="font-bold text-rose-600">
                          {p.score ?? 0}pt
                        </span>
                      </li>
                    ))}
                  </ol>
                );
              })()}
            </div>
            <button
              onClick={handleBackToWaiting}
              className="w-full py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition"
            >
              待機画面に戻る
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
