/**
 * Dữ liệu tĩnh và cấu hình kiểm thử giao diện cho màn hình AD200_Register Agency (事務所新規登録)
 * Áp dụng nguyên tắc Zero-Hardcoding (Rule 05 Section 5.4) & Ranh giới đỏ số 9
 */

import { COMMON_MESSAGES, COMMON_LABELS } from "../common/commonMessages.js";
import { AGENCY_COMMON } from "../common/agencyCommonData.js";
import { generateRandomString, generateRandomNumber, generateRandomEmail } from "../../utils/helpers.js";
import { UI_ROUTES } from "../../config/endpoint.js";

const generateRandomDigits = (length) =>
  Array.from({ length }, () => generateRandomNumber(0, 9)).join("");

export const ad200Data = {
  routes: {
    create: UI_ROUTES.AGENCY.CREATE,
    buildQuery: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          searchParams.append(k, String(v));
        }
      });
      const str = searchParams.toString();
      return str ? `?${str}` : "";
    },
  },

  // 100% Selectors tĩnh được quy hoạch tập trung (Zero Raw Selectors inline trong POM/Spec)
  selectors: {
    breadcrumb: '.breadcrumb, nav[aria-label="breadcrumb" i], [aria-label="Breadcrumb" i]',
    pageHeading: "h1, h2",
    nameInput: 'input[name="name"], input#name',
    codeInput: 'input[name="code"], input#code',
    codeHint: '.hint, .form-text, [data-testid="code-hint"]',
    contactNameInput: 'input[name="contact_name"], input#contact_name',
    contactPhoneInput: 'input[name="contact_phone"], input#contact_phone',
    contactEmailInput: 'input[name="contact_email"], input#contact_email',
    logoFileInput: 'input[type="file"][accept*="image"]',
    selectLogoButton: AGENCY_COMMON.selectors.selectLogoButton,
    logoPreview: '.logo-preview, img[alt="Agency Logo"], [data-testid="logo-preview"]',
    removeLogoButton: 'button[aria-label="Remove logo"], .btn-remove-logo, [data-testid="remove-logo"]',
    cancelModal: '.modal, [role="dialog"], [role="alertdialog"]',
    nameError: AGENCY_COMMON.selectors.nameError,
    codeError: AGENCY_COMMON.selectors.codeError,
    contactNameError: AGENCY_COMMON.selectors.contactNameError,
    contactPhoneError: AGENCY_COMMON.selectors.contactPhoneError,
    contactEmailError: AGENCY_COMMON.selectors.contactEmailError,
    toastNotification: '.toast, [role="alert"]:not(#__next-route-announcer__), .notification, [data-slot="toast"]',
  },

  labels: {
    pageTitle: "事務所登録",
    sampleSpecialName: "テスト事務所 & Co. #1",
    pageTitleRegex: /事務所(新規)?登録/,
    breadcrumbs: "事務所登録",
    breadcrumbNav: "breadcrumb",
    sidebarMenu: "事務所管理",
    sidebarSubmenu: "事務所登録",
    nameLabel: "事務所名",
    codeLabel: "事務所ID",
    logoLabel: "事務所ロゴ",
    contactNameLabel: AGENCY_COMMON.labels.contactNameLabel,
    contactPhoneLabel: "電話番号",
    contactEmailLabel: "メールアドレス",
    btnSelectImage: "画像を選択",
    btnSelectImageRegex: /画像(を選択|をアップロード|アップロード)/,
    btnCancel: COMMON_LABELS.cancel,
    btnSubmit: COMMON_LABELS.register,
    btnDiscard: /はい|破棄/,
    btnKeepEditing: /いいえ|キャンセル/,
  },

  placeholders: {
    name: AGENCY_COMMON.placeholders.name,
    code: AGENCY_COMMON.placeholders.code,
    contactName: AGENCY_COMMON.placeholders.contactName,
    contactPhone: AGENCY_COMMON.placeholders.contactPhone,
    contactEmail: AGENCY_COMMON.placeholders.contactEmail,
  },

  hints: {
    code: "・使用可能文字：英文字、数字 \n ・文字数制限：3 〜 20文字",
    codeKeyword: "使用可能文字：英文字、数字",
  },

  messages: {
    success: "事務所を登録しました。", // MSG60
    cancelConfirm: /本当に進みますか？|入力内容が保存されていません/, // MSG67
    permissionDenied: COMMON_MESSAGES.CMMSG5,
    duplicateName: AGENCY_COMMON.messages.duplicateName, // CMMSG57
    duplicateCode: AGENCY_COMMON.messages.duplicateCode, // MSG15
    duplicateEmail: "このメールアドレスは既に登録されています。", // MSG14
    emptyFieldSuffix: COMMON_MESSAGES.CMMSG29,
    nameRequired: /(は空欄にできません。|文字数が足りません)/,
    tooLongSuffix: AGENCY_COMMON.messages.tooLongSuffix, // CMMSG49
    tooShortCode: AGENCY_COMMON.messages.tooShortCode, // CMMSG52
    tooShortPhone: AGENCY_COMMON.messages.tooShortPhone, // CMMSG52
    invalidCodeFormat: COMMON_MESSAGES.CMMSG55, // CMMSG55
    invalidEmailFormat: COMMON_MESSAGES.CMMSG47_EMAIL, // CMMSG47
    invalidPhoneFormat: COMMON_MESSAGES.CMMSG50, // CMMSG50
  },

  validAgency: {
    name: "AutoTest_Agency",
    code: "autotestag01",
    contactName: "山田 太郎",
    contactPhone: `090${generateRandomDigits(8)}`,
    contactEmail: generateRandomEmail(true),
    logoFileName: "test_logo.png",
    tempName: "Temporary Text",
    dirtyFormName: "Dirty Form Agency",
    invalidPhoneAlpha: "090-ABCD-1234",
    validEmailJp: `${generateRandomString(8)}@${generateRandomString(6)}.jp`,
  },

  boundaryCases: {
    nameMin: generateRandomString(1),
    nameMax: generateRandomString(20),
    nameOver: generateRandomString(21),
    codeMin: generateRandomString(3, true).toLowerCase(),
    codeMax: generateRandomString(20, true).toLowerCase(),
    codeUnder: generateRandomString(2, true).toLowerCase(),
    codeOver: generateRandomString(21, true).toLowerCase(),
    contactNameMin: generateRandomString(1),
    contactNameMax: generateRandomString(20),
    contactNameOver: generateRandomString(21),
    phoneMin: generateRandomDigits(5),
    phoneMax: generateRandomDigits(20),
    phoneUnder: generateRandomDigits(4),
    phoneOver: generateRandomDigits(21),
    invalidCodes: ["Agency_01", "東京01", "agency 01", "agency@01"],
    invalidPhones: ["090-abcd-efgh", "090123456a", "０９０１２３４５６７８"],
    invalidEmails: ["plainaddress", "test@", "@example.com", "test..123@example.com"],
  },
};
