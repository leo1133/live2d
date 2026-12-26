/**
 * Test Data & Selectors cho màn hình AF400 — Gift Manage: Gift Category (ギフトカテゴリ管理)
 * Nguồn Spec: Google Sheet AF400
 */
import { UI_ROUTES } from "../../config/endpoint.js";
import { COMMON_MESSAGES, COMMON_LABELS } from "../common/commonMessages.js";
import { generateRandomString } from "../../utils/helpers.js";

export const af400Data = {
  routes: {
    giftCategories: UI_ROUTES.GIFT.CATEGORIES,
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    action: 10000,
    suiteTimeout: 90000,
  },
  selectors: {
    sidebarMenu: `a[href*='${UI_ROUTES.GIFT.CATEGORIES}']`,
    breadcrumb: "nav[aria-label='breadcrumb'], .breadcrumb",
    createButton: `button:has-text('${COMMON_LABELS.create}')`,
    table: "main",
    tableRows: "button:has-text('(')",
    dragHandle: "main button[role='button']",
    categoryNameButton: "main button:has-text('(')",
    deleteButton: `[data-testid='category-delete-btn'], button[aria-label*='${COMMON_LABELS.delete}']`,
    modal: "[role='dialog']",
    modalInput: "[role='dialog'] input",
    modalAddBtn: `[role='dialog'] button:has-text('${COMMON_LABELS.add}')`,
    modalSaveBtn: `[role='dialog'] button:has-text('${COMMON_LABELS.save}')`,
    modalCloseBtn: `[role='dialog'] button:has-text('${COMMON_LABELS.cancel}'), [role='dialog'] button[aria-label='Close']`,
    alertDialog: "[role='alertdialog']",
    alertDialogCancelBtn: `[role='alertdialog'] button:has-text('${COMMON_LABELS.cancel}')`,
    alertDialogConfirmBtn: "[role='alertdialog'] button:has-text('OK'), [role='alertdialog'] button:has-text('はい'), [role='alertdialog'] button:has-text('破棄'), [role='alertdialog'] button:last-child",
  },
  labels: {
    btnCreate: COMMON_LABELS.create,
    btnAdd: COMMON_LABELS.add,
    btnSave: COMMON_LABELS.save,
    emptyState: COMMON_MESSAGES.CMMSG47,
  },
  createInvalidCases: [
    { tcId: "[AF400-21]", title: "Biên vượt Max = 21 ký tự", value: generateRandomString(21, true) },
    { tcId: "[AF400-22]", title: "Bỏ trống ô tên", value: "" },
    { tcId: "[AF400-23]", title: "Toàn khoảng trắng", value: "   " },
    { tcId: "[AF400-27]", title: "Bảo mật XSS trong ô tên", value: "<script>1</script>" },
  ],
  editValidationCases: [
    { tcId: "[AF400-30]", title: "Xóa trắng tên khi sửa", value: "" },
    { tcId: "[AF400-31]", title: "Nhập 21 ký tự khi sửa", value: generateRandomString(21, true) },
  ],
  dynamicHelpers: {
    uniqueCategoryName: (prefix = "Cat") => `${prefix}${Date.now().toString().slice(-6)}`,
    exact20CharName: () => `C${Date.now()}`.padEnd(20, "x").slice(0, 20),
    paddedCategoryName: () => `  P${Date.now().toString().slice(-5)}  `,
  },
};
