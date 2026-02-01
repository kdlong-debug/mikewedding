"use client";

import {
  ref,
  set,
  get,
  onValue,
  push,
  update,
  Unsubscribe,
} from "firebase/database";
import { db } from "./firebase";
import type {
  Room,
  Question,
  Participant,
  Answer,
  GameMode,
} from "@/types/quiz";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 紛らわしい文字を除外

/** 6桁のルームコードを生成 */
function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

/** ルームを作成し、roomId と roomCode を返す */
export async function createRoom(
  mode: GameMode = "individual",
  timerSeconds: number = 10
): Promise<{ roomId: string; roomCode: string }> {
  const roomsRef = ref(db, "rooms");
  const newRoomRef = push(roomsRef);
  const roomId = newRoomRef.key!;

  let roomCode = generateRoomCode();
  let exists = true;
  let attempts = 0;
  while (exists && attempts < 10) {
    const codeRef = ref(db, `roomCodes/${roomCode}`);
    const snapshot = await get(codeRef);
    exists = snapshot.exists();
    if (exists) {
      roomCode = generateRoomCode();
      attempts++;
    }
  }

  const room: Omit<Room, "answers"> & { answers?: Record<string, never> } = {
    roomCode,
    mode,
    status: "waiting",
    currentQuestionIndex: 0,
    timerSeconds,
    questions: {},
    questionOrder: [],
    participants: {},
    answers: {},
    createdAt: Date.now(),
  };

  await set(newRoomRef, room);
  await set(ref(db, `roomCodes/${roomCode}`), roomId);

  return { roomId, roomCode };
}

/** ルームコードから roomId を取得 */
export async function getRoomIdByCode(roomCode: string): Promise<string | null> {
  const codeRef = ref(db, `roomCodes/${roomCode.toUpperCase()}`);
  const snapshot = await get(codeRef);
  return snapshot.exists() ? snapshot.val() : null;
}

/** ルームデータを取得（1回限り） */
export async function getRoom(roomId: string): Promise<Room | null> {
  const roomRef = ref(db, `rooms/${roomId}`);
  const snapshot = await get(roomRef);
  if (!snapshot.exists()) return null;
  return snapshot.val() as Room;
}

/** ルームの変更をリアルタイム購読 */
export function subscribeToRoom(
  roomId: string,
  callback: (room: Room | null) => void
): Unsubscribe {
  const roomRef = ref(db, `rooms/${roomId}`);
  return onValue(roomRef, (snapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as Room) : null);
  });
}

/** 問題を追加 */
export async function addQuestion(
  roomId: string,
  question: Omit<Question, "id" | "order">
): Promise<string> {
  const roomRef = ref(db, `rooms/${roomId}`);
  const snapshot = await get(roomRef);
  if (!snapshot.exists()) throw new Error("Room not found");

  const room = snapshot.val() as Room;
  const questionsRef = ref(db, `rooms/${roomId}/questions`);
  const newQuestionRef = push(questionsRef);
  const questionId = newQuestionRef.key!;

  const existingOrder = room.questionOrder;
  const existingIds = Array.isArray(existingOrder)
    ? existingOrder
    : existingOrder
      ? Object.values(existingOrder)
      : [];
  const order = existingIds.length;

  await set(newQuestionRef, {
    ...question,
    id: questionId,
    order,
  });

  const questionOrder = [...existingIds, questionId];
  await update(roomRef, { questionOrder });

  return questionId;
}

/** ルーム状態を更新 */
export async function updateRoomState(
  roomId: string,
  updates: Partial<
    Pick<Room, "status" | "currentQuestionIndex" | "questionStartTime">
  >
): Promise<void> {
  const roomRef = ref(db, `rooms/${roomId}`);
  await update(roomRef, updates);
}

/** 参加者の解答を送信 */
export async function submitAnswer(
  roomId: string,
  participantId: string,
  participantName: string,
  teamName: string | undefined,
  questionIndex: number,
  chosenIndex: number,
  correctIndex: number
): Promise<void> {
  const roomRef = ref(db, `rooms/${roomId}`);
  const snapshot = await get(roomRef);
  if (!snapshot.exists()) throw new Error("Room not found");

  const answerKey = `${participantId}_${questionIndex}`;
  const answersRef = ref(db, `rooms/${roomId}/answers/${answerKey}`);

  const existingSnapshot = await get(answersRef);
  if (existingSnapshot.exists()) {
    throw new Error("Already answered"); // 二重回答防止
  }

  const answerData: Record<string, unknown> = {
    participantId,
    participantName,
    questionIndex,
    chosenIndex,
    timestamp: Date.now(),
    isCorrect: chosenIndex === Number(correctIndex),
  };
  if (teamName != null && teamName !== "") {
    answerData.teamName = teamName;
  }

  await update(roomRef, {
    [`answers/${answerKey}`]: answerData,
  });
}

/** 答え発表時にスコアを計算・更新し、速さ順ランキングを取得 */
export function getCorrectAnswersBySpeed(
  room: Room,
  questionIndex: number,
  correctIndex: number
): Answer[] {
  const answers = room.answers ?? {};
  const correctAnswers = Object.values(answers).filter(
    (a) => a.questionIndex === questionIndex && a.chosenIndex === correctIndex
  );
  return correctAnswers.sort((a, b) => a.timestamp - b.timestamp);
}

/** 参加者のスコアを加算（速さに応じた得点） */
const SPEED_POINTS = [30, 20, 10, 5]; // 1位30pt, 2位20pt, 3位10pt, 4位以降5pt

export async function updateScoresFromAnswers(
  roomId: string,
  room: Room,
  questionIndex: number,
  correctIndex: number
): Promise<void> {
  const rankedAnswers = getCorrectAnswersBySpeed(room, questionIndex, correctIndex);
  const roomRef = ref(db, `rooms/${roomId}`);

  const updates: Record<string, number> = {};
  rankedAnswers.forEach((answer, index) => {
    const points = SPEED_POINTS[Math.min(index, SPEED_POINTS.length - 1)];
    const participant = room.participants?.[answer.participantId];
    if (participant) {
      const newScore = (participant.score ?? 0) + points;
      updates[`participants/${answer.participantId}/score`] = newScore;
    }
  });

  if (Object.keys(updates).length > 0) {
    await update(roomRef, updates);
  }
}

/** 参加者を追加 */
export async function joinRoom(
  roomId: string,
  participant: Omit<Participant, "id" | "score" | "joinedAt">
): Promise<string> {
  const roomRef = ref(db, `rooms/${roomId}`);
  const snapshot = await get(roomRef);
  if (!snapshot.exists()) {
    throw new Error("Room not found");
  }

  const newParticipantRef = push(ref(db, `rooms/${roomId}/participants`));
  const participantId = newParticipantRef.key!;

  const participantData: Record<string, unknown> = {
    name: participant.name,
    id: participantId,
    score: 0,
    joinedAt: Date.now(),
  };
  if (participant.teamName) {
    participantData.teamName = participant.teamName;
  }

  await update(roomRef, {
    [`participants/${participantId}`]: participantData,
  });

  return participantId;
}
