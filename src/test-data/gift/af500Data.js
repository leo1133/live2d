/**
 * Test Data & Selectors cho AF500 — GIFT Animation Type (演出種類)
 * Nguồn Spec: Google Sheet AF500
 */
import { UI_ROUTES } from "../../config/endpoint.js";
import { COMMON_LABELS } from "../common/commonMessages.js";
import { generateRandomNumber } from "../../utils/helpers.js";

export const af500Data = {
  routes: {
    giftList: UI_ROUTES.GIFT.LIST,
    giftCreate: UI_ROUTES.GIFT.CREATE,
    giftDetail: UI_ROUTES.GIFT.DETAIL,
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    suiteTimeout: 90000,
  },
  selectors: {
    pageRoot: "main, body",
    animationTypeRadio: (val) => `#animation_type-${val}`,
    priceInput: "input[placeholder='値段を入力してください']",
    categoryDropdown: "button[role='combobox']:has-text('カテゴリ選択')",
    fileInputs: "input[type='file']",
    fileInputIndices: {
      icon: 0,
      content: 1,
    },
    searchInput: "input[placeholder*='ギフト名']",
    filterAnimationType: "button[role='combobox']:has-text('全て演出種類')",
    comboboxes: "button[role='combobox']",
    comboboxIndices: {
      category: 0,
      status: 1,
      animationType: 2,
    },
    dropdownOptions: "[role='option']",
    table: "table",
    tableRows: "tbody tr",
    searchBtn: `button:has-text('${COMMON_LABELS.search}')`,
    clearBtn: `button:has-text('${COMMON_LABELS.clear}')`,
  },
  labels: {
    defaultAnimationType: "全て演出種類",
    statusPublic: "公開",
    animationLabels: ["通常演出", "シャッター演出", "継続演出"],
  },
  animationTypes: {
    normal: 1,
    shutter: 2,
    continuous: 3,
  },
  get samplePrice() {
    return String(generateRandomNumber(100, 9999));
  },
  shutterPrices: ["5000", "10000"],
  continuousPrices: ["1000", "3000", "5000", "10000"],
  filterCases: [
    { tcId: "[AF500-15]", label: "通常演出", value: 1 },
    { tcId: "[AF500-16]", label: "シャッター演出", value: 2 },
    { tcId: "[AF500-17]", label: "継続演出", value: 3 },
  ],
};
