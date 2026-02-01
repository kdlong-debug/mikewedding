# データ構造設計

## Firebase Realtime Database 構造

```
/
├── rooms/
│   └── {roomId}/
│       ├── roomCode: string          # 参加用コード "ABC123"
│       ├── mode: "individual"|"group"
│       ├── status: RoomStatus
│       ├── currentQuestionIndex: number
│       ├── timerSeconds: number
│       ├── questions: { [questionId]: Question }
│       ├── questionOrder: string[]
│       ├── participants: { [participantId]: Participant }
│       ├── answers: { [participantId_questionIndex]: Answer }
│       └── createdAt: number
│
└── roomCodes/
    └── {roomCode}: string            # roomId（参加時のルーム検索用）
```

## 画面フロー

```
【開催者】
トップ → /host → ルーム作成 → /host/room/[roomId]
                              （問題追加・ゲーム進行・結果表示）

【参加者】
トップ → /play → ルームコード入力 → /play/room/[roomId]
                                       （名前入力 → 参加 → クイズ回答）
```

## 画面とルーム状態の対応

| RoomStatus | 開催者画面 | 参加者画面 |
|------------|------------|------------|
| waiting | 参加者一覧、開始ボタン | 待機画面「まもなく始まります」 |
| question | 問題表示、タイマー | 4択ボタンで解答 |
| answer | 正解発表、正解者ランキング | 正解/不正解表示 |
| results | 問題ごとの得点 | 順位表示 |
| finished | 最終スコアボード | 最終順位 |
