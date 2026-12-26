import { UI_ROUTES } from "../../config/endpoint.js";
import {
  COMMON_MESSAGES,
  COMMON_LABELS,
  COMMON_PAGINATION,
} from "../common/commonMessages.js";
import { generateRandomString } from "../../utils/helpers.js";

export const userData = {
  url: UI_ROUTES.USER.LIST,
  dashboardUrl: UI_ROUTES.DASHBOARD,
  dashboardUrlRegex: /\/$/,
  secondPageRangePrefix: "11〜",
  titles: {
    dashboard: COMMON_LABELS.dashboard,
  },
  timeouts: {
    elementVisible: 15000,
    buttonCheck: 1000,
    clearLoadingDetach: 3000,
    apiResponse: 10000,
    shortTick: 50,
  },
  selectors: {
    breadcrumbItem: 'li[data-slot="breadcrumb-item"]',
    breadcrumbCurrentPage: "span[aria-current='page']",
    tableRows: "table tbody tr",
    tableHeaders: "thead th",
    tableCells: "td",
    headerCell: "th",
    columnIndex: {
      expandToggle: 10,
      collapseToggle: 14,
    },
    combobox: 'button[role="combobox"]',
    comboboxIndex: {
      status: 0,
      affiliation: 1,
      liverType: 2,
    },
    paginationSummary: `p:has-text("${COMMON_PAGINATION.summaryText}")`,
  },
  labels: {
    menuLink: "利用者管理",
    pageHeading: "利用者一覧",
    homeBreadcrumb: "ホーム",
    sidebarToggle: COMMON_LABELS.toggleSidebar,
    breadcrumbNav: "breadcrumb",
    searchInputPlaceholder: "ユーザー名・ID",
    statusFilter: "全ステータス",
    affiliationFilter: "全ての所属状態",
    liverTypeFilter: "すべて(ライバー種類)",
    searchButton: COMMON_LABELS.search,
    clearButton: COMMON_LABELS.clear,
    loadingMessage: "読み込み中",
    noDataMessage: COMMON_MESSAGES.CMMSG47,
  },
  filterOptions: {
    status: ["全ステータス", "利用中", "停止中", "退会済み"],
    affiliation: [
      "全ての所属状態",
      "無所属",
      "所属済み",
      "申請中",
      "退会申請中",
    ],
    liverType: ["すべて(ライバー種類)", "Vライバー", "2.5次元V"],
  },
  pagination: {
    ...COMMON_PAGINATION,
    page1ButtonRegex: COMMON_PAGINATION.pageButtonRegex(1),
    page2ButtonRegex: COMMON_PAGINATION.pageButtonRegex(2),
  },
  table: {
    columns: {
      userId: "ユーザーID",
      userName: "ユーザー名",
      agencyId: "事務所ID",
      agencyName: "事務所名",
      liverType: "ライバー種類",
      following: "フォロー",
      followers: "フォロワー",
      familiaMembers: "ファミリアメンバー",
      likes: "いいね数",
      pointSales: "ポイント売上",
      expandGroup1: "+4",
      familiaSales: "ファミリア売上",
      totalSales: "合計売上",
      totalStreamTime: "合計配信時間",
      expandGroup2: "+6",
      status: "ステータス",
      affiliationStatus: "所属状態",
      streamPermission: "配信権限",
      registeredAt: "登録日時",
      lastLoginAt: "最終ログイン日時",
      lastStreamAt: "最終配信日時",
      kycStatus: "本人確認状況",
      ocrData: "OCRデータ",
      actions: "操作",
    },
  },
  get tableHeaders() {
    return Object.values(this.table.columns);
  },
  tableExpandGroups: {
    group1: {
      toggleBtn: "+4",
      columns: ["2ショット", "ギフト", "ウィスパー", "エール"],
    },
    group2: {
      toggleBtn: "+6",
      columns: ["通常配信時間", "OBS時間"],
    },
  },
  searchTestCases: [
    { desc: "để trống", input: "", expectData: true },
    { desc: "chữ hoa", input: "ADMIN", expectData: true },
    { desc: "chữ thường", input: "admin", expectData: true },
    { desc: "số", input: "12345", expectData: true },
    { desc: "ký tự đặc biệt", input: generateRandomString(6, false, true), expectData: false },
    { desc: "gần đúng theo tên", input: "adm", expectData: true },
    {
      desc: "chính xác theo tên",
      input: "Surreal Dolls Admin",
      expectData: true,
    },
    { desc: "gần đúng theo ID", input: "12", expectData: true },
    { desc: "chính xác theo ID", input: "123", expectData: true },
    { desc: "không có trong DB", input: `NOT_FOUND_${generateRandomString(6, true)}`, expectData: false },
  ],
  testKeywords: {
    validAdmin: "admin",
    get notFoundPulldown() {
      return `NOT_FOUND_${generateRandomString(6, true)}`;
    },
    get notFoundForPagination() {
      return `NOT_FOUND_NO_DATA_${generateRandomString(6, true)}`;
    },
    get notFoundForTable() {
      return `NOT_FOUND_TABLE_${generateRandomString(6, true)}`;
    },
  },
};

export const ae100Data = userData;
