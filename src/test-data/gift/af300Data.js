/**
 * Test Data & Selectors cho màn hình AF300 — Gift Manage: Gift Update / Delete (ギフト更新・削除)
 * Nguồn Spec: Google Sheet AF300 + AF500 + CMR50
 */
export const af300Data = {
  routes: {
    giftList: "/gifts",
    giftDetail: (id) => `/gifts/detail/${id}`,
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    action: 10000,
    suiteTimeout: 90000,
  },
  selectors: {
    pageRoot: "main, body",
    breadcrumb: "nav[aria-label='breadcrumb'], .breadcrumb",
    breadcrumbGiftList: "nav[aria-label='breadcrumb'] a[href*='/gifts'], .breadcrumb a[href*='/gifts']",
    animationTypeRadio: (val) => `#animation_type-${val}`,
    nameInput: "input[placeholder='ギフト名を入力してください']",
    fileInputs: "input[type='file']",
    fileInputIndices: {
      icon: 0,
      content: 1,
    },
    statusRadio: (val) => `#status-${val}`,
    sortOrderInput: "input[type='text']:not([placeholder])",
    priceInput: "input[placeholder='値段を入力してください']",
    categoryDropdown: "button[role='combobox']",
    dropdownOptions: "[role='option']",
    addCategoryBtn: "[data-testid='add-category-popover-btn']",
    popoverCategoryNameInput: "[data-testid='popover-category-name-input']",
    popoverCategorySubmitBtn: "button:has-text('追加する')",
    saveBtn: "button:has-text('保存')",
    cancelBtn: "button:has-text('キャンセル')",
    deleteBtn: "button:has-text('削除')",
    modal: "[role='dialog'], [role='alertdialog']",
    modalCancelBtn: "[role='dialog'] button:has-text('キャンセル'), [role='alertdialog'] button:has-text('キャンセル')",
    modalOkBtn: "[role='dialog'] button:has-text('OK'), [role='alertdialog'] button:has-text('OK'), [role='dialog'] button:has-text('はい')",
    previewCloseBtn: "button:has-text('閉じる')",
    fileDeleteBtn: "button:has-text('削除')",
  },
  labels: {
    btnSave: "保存",
    btnCancel: "キャンセル",
    btnDelete: "削除",
  },
  animationTypes: {
    normal: "1",
    shutter: "2",
    continuous: "3",
  },
  assets: {
    sampleIconPath: "src/test-data/assets/test_banner.png",
  },
  fileUploadInvalidPayloads: {
    emptyPng: { name: "empty.png", mimeType: "image/png", buffer: Buffer.alloc(0) },
    invalidTxt: { name: "invalid.txt", mimeType: "text/plain", buffer: Buffer.from("plain text") },
    invalidMp4: { name: "video.mp4", mimeType: "video/mp4", buffer: Buffer.from("fake mp4") },
    oversizedPng: { name: "oversized.png", mimeType: "image/png", buffer: Buffer.alloc(5 * 1024 * 1024 + 1024, 0) },
    validGif: {
      name: "anim.gif",
      mimeType: "image/gif",
      buffer: Buffer.from("GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;", "binary"),
    },
  },
  nameUpdateCases: [
    { tcId: "[AF300-11]", title: "Sửa tên hợp lệ (新ギフト10)", value: "新ギフト10" },
    { tcId: "[AF300-12]", title: "Biên đúng Max = 10 ký tự", value: "1234567890" },
    { tcId: "[AF300-13]", title: "Biên vượt Max = 11 ký tự", value: "12345678901" },
    { tcId: "[AF300-14]", title: "Space đầu/cuối (  Star  )", value: "  Star  " },
    { tcId: "[AF300-15]", title: "Toàn khoảng trắng", value: "   " },
    { tcId: "[AF300-17]", title: "Paste XSS payload không thực thi script", value: "<img src=x>" },
  ],
  sortOrderUpdateCases: [
    { tcId: "[AF300-35]", title: "Sửa sort_order hợp lệ (5)", value: "5" },
    { tcId: "[AF300-36]", title: "Nhập sort_order âm (-1)", value: "-1" },
    { tcId: "[AF300-37]", title: "Nhập sort_order thập phân (1.5)", value: "1.5" },
    { tcId: "[AF300-38]", title: "Nhập sort_order chữ (abc)", value: "abc" },
  ],
  priceUpdateCases: [
    { tcId: "[AF300-40]", title: "Auto-format dấu phẩy 3 số (123456)", value: "123456" },
    { tcId: "[AF300-41]", title: "Giá biên Min = 1", value: "1" },
    { tcId: "[AF300-42]", title: "Số 0 đầu (0100)", value: "0100" },
    { tcId: "[AF300-44]", title: "Số âm (-50)", value: "-50" },
    { tcId: "[AF300-45]", title: "Số thập phân (12.5)", value: "12.5" },
    { tcId: "[AF300-46]", title: "Chữ (abc)", value: "abc" },
  ],
  invalidRoutes: [
    { tcId: "[AF300-2]", title: "ID không tồn tại (999999)", id: "999999" },
    { tcId: "[AF300-3]", title: "ID sai định dạng (abc)", id: "abc" },
  ],
  buildUpdateData: (overrides = {}) => ({
    name: `U${Date.now().toString().slice(-6)}`,
    price: "300",
    ...overrides,
  }),
};
