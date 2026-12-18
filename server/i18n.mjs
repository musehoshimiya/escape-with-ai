// ロケール解決の土台（Issue #80 ステップ1）。
// いま登録されているのは日本語だけ。英語辞書はステップ3で
// server/locales/en.mjs として同じ形で追加する。
// 未対応・未指定のロケールは日本語へフォールバックし、
// 既存の日本語プレイを壊さない。

import { ja } from "./locales/ja.mjs";

export const DEFAULT_LOCALE = "ja";

const LOCALES = {
  ja,
};

export const SUPPORTED_LOCALES = Object.freeze(Object.keys(LOCALES));

export function normalizeLocale(input) {
  if (typeof input !== "string") return DEFAULT_LOCALE;
  const code = input.trim().toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(LOCALES, code) ? code : DEFAULT_LOCALE;
}

export function getLocalePack(input) {
  return LOCALES[normalizeLocale(input)];
}
