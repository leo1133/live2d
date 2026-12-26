import {
  COMMON_MESSAGES,
  COMMON_LABELS,
  COMMON_PAGINATION_LABELS,
  COMMON_PAGINATION,
} from "../common/commonMessages.js";
import { generateRandomString } from "../../utils/helpers.js";
import { UI_ROUTES } from "../../config/endpoint.js";

export const gachaData = {
  url: UI_ROUTES.GACHA.AVATAR_LIST,
  dashboardUrl: UI_ROUTES.DASHBOARD,
  dashboardUrlRegex: /\/$/,
  formatRangeStart: (start) => `${start}〜`,
  titles: {
    dashboard: COMMON_LABELS.dashboard,
  },
  timeouts: {
    elementVisible: 15000,
    loadingDetach: 5000,
    clearLoadingDetach: 3000,
    apiResponse: 10000,
    filterSettle: 500,
    uiDebounce: 300,
    shortTick: 50,
  },
  labels: {
    gachaListLink: "ガチャ一覧",
    toggleSidebar: COMMON_LABELS.toggleSidebar,
    breadcrumbNav: "breadcrumb",
    homeBreadcrumb: "ホーム",
    pageHeading: "アバター一覧",
    modelNameInput: "モデル名",
    searchButton: COMMON_LABELS.search,
    clearButton: COMMON_LABELS.clear,
    loadingMessage: "読み込み中",
    statusColumn: "ステータス",
    idColumn: "ID",
    modelNameColumn: "モデル名",
    limitedColumn: "期間限定",
    normalColumn: "ノーマル",
    limitedLabel: "期間限定",
    normalLabel: "ノーマル",
    initialSettingLabel: "初期設定",
    ...COMMON_PAGINATION_LABELS,
    noDataMessage: COMMON_MESSAGES.CMMSG47,
    paginationFirstPagePrefix: COMMON_PAGINATION.firstPagePrefix,
    formatRangeSuffix: (total) => `〜${total} 件`,
  },
  columnIndices: {
    id: 0,
    modelName: 1,
    status: 2,
    limited: 3,
    normal: 4,
  },
  selectors: {
    editIcon: "svg, i, .icon-edit",
    tableCell: "td",
    tableRows: "tbody tr:not(.ant-table-placeholder)",
    statusDropdown: 'button[role="combobox"]',
  },
  editAriaLabels: {
    limitedRegex: /の期間限定ガチャを編集/,
    normalRegex: /のノーマルガチャを編集/,
  },
  editHeadings: {
    limitedRegex: /の期間限定アバターガチャ/,
    normalRegex: /のノーマルアバターガチャ/,
  },
  filterOptions: {
    status: ["全て", "公開", "非公開"],
  },
  testInputs: {
    validModelName: "TestModel",
    get invalidModelName() {
      return `NOT_FOUND_${generateRandomString(6, true)}`;
    },
    specialChars: "@#$%^&*()",
    number: "12345",
    space: "   ",
    text: "TestName",
    spaceWithText: " Test ",
    textToDelete: "To be deleted",
  },
  searchTestCases: [
    { id: "6", type: "chữ", val: "TestName" },
    { id: "7", type: "số", val: "12345" },
    { id: "8", type: "ký tự đặc biệt", val: "@#$%^&*()" },
    { id: "9", type: "khoảng trắng đầu", val: " Test" },
    { id: "10", type: "khoảng trắng cuối", val: "Test " },
    { id: "11", type: "khoảng trắng giữa", val: "Te st" },
  ],
  pagination: {
    defaultPageSize: COMMON_PAGINATION.defaultItemsPerPage,
    ...COMMON_PAGINATION,
    emptyTextRegex: /^$/,
  },
};

export const aq100Data = gachaData;
