/**
 * Centralized Common System & Validation Messages (Single Source of Truth)
 * Contains project-wide CMMSG* and shared UI messages used across >= 2 screens.
 * Screen-specific MSG* (used by only 1 screen) remain in each screen's *Data.js.
 */

export const COMMON_MESSAGES = {
  // System & Auth/Permission Messages
  CMMSG1: "予期しないサーバーエラーが発生しました。",
  CMMSG3: "対象のデータが見つかりません。",
  CMMSG4: "認証されていないアクセスです。再度ログインしてください。",
  CMMSG5: "この操作を行う権限がありません。",
  CMMSG8: "ネットワークエラー。接続を確認してください。",
  CMMSG10: "セッションの有効期限が切れました。再度ログインしてください。",

  // CRUD & List Feedback
  CMMSG13: "正常に更新されました。",
  CMMSG47: "一致する検索結果はありません。",

  // Shared Validation Messages
  CMMSG29: "は空欄にできません。",
  CMMSG41: "は0以上の値を入力してください。",
  CMMSG42: "は100以下の値を入力してください。",
  CMMSG47_EMAIL: "正しいメールアドレスの形式で入力してください。",
  CMMSG50: "半角数字で入力してください。",
  CMMSG55: "半角英数字で入力してください。",
};

export const COMMON_LABELS = {
  toggleSidebar: "Toggle Sidebar",
  dashboard: "ダッシュボード",
  save: "保存",
  cancel: "キャンセル",
  delete: "削除",
  register: "登録",
  create: "新規登録",
  add: "追加",
  search: "検索",
  clear: "クリア",
  close: "閉じる",
};

export const COMMON_PAGINATION_LABELS = {
  firstPage: "最初のページへ",
  prevPage: "前のページへ",
  nextPage: "次のページへ",
  lastPage: "最後のページへ",
};

export const COMMON_PAGINATION = {
  defaultItemsPerPage: 10,
  ...COMMON_PAGINATION_LABELS,
  summaryText: "件を表示",
  firstPagePrefix: "中 1〜",
  summaryLocatorRegex: /全 .* 件中 .* 件を表示/,
  summaryRegex: /全\s*([\d,]+)\s*件中\s*([\d,]+)〜([\d,]+)\s*件を表示/,
  pageButtonRegex: (pageNumber) => new RegExp(`${pageNumber}ページへ移動|^${pageNumber}$`),
};
