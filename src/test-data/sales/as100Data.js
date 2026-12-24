import { COMMON_MESSAGES } from "../common/commonMessages.js";

/**
 * Centralized Test Data, Selectors, Dynamic Helpers & DDT Matrices for AS100 + Modal AS101
 * Tuân thủ Guardrail #7 (>= 80% Coverage DDT) & Guardrail #9 (Zero-Hardcoded Selectors & Dynamic Data).
 */

/**
 * Sinh ngày động theo múi giờ JST (UTC+9)
 * @param {number} offsetDays - Số ngày lệch so với hôm nay
 * @returns {{ iso: string, slash: string, compact: string }}
 */
export function getJstDate(offsetDays = 0) {
  const now = new Date();
  const jstMs = now.getTime() + 9 * 60 * 60 * 1000 + offsetDays * 24 * 60 * 60 * 1000;
  const d = new Date(jstMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return {
    iso: `${y}-${m}-${day}`,
    slash: `${y}/${m}/${day}`,
    compact: `${y}${m}${day}`,
  };
}

/**
 * Sinh khoảng ngày mặc định: Ngày 01 -> Ngày cuối tháng trước (JST)
 */
export function getPrevMonthRangeJst() {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const year = jst.getUTCFullYear();
  const month = jst.getUTCMonth(); // 0-indexed -> prev month is month - 1
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const lastDay = new Date(Date.UTC(year, month, 0));
  const fmt = (dt) => {
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return { iso: `${y}-${m}-${d}`, slash: `${y}/${m}/${d}`, compact: `${y}${m}${d}` };
  };
  return { start: fmt(firstDay), end: fmt(lastDay) };
}

export const as100Data = {
  endpoints: {
    dashboard: "/sales-dashboard",
    storeFees: "/sales-dashboard/store-fees",
    storeFeeByPlatform: (platform) => `/sales-dashboard/store-fees/${platform}`,
    storeTransactions: "/sales-dashboard/store-transactions",
    bulkUpdateStoreFees: "/sales-dashboard/store-transactions/fees",
    exportCsv: "/sales-dashboard/export.csv",
  },

  routes: {
    dashboard: "/sales/analysis-dashboard",
    homeUrlRegex: /\/$/,
    batchTimestampRegex: /\d{4}\/\d{2}\/\d{2}\s\d{2}:\d{2}:\d{2}/,
    e2eModalRate: "12",
    sampleStreamerKeyword: "Liver_01@#",
    sampleUserId: "999999",
    nonExistentUserKeyword: "NON_EXISTENT_USER_ZZZ999",
    defaultModalRate: "10",
    signIn: "/sign-in",
    userDetail: (id) => `/users/${id}`,
    streamArchive: (id) => `/streams/ended/${id}`,
    buildDashboardQuery: (params = {}) => {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null) qs.set(k, String(v));
      }
      const str = qs.toString();
      return str ? `/sales/analysis-dashboard?${str}` : "/sales/analysis-dashboard";
    },
  },

  timeouts: {
    pageLoad: 15000,
    apiResponse: 10000,
    performanceMaxMs: 3000,
  },

  // 100% Static Selectors tập trung (Zero Raw Selectors trong POM/Specs)
  selectors: {
    sidebar: 'aside, nav[aria-label="Sidebar"], [data-slot="sidebar"]',
    breadcrumb: 'nav[aria-label="breadcrumb"], .breadcrumb',
    batchTimestamp: '[data-testid="batch-timestamp"], .batch-updated-at',
    userKeywordInput: 'input[name="user_keyword"], input[placeholder*="利用者名"]',
    streamerKeywordInput: 'input[name="streamer_keyword"], input[placeholder*="ライバー名"]',
    comboboxes: 'main button[role="combobox"]',
    comboboxIndices: {
      category: 0,
      service: 1,
      streamType: 2,
      currency: 3,
    },
    startDateInput: 'input[name="start_date"], [data-testid="start-date-input"]',
    endDateInput: 'input[name="end_date"], [data-testid="end-date-input"]',
    categorySelect: '[data-testid="category-select"], select[name="streamer_category"]',
    serviceSelect: '[data-testid="service-select"], select[name="service_type"]',
    streamTypeSelect: '[data-testid="stream-type-select"], select[name="stream_type"]',
    currencySelect: '[data-testid="currency-select"], select[name="currency_type"]',
    overallSection: '[data-testid="overall-summary"], .overall-summary',
    periodSection: '[data-testid="period-summary"], .period-summary',
    dataTable: 'table, [data-testid="sales-table"]',
    tableHeaders: "thead th",
    tableRows: "tbody tr",
    tableCell: "td",
    emptyState: '[data-testid="empty-state"], .empty-state',
    paginationContainer: 'nav[aria-label="pagination" i], [data-slot="pagination"], .pagination',
    storeFeeSection: '[data-testid="store-fee-config"], .store-fee-section',
    body: "body",
    storeFeeInput: (platform) => `[data-testid="store-fee-input-${platform}"], input[name="store_fee_${platform}"]`,
    storeFeeSubmit: (platform) => `[data-testid="store-fee-submit-${platform}"]`,
    modalAs101: '[role="dialog"], [data-testid="modal-as101"]',
    modalStartDateTime: '[role="dialog"] input[name="start_date"], [data-testid="as101-start-datetime"]',
    modalEndDateTime: '[role="dialog"] input[name="end_date"], [data-testid="as101-end-datetime"]',
    modalPlatformSelect: '[role="dialog"] select[name="platform"], [data-testid="as101-platform-select"]',
    modalTableRows: '[role="dialog"] tbody tr',
    modalSelectAllCheckbox: '[role="dialog"] thead input[type="checkbox"]',
    modalRowCheckbox: 'input[type="checkbox"]',
    modalRateInput: '[role="dialog"] input[name="rate"], [data-testid="as101-rate-input"]',
    toastMessage: '[role="status"], [data-sonner-toast], .toast-message',
    errorAlert: '[role="alert"], .error-message, .text-destructive',

    // Ánh xạ vị trí 21 cột bảng 各取引の詳細 (Zero Magic Index)
    columns: {
      startedAt: 0,
      endedAt: 1,
      user: 2,
      prepaidBefore: 3,
      pointBefore: 4,
      streamer: 5,
      rewardRateRank: 6,
      agency: 7,
      category: 8,
      streamType: 9,
      service: 10,
      source: 11,
      paymentMethod: 12,
      transferDate: 13,
      gpOrP: 14,
      nonKaraokeRevenue: 15,
      karaokeRevenue: 16,
      familiaRevenue: 17,
      gold: 18,
      rewardPaid: 19,
      storeFee: 20,
    },
  },

  labels: {
    sidebarSales: "売上管理",
    headerStartDateTime: "開始日時",
    headerEndDateTime: "終了日時",
    breadcrumbHome: "ホーム",
    btnSearch: "検索",
    btnClear: "クリア",
    btnBulkStoreFee: "まとめストア手数料変更",
    btnCsvExport: "CSV出力",
    btnUpdate: "変更",
    btnCancel: "キャンセル",
    btnPrevPage: "<<前",
    btnNextPage: "次>>",
    presets: ["昨日", "今日", "今週", "今月", "先月"],
    categories: ["全てのカテゴリー", "Vライバー", "2.5次元V"],
    streamTypes: ["全ての配信状態", "通常", "2ショット", "ファミリア限定"],
    currencies: ["GP/P", "GP", "P"],
    platforms: ["APPLE", "GOOGLE", "GMO"],
  },

  messages: {
    ...COMMON_MESSAGES,
    MSG247: "取引を選択してください。",
  },

  csvExpectedHeaders: [
    "開始日時", "終了日時", "利用者", "消費前の前受金（円）", "消費前の所持P（P）",
    "ライバー", "報酬率（ランク）", "事務所", "カテゴリー", "配信状態",
    "サービス", "元ソース", "支払方法", "振込日", "GP/P",
    "カラオケ配信以外売上", "カラオケ配信売上", "ファミリア売上", "GOLD（G）",
    "報酬支払（円）", "ストア手数料",
  ],

  // =========================================================================
  // DATA-DRIVEN MATRICES (Phủ 100% Auto-Data / Auto-UI / Auto-API từ Spec)
  // =========================================================================

  // 19 Service Types & Ma trận phụ thuộc [8] -> [9], [10] (AS100-057 .. AS100-075)
  serviceTypeMatrix: [
    { tcId: "AS100-057", code: 1, label: "ウィスパー", streamEnabled: true, currencyMode: "ALL" },
    { tcId: "AS100-058", code: 2, label: "ギフト", streamEnabled: true, currencyMode: "ALL" },
    { tcId: "AS100-059", code: 3, label: "ギフトガチャ", streamEnabled: true, currencyMode: "ALL" },
    { tcId: "AS100-060", code: 4, label: "期間限定ガチャチケット消費", streamEnabled: false, currencyMode: "ALL" },
    { tcId: "AS100-061", code: 5, label: "ノーマルガチャチケット消費", streamEnabled: false, currencyMode: "P_ONLY" },
    { tcId: "AS100-062", code: 6, label: "2ショットチケット消費", streamEnabled: true, currencyMode: "ALL" },
    { tcId: "AS100-063", code: 7, label: "宝箱", streamEnabled: true, currencyMode: "ALL" },
    { tcId: "AS100-064", code: 8, label: "エステチケット消費", streamEnabled: false, currencyMode: "P_ONLY" },
    { tcId: "AS100-065", code: 9, label: "クラス参加", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-066", code: 10, label: "バックナンバー購入", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-067", code: 11, label: "エール", streamEnabled: false, currencyMode: "GP_ONLY" },
    { tcId: "AS100-068", code: 12, label: "ポイント購入", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-069", code: 13, label: "マンスリーパス", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-070", code: 14, label: "シルバープラン", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-071", code: 15, label: "ゴールドプラン", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-072", code: 16, label: "プラチナプラン", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-073", code: 17, label: "ロイヤルプラン", streamEnabled: false, currencyMode: "DISABLED" },
    { tcId: "AS100-074", code: 18, label: "退会放棄", streamEnabled: false, currencyMode: "ALL" },
    { tcId: "AS100-075", code: 19, label: "事務所報酬", streamEnabled: false, currencyMode: "DISABLED" },
  ],

  // Search Box Input Validation Matrix (AS100-024 .. AS100-032)
  searchInputMatrix: [
    { tcId: "AS100-024", desc: "Chữ cái & tiếng Nhật", value: "Nga テスト" },
    { tcId: "AS100-025", desc: "Chữ số", value: "123456" },
    { tcId: "AS100-026", desc: "Ký tự đặc biệt & Emoji", value: "@#%_テスト😊" },
    { tcId: "AS100-027", desc: "Khoảng trắng đầu/cuối", value: "  456  " },
    { tcId: "AS100-032-XSS", desc: "Chống XSS", value: "<script>alert(1)</script>" },
    { tcId: "AS100-032-SQLI", desc: "Chống SQL Injection", value: "' OR '1'='1" },
  ],

  // Store Fee Validation Boundary Matrix (AS100-172 .. AS100-178 & API-39 .. API-43)
  storeFeeValidationMatrix: [
    { tcId: "AS100-172", platform: "APPLE", rate: 0, valid: true, expectedMsg: "CMMSG13" },
    { tcId: "AS100-173", platform: "GOOGLE", rate: 100, valid: true, expectedMsg: "CMMSG13" },
    { tcId: "AS100-167", platform: "APPLE", rate: 15.123456, valid: true, expectedMsg: "CMMSG13" },
    { tcId: "AS100-174", platform: "APPLE", rate: "", valid: false, expectedMsg: "CMMSG29" },
    { tcId: "AS100-175", platform: "APPLE", rate: -0.01, valid: false, expectedMsg: "CMMSG41" },
    { tcId: "AS100-176", platform: "GOOGLE", rate: 100.01, valid: false, expectedMsg: "CMMSG42" },
    { tcId: "AS100-177", platform: "GMO", rate: 10.1234567, valid: false, expectedMsg: "CMMSG42" },
    { tcId: "AS100-178", platform: "APPLE", rate: "abc@#", valid: false, expectedMsg: "CMMSG29" },
  ],

  // URL Tampering Matrix (AS100-163 .. AS100-165)
  urlTamperingMatrix: [
    { tcId: "AS100-163", query: { page: -1 }, desc: "page âm (-1)" },
    { tcId: "AS100-164", query: { page: 99999 }, desc: "page vượt giới hạn (99999)" },
    { tcId: "AS100-165", query: { page: "abc" }, desc: "page dạng chữ (abc)" },
    { tcId: "AS100-014", query: { user_keyword: "" }, desc: "user_keyword rỗng trên URL" },
  ],

  // Overall & Period KPI keys for API Contract Validation (AS100-093 .. AS100-119)
  overallKpiKeys: [
    "prepaid_yen", "unconsumed_point", "unconsumed_gift_point",
    "total_revenue", "non_karaoke_revenue", "karaoke_revenue", "familia_revenue",
    "charged_amount", "consumed_point", "consumed_gift_point",
    "streamer_reward", "agency_reward", "store_fee", "karaoke_fee", "gross_profit",
  ],
  periodKpiKeys: [
    "total_revenue", "non_karaoke_revenue", "karaoke_revenue", "familia_revenue",
    "charged_amount", "consumed_point", "consumed_gift_point",
    "streamer_reward", "agency_reward", "store_fee", "karaoke_fee", "gross_profit",
  ],

  // 15 Overall KPI Cards DDT (AS100-090 .. AS100-104)
  overallKpiMatrix: [
    { tcId: "AS100-090", key: "prepaid_yen", label: "前受金総合計（円）" },
    { tcId: "AS100-091", key: "unconsumed_point", label: "未消費P合計（P）" },
    { tcId: "AS100-092", key: "unconsumed_gift_point", label: "未消費GP合計（GP）" },
    { tcId: "AS100-093", key: "total_revenue", label: "売上合計（円）" },
    { tcId: "AS100-094", key: "non_karaoke_revenue", label: "カラオケ配信以外売上（円）" },
    { tcId: "AS100-095", key: "karaoke_revenue", label: "カラオケ配信売上（円）" },
    { tcId: "AS100-096", key: "familia_revenue", label: "ファミリア売上（円）" },
    { tcId: "AS100-097", key: "charged_amount", label: "課金額合計（円）" },
    { tcId: "AS100-098", key: "consumed_point", label: "消費P合計（P）" },
    { tcId: "AS100-099", key: "consumed_gift_point", label: "消費GP合計（GP）" },
    { tcId: "AS100-100", key: "streamer_reward", label: "ライバー報酬支払（円）" },
    { tcId: "AS100-101", key: "agency_reward", label: "事務所報酬支払（円）" },
    { tcId: "AS100-102", key: "store_fee", label: "ストア手数料支払（円）" },
    { tcId: "AS100-103", key: "karaoke_fee", label: "カラオケ手数料（円）" },
    { tcId: "AS100-104", key: "gross_profit", label: "粗利益（円）" },
  ],

  // 12 Period KPI Cards DDT (AS100-108 .. AS100-119)
  periodKpiMatrix: [
    { tcId: "AS100-108", key: "total_revenue", label: "売上合計（円）" },
    { tcId: "AS100-109", key: "non_karaoke_revenue", label: "カラオケ配信以外売上（円）" },
    { tcId: "AS100-110", key: "karaoke_revenue", label: "カラオケ配信売上（円）" },
    { tcId: "AS100-111", key: "familia_revenue", label: "ファミリア売上（円）" },
    { tcId: "AS100-112", key: "charged_amount", label: "課金額合計（円）" },
    { tcId: "AS100-113", key: "consumed_point", label: "消費P合計（P）" },
    { tcId: "AS100-114", key: "consumed_gift_point", label: "消費GP合計（GP）" },
    { tcId: "AS100-115", key: "streamer_reward", label: "ライバー報酬支払（円）" },
    { tcId: "AS100-116", key: "agency_reward", label: "事務所報酬支払（円）" },
    { tcId: "AS100-117", key: "store_fee", label: "ストア手数料支払（円）" },
    { tcId: "AS100-118", key: "karaoke_fee", label: "カラオケ手数料（円）" },
    { tcId: "AS100-119", key: "gross_profit", label: "粗利益（円）" },
  ],

  // Pulldown [7] Category, [9] Stream Type, [10] Currency DDT
  categoryFilterMatrix: [
    { tcId: "AS100-052", label: "全てのカテゴリー", paramVal: null },
    { tcId: "AS100-053", label: "Vライバー", paramVal: 1 },
    { tcId: "AS100-054", label: "2.5次元V", paramVal: 2 },
  ],
  streamTypeFilterMatrix: [
    { tcId: "AS100-077", label: "通常", paramVal: 1 },
    { tcId: "AS100-078", label: "ファミリア限定", paramVal: 2 },
    { tcId: "AS100-079", label: "2ショット", paramVal: 3 },
  ],
  currencyFilterMatrix: [
    { tcId: "AS100-081", label: "GP", paramVal: 1 },
    { tcId: "AS100-082", label: "P", paramVal: 2 },
  ],

  // Modal AS101 Platform & Rate Validation DDT
  modalPlatformMatrix: [
    { tcId: "AS100-184", platform: "APPLE" },
    { tcId: "AS100-185", platform: "GOOGLE" },
    { tcId: "AS100-186", platform: "GMO" },
  ],
  modalRateValidationMatrix: [
    { tcId: "AS100-195", rate: "", expectedMsg: "CMMSG29", desc: "Bỏ trống ô %" },
    { tcId: "AS100-196", rate: "-1", expectedMsg: "CMMSG41", desc: "Nhập % < 0" },
    { tcId: "AS100-197", rate: "100.5", expectedMsg: "CMMSG42", desc: "Nhập % > 100" },
    { tcId: "AS100-197B", rate: "10.1234567", expectedMsg: "CMMSG42", desc: "Nhập > 6 số lẻ" },
  ],

  // API Auth, Enum & Store Fee Negative DDT
  apiAuthNegativeMatrix: [
    { tcId: "AS100-API-01", desc: "Không kèm Header", headers: {} },
    { tcId: "AS100-API-02", desc: "Thiếu Authorization", headers: { Accept: "application/json" } },
    { tcId: "AS100-API-03", desc: "Token sai định dạng JWT", headers: { Authorization: "Bearer invalid.jwt.token" } },
    { tcId: "AS100-API-04", desc: "Token hết hạn", headers: { Authorization: "Bearer expired.jwt.placeholder" } },
    { tcId: "AS100-API-05", desc: "Token bị sửa chữ ký", headers: { Authorization: "Bearer tampered.jwt.signature" } },
  ],
  apiInvalidParamMatrix: [
    { tcId: "AS100-API-23A", desc: "streamer_category = 0", params: { streamer_category: 0 } },
    { tcId: "AS100-API-23B", desc: "streamer_category = 99", params: { streamer_category: 99 } },
    { tcId: "AS100-API-25A", desc: "service_type = 0", params: { service_type: 0 } },
    { tcId: "AS100-API-25B", desc: "service_type = 20", params: { service_type: 20 } },
    { tcId: "AS100-API-33A", desc: "sort_by không hợp lệ", params: { sort_by: "invalid_col" } },
    { tcId: "AS100-API-33B", desc: "sort_order không hợp lệ", params: { sort_order: "random" } },
    { tcId: "AS100-API-35A", desc: "page = 0", params: { page: 0 } },
    { tcId: "AS100-API-35B", desc: "items_per_page = 101", params: { items_per_page: 101 } },
    { tcId: "AS100-API-15A", desc: "start_date không tồn tại", params: { start_date: "2026-02-31" } },
    { tcId: "AS100-API-15B", desc: "end_date sai format", params: { end_date: "2026/11/30" } },
  ],
  apiStoreFeeBoundaryValidMatrix: [
    { tcId: "AS100-API-39A", platform: "GMO", rate: 0 },
    { tcId: "AS100-API-39B", platform: "GMO", rate: 0.000001 },
    { tcId: "AS100-API-39C", platform: "GMO", rate: 30.123456 },
    { tcId: "AS100-API-39D", platform: "GMO", rate: 100 },
  ],
  apiStoreFeeNegativeMatrix: [
    { tcId: "AS100-API-40", platform: "APPLE", payload: { rate: -0.01 }, desc: "rate âm (-0.01)" },
    { tcId: "AS100-API-41", platform: "GOOGLE", payload: { rate: 100.000001 }, desc: "rate > 100" },
    { tcId: "AS100-API-42", platform: "APPLE", payload: { rate: 10.1234567 }, desc: "rate > 6 chữ số thập phân" },
    { tcId: "AS100-API-43A", platform: "APPLE", payload: { rate: null }, desc: "rate = null" },
    { tcId: "AS100-API-43B", platform: "APPLE", payload: {}, desc: "thiếu field rate" },
    { tcId: "AS100-API-43C", platform: "APPLE", payload: { rate: "abc" }, desc: "rate dạng chuỗi" },
    { tcId: "AS100-API-44", platform: "STRIPE", payload: { rate: 10 }, desc: "platform không tồn tại" },
  ],
};
