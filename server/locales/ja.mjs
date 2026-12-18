// 日本語ロケールパック。
// 英語版（ステップ3）では同じ形の server/locales/en.mjs を追加し、
// server/i18n.mjs の登録表へ足す。文言の内容はここでは変えない。

import * as content from "./ja/content.mjs";
import * as prompt from "./ja/prompt.mjs";
import { STRINGS } from "./ja/strings.mjs";

export const ja = {
  code: "ja",
  content,
  prompt,
  strings: STRINGS,
};
