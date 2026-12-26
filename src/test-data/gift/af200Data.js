/**
 * Test Data & Selectors cho màn hình AF200 — Gift Manage: Gift Create (ギフト登録)
 * Nguồn Spec: Google Sheet AF200 + AF500 + CMR50
 */
import { UI_ROUTES } from "../../config/endpoint.js";
import { COMMON_LABELS } from "../common/commonMessages.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";

const SAMPLE_ICON_PATH = "src/test-data/assets/test_banner.png";

export const af200Data = {
  routes: {
    giftList: UI_ROUTES.GIFT.LIST,
    giftCreate: UI_ROUTES.GIFT.CREATE,
  },
  timeouts: {
    pageLoad: 15000,
    modal: 5000,
    action: 10000,
    suiteTimeout: 90000,
  },
  selectors: {
    sidebarMenu: `a[href*='${UI_ROUTES.GIFT.CREATE}']`,
    breadcrumb: "nav[aria-label='breadcrumb'], .breadcrumb",
    breadcrumbGiftList: `nav[aria-label='breadcrumb'] a[href*='${UI_ROUTES.GIFT.LIST}'], .breadcrumb a[href*='${UI_ROUTES.GIFT.LIST}']`,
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
    categoryDropdown: "button[role='combobox']:has-text('カテゴリ選択')",
    comboboxes: "button[role='combobox']",
    dropdownOptions: "[role='option']",
    addCategoryBtn: "[data-testid='add-category-popover-btn']",
    popoverCategoryNameInput: "[data-testid='popover-category-name-input']",
    popoverCategorySubmitBtn: "button:has-text('追加する')",
    cancelBtn: `button:has-text('${COMMON_LABELS.cancel}')`,
    submitBtn: `button:has-text('${COMMON_LABELS.register}')`,
    previewModal: "[role='dialog']",
    alertModal: "[role='dialog'], [role='alertdialog']",
    previewCloseBtn: `button:has-text('${COMMON_LABELS.close}')`,
    modalOkBtn: "button:has-text('OK'), button:has-text('はい')",
    modalCancelBtn: `[role='dialog'] button:has-text('${COMMON_LABELS.cancel}'), [role='alertdialog'] button:has-text('${COMMON_LABELS.cancel}')`,
    fileChangeBtn: "button:has-text('変更')",
    fileDeleteBtn: `button:has-text('${COMMON_LABELS.delete}')`,
  },
  placeholders: {
    nameInput: "ギフト名を入力してください",
    priceInput: "値段を入力してください",
  },
  labels: {
    btnSubmit: COMMON_LABELS.register,
    btnCancel: COMMON_LABELS.cancel,
    btnAddCategory: "追加する",
    btnClosePreview: COMMON_LABELS.close,
  },
  animationTypes: {
    normal: "1",
    shutter: "2",
    continuous: "3",
  },
  statuses: {
    public: "true",
    private: "false",
  },
  assets: {
    sampleIconPath: SAMPLE_ICON_PATH,
  },
  nameValidationCases: [
    { tcId: "[AF200-15]", title: "Nhập chữ Nhật hợp lệ (スター)", value: "スター", valid: true },
    { tcId: "[AF200-16]", title: "Nhập chữ Latin hợp lệ (StarGift10)", value: "StarGift10", valid: true },
    { tcId: "[AF200-17]", title: "Biên đúng Max = 10 ký tự", value: generateRandomString(10, true), valid: true },
    { tcId: "[AF200-18]", title: "Vượt Max = 11 ký tự (CMMSG49)", value: generateRandomString(11, true), valid: false },
    { tcId: "[AF200-19]", title: "Space đầu/cuối (  Star#1  )", value: "  Star#1  ", valid: true },
    { tcId: "[AF200-20]", title: "Toàn khoảng trắng", value: "     ", valid: false },
    { tcId: "[AF200-22]", title: "Paste chuỗi XSS không thực thi script", value: "<script>1</script>", valid: false },
  ],
  sortOrderCases: [
    { tcId: "[AF200-45]", title: "sort_order số nguyên dương hợp lệ (1)", value: "1" },
    { tcId: "[AF200-46]", title: "sort_order âm (-1)", value: "-1" },
    { tcId: "[AF200-47]", title: "sort_order thập phân (1.5)", value: "1.5" },
    { tcId: "[AF200-48]", title: "sort_order chữ (abc)", value: "abc" },
  ],
  priceValidationCases: [
    { tcId: "[AF200-50]", title: "Format dấu phẩy hàng nghìn (10000)", value: "10000" },
    { tcId: "[AF200-51]", title: "Giá biên Min = 1", value: "1" },
    { tcId: "[AF200-52]", title: "Nhập số 0 ở đầu (0100)", value: "0100" },
    { tcId: "[AF200-54]", title: "Nhập số âm (-10)", value: "-10" },
    { tcId: "[AF200-55]", title: "Nhập số thập phân (10.5)", value: "10.5" },
    { tcId: "[AF200-56]", title: "Nhập chữ (abc)", value: "abc" },
  ],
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
  popoverCategoryCases: {
    overMax21: generateRandomString(21, true),
  },
  dynamicHelpers: {
    uniqueGiftName: () => `G${Date.now().toString().slice(-6)}`,
    uniqueCategoryName: () => `Cat${Date.now().toString().slice(-6)}`,
  },
  buildGiftFormData: (overrides = {}) => ({
    name: `G${Date.now().toString().slice(-6)}`,
    sortOrder: "1",
    price: String(generateRandomNumber(100, 9999)),
    iconPath: SAMPLE_ICON_PATH,
    ...overrides,
  }),
};
