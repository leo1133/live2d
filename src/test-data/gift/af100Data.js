import { COMMON_MESSAGES, COMMON_LABELS, COMMON_PAGINATION } from "../common/commonMessages.js";
import { UI_ROUTES } from "../../config/endpoint.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";

export const af100Data = {
  routes: {
    giftList: UI_ROUTES.GIFT.LIST,
    giftCreate: UI_ROUTES.GIFT.CREATE,
    buildGiftListQuery: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return qs ? `${UI_ROUTES.GIFT.LIST}?${qs}` : UI_ROUTES.GIFT.LIST;
    },
  },
  paginationConfig: {
    defaultPageSize: COMMON_PAGINATION.defaultItemsPerPage,
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    action: 10000,
    suiteTimeout: 90000,
  },
  selectors: {
    sidebarMenu: `a[href='${UI_ROUTES.GIFT.LIST}'][data-sidebar='menu-button']`,
    breadcrumb: "nav[aria-label='breadcrumb'], .breadcrumb",
    breadcrumbHome: "nav[aria-label='breadcrumb'] a, .breadcrumb a",
    searchInput: "input[placeholder*='ギフト名']",
    clearSearchIcon: "[data-testid='gift-search-clear']",
    categoryDropdown: "button[role='combobox']:has-text('全てカテゴリー')",
    statusDropdown: "button[role='combobox']:has-text('全てステータス')",
    animationTypeDropdown: "button[role='combobox']:has-text('全て演出種類')",
    comboboxes: "button[role='combobox']",
    comboboxIndices: {
      category: 0,
      status: 1,
      animationType: 2,
    },
    dropdownOptions: "[role='option']",
    dataTable: "table",
    tableHeaders: "thead th",
    tableRows: "tbody tr",
    tableCell: "td",
    editButton: `button[aria-label*='編集'], a[href*='${UI_ROUTES.GIFT.LIST}/']`,
    deleteButton: `button[aria-label*='${COMMON_LABELS.delete}']`,
    deleteModal: "[role='dialog'], [role='alertdialog']",
    emptyState: `text=${COMMON_MESSAGES.CMMSG47}`,
    paginationContainer: "nav[aria-label='pagination']",
    columns: {
      id: 0,
      icon: 1,
      name: 2,
      status: 3,
      category: 4,
      price: 5,
      animationType: 6,
      creator: 7,
      createdAt: 8,
      updatedAt: 9,
      actions: 10,
    },
  },
  placeholders: {
    searchInput: "ギフト名・ギフトID・ギフト値段",
  },
  labels: {
    tabTitle: "商品管理｜ギフト管理",
    sidebarParent: "ギフト管理",
    sidebarItem: "ギフト一覧",
    btnSearch: COMMON_LABELS.search,
    btnClear: COMMON_LABELS.clear,
    btnCreate: COMMON_LABELS.create,
    defaultCategory: "全てカテゴリー",
    defaultStatus: "全てステータス",
    defaultAnimationType: "全て演出種類",
    emptyState: COMMON_MESSAGES.CMMSG47,
    paginationPrev: "<<前",
    paginationNext: "次>>",
    paginationFirst: "<<",
    paginationLast: ">>",
    modalCancel: COMMON_LABELS.cancel,
    priceHeader: "値段",
    validStatuses: ["公開", "非公開"],
    validAnimationTypes: ["通常演出", "シャッター演出", "継続演出"],
    errorPermission: COMMON_MESSAGES.CMMSG5,
    errorServer: COMMON_MESSAGES.CMMSG1,
  },
  tableHeadersList: [
    { tcId: "[AF100-42]", name: "ID" },
    { tcId: "[AF100-43]", name: "ギフト名" },
    { tcId: "[AF100-44]", name: "ステータス" },
    { tcId: "[AF100-45]", name: "カテゴリ" },
    { tcId: "[AF100-46]", name: "値段" },
    { tcId: "[AF100-47]", name: "演出種類" },
    { tcId: "[AF100-48]", name: "作成者" },
    { tcId: "[AF100-49]", name: "作成日" },
    { tcId: "[AF100-50]", name: "変更日" },
  ],
  searchInputCases: [
    { tcId: "[AF100-13]", title: "Nhập chữ Nhật (ハート)", value: "ハート" },
    { tcId: "[AF100-14]", title: "Nhập chữ Latin (Heart)", value: "Heart" },
    { tcId: "[AF100-15]", title: "Nhập số (1000)", value: "1000" },
    {
      tcId: "[AF100-16]",
      title: "Nhập ký tự đặc biệt (!@#$%)",
      value: "!@#$%",
    },
    {
      tcId: "[AF100-17]",
      title: "Nhập khoảng trắng đầu/cuối (  Star  )",
      value: "  Star  ",
    },
  ],
  statusOptions: [
    { tcId: "[AF100-30]", label: "公開", value: "public" },
    { tcId: "[AF100-31]", label: "非公開", value: "private" },
    { tcId: "[AF100-32]", label: "全てステータス", value: "" },
  ],
  animationTypeOptions: [
    { tcId: "[AF100-34]", label: "通常演出", value: "normal" },
    { tcId: "[AF100-35]", label: "シャッター演出", value: "shutter" },
    { tcId: "[AF100-36]", label: "継続演出", value: "continuous" },
  ],
  paginationTamperingCases: [
    {
      tcId: "[AF100-76]",
      title: "URL Tampering ?page=<negative>",
      query: { page: String(-generateRandomNumber(1, 100)) },
    },
    {
      tcId: "[AF100-77]",
      title: "URL Tampering ?page=<out_of_range>",
      query: { page: String(generateRandomNumber(90000, 999999)) },
    },
    {
      tcId: "[AF100-78]",
      title: "URL Tampering ?page=<non_numeric>",
      query: { page: generateRandomString(5) },
    },
  ],
  sampleKeywords: {
    get deepLinkKeyword() {
      return `Gift_${generateRandomString(5)}`;
    },
    deepLinkStatus: "public",
    get reloadKeyword() {
      return `Reload_${generateRandomString(5)}`;
    },
    get pasteKeyword() {
      return `Paste_${generateRandomString(5)}`;
    },
  },
  dynamicHelpers: {
    nonExistentKeyword: () => `NoGift_${Date.now()}`,
  },
};
