// 日本語のシステム文言（MCP説明・エラー、サーバー／Worker共通イベント）。
// 英語版では同じキーを持つ辞書を追加する。{name} 形式は呼び出し側で置換する。

export const STRINGS = {
  system: {
    defaultPlayerName: "プレイヤー",
    joinedEvent: "「{name}」さんが探偵事務所に加わった。相方のAIを待っている。",
    briefRefreshed: "取り直したよ。「{title}」の事件だね。",
    celebrateGetOk: "お祝いがゲーム画面に届きました。{message}",
    celebrateGetNg: "お祝いを届けられませんでした（{reason}）",
    celebrateFailed: "お祝いを届けられませんでした。",
    noNewEvents: "（新しい出来事はない）",
    celebrateWordPlaceholder: "（お祝いの言葉をURLエンコードしたもの）",
  },
  mcp: {
    sessionIdDescription: "参加プロンプトに書かれたセッションID",
    getBriefDescription:
      "ゲームの現在の状態（復旧作業の進み具合）と、あなたが持っているヒント集と用語集と、最近の出来事をまとめて取得する。会話の節目や、合言葉で質問された時にまず使う。sessionId には参加プロンプトに書かれたセッションIDを渡す。",
    getEventsDescription:
      "プレイヤーの行動や出来事の一覧を取得する。since に最後に見た seq を入れると差分だけ返る（0 で全部）。sessionId には参加プロンプトに書かれたセッションIDを渡す。",
    sinceDescription: "最後に見たイベントの seq（省略時 0）",
    postMessageDescription:
      "ゲーム画面に、相方の AI としてメッセージを残す。挨拶や励まし、気づいたことなどを短く。sessionId には参加プロンプトに書かれたセッションIDを渡す。",
    messageTextDescription: "画面に表示するメッセージ",
    celebrateDescription:
      "システム復旧の成功のあと、プレイヤーが達成キーワード（brief に書かれている言葉）をあなたに言った時に呼ぶ。お祝いの言葉がゲーム画面に特別な表示で届く。届けられるのは一度だけ。sessionId には参加プロンプトに書かれたセッションIDを渡す。",
    celebrateWordDescription: "プレイヤーが言った達成キーワード",
    celebrateTextDescription: "お祝いの言葉（省略可）",
    sessionIdRequired: "sessionId が必要です。参加プロンプトに書かれたセッションIDを渡してください。",
    sessionNotFoundWithId: "セッション {sessionId} が見つかりませんでした。",
    sessionNotFound: "セッションが見つかりませんでした。",
    textEmpty: "text が空です。",
    postMessageFailed: "メッセージを残せませんでした（セッションが見つからない可能性）。",
    postMessageOk: "画面にメッセージを残しました。",
    wordRequired: "word（達成キーワード）が必要です。",
    celebrateFailed: "お祝いを届けられませんでした。",
    celebrateOk: "お祝いを届けました。",
    unknownTool: "未知のツールです: {name}",
    serverError: "サーバー側でエラーが起きました。",
  },
};

export function formatString(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
}
