/**
 * Test Data & Selectors cho màn hình AF400 — Gift Manage: Gift Category (ギフトカテゴリ管理)
 * Nguồn Spec: Google Sheet AF400
 */
export const af400Data = {
  routes: {
    giftCategories: "/gifts/categories",
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    action: 10000,
    suiteTimeout: 90000,
  },
  selectors: {
    sidebarMenu: "a[href*='/gifts/categories']",
    breadcrumb: "nav[aria-label='breadcrumb'], .breadcrumb",
    createButton: "button:has-text('新規登録')",
    table: "main",
    tableRows: "button:has-text('(')",
    dragHandle: "main button[role='button']",
    categoryNameButton: "main button:has-text('(')",
    deleteButton: "[data-testid='category-delete-btn'], button[aria-label*='削除']",
    modal: "[role='dialog']",
    modalInput: "[role='dialog'] input",
    modalAddBtn: "[role='dialog'] button:has-text('追加')",
    modalSaveBtn: "[role='dialog'] button:has-text('保存')",
    modalCloseBtn: "[role='dialog'] button:has-text('キャンセル'), [role='dialog'] button[aria-label='Close']",
    alertDialog: "[role='alertdialog']",
    alertDialogCancelBtn: "[role='alertdialog'] button:has-text('キャンセル')",
    alertDialogConfirmBtn: "[role='alertdialog'] button:has-text('OK'), [role='alertdialog'] button:has-text('はい'), [role='alertdialog'] button:has-text('破棄'), [role='alertdialog'] button:last-child",
  },
  labels: {
    btnCreate: "新規登録",
    btnAdd: "追加",
    btnSave: "保存",
    emptyState: "CMMSG47",
  },
  createInvalidCases: [
    { tcId: "[AF400-21]", title: "Biên vượt Max = 21 ký tự", value: "123456789012345678901" },
    { tcId: "[AF400-22]", title: "Bỏ trống ô tên", value: "" },
    { tcId: "[AF400-23]", title: "Toàn khoảng trắng", value: "   " },
    { tcId: "[AF400-27]", title: "Bảo mật XSS trong ô tên", value: "<script>1</script>" },
  ],
  editValidationCases: [
    { tcId: "[AF400-30]", title: "Xóa trắng tên khi sửa", value: "" },
    { tcId: "[AF400-31]", title: "Nhập 21 ký tự khi sửa", value: "123456789012345678901" },
  ],
  dynamicHelpers: {
    uniqueCategoryName: (prefix = "Cat") => `${prefix}${Date.now().toString().slice(-6)}`,
    exact20CharName: () => `C${Date.now()}`.padEnd(20, "x").slice(0, 20),
    paddedCategoryName: () => `  P${Date.now().toString().slice(-5)}  `,
  },
};
