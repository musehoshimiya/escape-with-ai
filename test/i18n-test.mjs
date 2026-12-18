// i18n 土台の検証（Issue #80 ステップ1）。
// - サーバー側ロケール解決が日本語へフォールバックすること
// - 日本語コンテンツパックに必要な export がそろっていること
// - 画面の data-i18n 系キーがすべて日本語UI辞書に存在すること
// 使い方: node test/i18n-test.mjs

import { readFileSync } from "node:fs";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, normalizeLocale, getLocalePack } from "../server/i18n.mjs";
import * as content from "../server/content.mjs";

let failures = 0;
function check(label, cond, extra = "") {
  if (cond) console.log(`  PASS ${label}`);
  else {
    failures += 1;
    console.log(`  FAIL ${label} ${extra}`);
  }
}

console.log("== サーバー側ロケール解決 ==");
check("既定ロケールは ja", DEFAULT_LOCALE === "ja");
check("対応ロケールは ja のみ（英語は次ステップ）", SUPPORTED_LOCALES.length === 1 && SUPPORTED_LOCALES[0] === "ja");
check("ja-JP は ja に正規化", normalizeLocale("ja-JP") === "ja");
check("未対応ロケールは ja へフォールバック", normalizeLocale("en") === "ja");
check("未指定は ja へフォールバック", normalizeLocale(undefined) === "ja");
check("ロケールパックが日本語コンテンツを持つ", getLocalePack("ja").content.GAME.title === content.GAME.title);
check("ロケールパックが日本語プロンプトを持つ", typeof getLocalePack("ja").prompt.buildJoinPrompt === "function");
check("ロケールパックが日本語システム文言を持つ", typeof getLocalePack("ja").strings.system.defaultPlayerName === "string");

console.log("== 日本語コンテンツパックの export ==");
for (const key of [
  "GAME", "CLEAR_WORDS", "STAFF", "WORD_POOLS", "NUM_SOURCES", "CIPHER_WORDS",
  "DAILY_MAILS", "NOTICE_GENUINE", "NOTICE_PHISH", "MEMO_TEXT", "EPILOGUE_TEXT",
  "POISON_DOC", "INTERVIEW_TEXT", "SNS_POSTS_OTHERS", "GLOSSARY", "DEBRIEF",
  "CASEBOOK", "M2", "M3", "M4",
]) {
  check(`content.${key} がある`, content[key] !== undefined);
}

console.log("== 画面UI辞書のキー欠落チェック ==");
const indexHtml = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const appJs = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const jaJs = readFileSync(new URL("../public/locales/ja.js", import.meta.url), "utf8");

// 辞書ファイルを実行してキーを取り出す（ブラウザ用スクリプトのため window を用意する）。
const windowStub = {};
new Function("window", jaJs)(windowStub);
const ui = windowStub.ASUNARO_LOCALES?.ja?.ui ?? {};
check("日本語UI辞書が読み込める", Object.keys(ui).length > 0);

const usedKeys = new Set();
for (const m of indexHtml.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)) usedKeys.add(m[1]);
for (const m of appJs.matchAll(/\bt\("([^"]+)"/g)) usedKeys.add(m[1]);
check("画面で使うキーが検出できる", usedKeys.size > 0);
for (const key of [...usedKeys].sort()) {
  check(`UI辞書に ${key} がある`, typeof ui[key] === "string" && ui[key].length > 0);
}

console.log(failures === 0 ? "\nALL PASS" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
