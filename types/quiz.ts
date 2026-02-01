/**
 * クイズアプリ データ型定義
 * Firebase Realtime Database の構造と対応
 */

/** ゲームモード */
export type GameMode = "individual" | "group";

/** ルームの状態 */
export type RoomStatus =
  | "waiting"   // 参加者待ち
  | "question"  // 問題表示中
  | "answer"    // 答え発表中
  | "results"   // 問題ごとの結果表示
  | "finished"; // 終了（最終スコア表示）

/** 4択問題 */
export interface Question {
  id: string;
  text: string;
  choices: [string, string, string, string]; // 4つの選択肢
  correctIndex: number; // 正解のインデックス (0-3)
  order: number;        // 出題順
}

/** 参加者（個人戦・グループ戦共通） */
export interface Participant {
  id: string;
  name: string;
  teamName?: string;  // グループ戦の場合
  score: number;
  joinedAt: number;
}

/** 参加者の解答（速さ順ランキング用にタイムスタンプを記録） */
export interface Answer {
  participantId: string;
  participantName: string;
  teamName?: string;
  questionIndex: number;
  chosenIndex: number;  // 選んだ選択肢 (0-3)
  timestamp: number;    // 解答した時刻（ミリ秒）
  isCorrect: boolean;
}

/** ルーム（Firebase: /rooms/{roomId}） */
export interface Room {
  roomCode: string;           // 参加用コード（例: "ABC123"）
  mode: GameMode;
  status: RoomStatus;
  currentQuestionIndex: number;
  timerSeconds: number;
  questionStartTime?: number; // 問題表示開始時刻（タイマー同期用）
  questions: Record<string, Question>;  // { questionId: Question }
  questionOrder: string[];              // 出題順の questionId 配列
  participants: Record<string, Participant>;
  answers: Record<string, Answer>;      // key: "participantId_questionIndex"
  createdAt: number;
}

/** ルームコード → ルームID のマッピング（Firebase: /roomCodes/{roomCode}） */
export type RoomCodeMapping = string; // roomId
