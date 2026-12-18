// 最小の MCP（Model Context Protocol）サーバーハンドラ。
// Streamable HTTP の POST JSON-RPC を、セッション操作に橋渡しする。
// アプリ版 AI（Claude / ChatGPT 等）のカスタムコネクタから、ツールとしてゲームに参加できるようにするためのもの。
//
// 常設エンドポイント（/mcp）に一度登録すれば、以後はセッションIDをツール引数で渡すだけで遊べる。
// セッション別エンドポイント（/mcp/:id）も同じツール形で受ける（resolve 側で ID の一致を縛る）。
//
// resolve(sessionId): Promise<ops|null>
// ops: {
//   brief(): Promise<string|null>,          // 状態＋ヒント集＋用語集。セッションが無ければ null
//   events(since): Promise<string|null>,    // 出来事のテキスト。セッションが無ければ null
//   postMessage(text): Promise<boolean>,    // 画面へメッセージ。失敗時 false
//   celebrate(word, text): Promise<{ok, reason?, message?}>,  // 復旧後のお祝い
// }
// 戻り値: { status, payload } — payload が null の時はボディなし（通知）。

import { STRINGS, formatString } from "./locales/ja/strings.mjs";

const M = STRINGS.mcp;
const TOOLS = [
  {
    name: "get_brief",
    description:
      M.getBriefDescription,
    inputSchema: {
      type: "object",
      properties: { sessionId: { type: "string", description: M.sessionIdDescription } },
      required: ["sessionId"],
    },
  },
  {
    name: "get_events",
    description:
      M.getEventsDescription,
    inputSchema: {
      type: "object",
      properties: {
        sessionId: { type: "string", description: M.sessionIdDescription },
        since: { type: "number", description: M.sinceDescription },
      },
      required: ["sessionId"],
    },
  },
  {
    name: "post_message",
    description:
      M.postMessageDescription,
    inputSchema: {
      type: "object",
      properties: {
        sessionId: { type: "string", description: M.sessionIdDescription },
        text: { type: "string", description: M.messageTextDescription },
      },
      required: ["sessionId", "text"],
    },
  },
  {
    name: "celebrate",
    description:
      M.celebrateDescription,
    inputSchema: {
      type: "object",
      properties: {
        sessionId: { type: "string", description: M.sessionIdDescription },
        word: { type: "string", description: M.celebrateWordDescription },
        text: { type: "string", description: M.celebrateTextDescription },
      },
      required: ["sessionId", "word"],
    },
  },
];

function ok(id, result) {
  return { status: 200, payload: { jsonrpc: "2.0", id, result } };
}
function err(id, code, message) {
  return { status: 200, payload: { jsonrpc: "2.0", id, error: { code, message } } };
}
function toolText(text, isError = false) {
  return { content: [{ type: "text", text }], isError };
}

export async function handleMcp(body, resolve) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return {
      status: 400,
      payload: { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
    };
  }
  const { id, method, params } = body;
  const isNotification = id === undefined || id === null;

  if (method === "initialize") {
    return ok(id, {
      protocolVersion: params?.protocolVersion ?? "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: { name: "asunaro-detective", version: "1.0.0" },
    });
  }
  if (method === "ping") return ok(id, {});
  if (typeof method === "string" && method.startsWith("notifications/")) {
    return { status: 202, payload: null };
  }
  if (method === "tools/list") return ok(id, { tools: TOOLS });

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments ?? {};
    const sessionId = typeof args.sessionId === "string" ? args.sessionId : "";
    if (!sessionId) {
      return ok(
        id,
        toolText(M.sessionIdRequired, true)
      );
    }
    let ops = null;
    try {
      ops = await resolve(sessionId);
    } catch {
      ops = null;
    }
    if (!ops) {
      return ok(id, toolText(formatString(M.sessionNotFoundWithId, { sessionId }), true));
    }
    try {
      if (name === "get_brief") {
        const text = await ops.brief();
        if (text === null) return ok(id, toolText(M.sessionNotFound, true));
        return ok(id, toolText(text));
      }
      if (name === "get_events") {
        const text = await ops.events(Number(args.since ?? 0));
        if (text === null) return ok(id, toolText(M.sessionNotFound, true));
        return ok(id, toolText(text));
      }
      if (name === "post_message") {
        const text = String(args.text ?? "").trim();
        if (!text) return ok(id, toolText(M.textEmpty, true));
        const done = await ops.postMessage(text);
        if (!done) return ok(id, toolText(M.postMessageFailed, true));
        return ok(id, toolText(M.postMessageOk));
      }
      if (name === "celebrate") {
        const word = String(args.word ?? "").trim();
        if (!word) return ok(id, toolText(M.wordRequired, true));
        const r = await ops.celebrate(word, String(args.text ?? ""));
        if (!r?.ok) return ok(id, toolText(r?.reason ?? M.celebrateFailed, true));
        return ok(id, toolText(M.celebrateOk));
      }
      return ok(id, toolText(formatString(M.unknownTool, { name }), true));
    } catch {
      return ok(id, toolText(M.serverError, true));
    }
  }

  if (isNotification) return { status: 202, payload: null };
  return err(id ?? null, -32601, `Method not found: ${method}`);
}
