// 互換用の再export。
// 日本語の文言データ本体は server/locales/ja/content.mjs にある。
// 既存の import 先を変えずに、将来の英語辞書追加へ備えるための入口。

export * from "./locales/ja/content.mjs";
