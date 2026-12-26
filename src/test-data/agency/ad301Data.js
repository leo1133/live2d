/**
 * Dữ liệu tĩnh và cấu hình kiểm thử giao diện cho màn hình AD301_Agency Information (事務所詳細_詳細)
 * Áp dụng nguyên tắc Zero-Hardcoding (Rule 05 Section 5.4) & Ranh giới đỏ số 9
 */

import { COMMON_MESSAGES, COMMON_LABELS } from "../common/commonMessages.js";
import { AGENCY_COMMON } from "../common/agencyCommonData.js";
import { generateRandomString, generateRandomNumber, generateRandomEmail } from "../../utils/helpers.js";

const generateRandomDigits = (length) =>
  Array.from({ length }, () => generateRandomNumber(0, 9)).join("");

export const ad301Data = {
  routes: {
    detail: (agencyId = 1) => `/agencies/detail/${agencyId}?tab=detail`,
    detailUrlRegex: (agencyId = 1) => new RegExp(`/agencies/detail/${agencyId}`),
    revenueTabRegex: /agencies\/detail\/\d+.*tab=revenue/,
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
    tabDetail: '[role="tab"]:has-text("詳細")',
    tabLiverList: '[role="tab"]:has-text("ライバー一覧")',
    tabRevenue: '[role="tab"]:has-text("売上")',
    nameInput: 'input[name="name"], input#name',
    codeInput: 'input[name="code"], input#code',
    contactNameInput: 'input[name="contact_name"], input#contact_name',
    contactPhoneInput: 'input[name="contact_phone"], input#contact_phone',
    contactEmailInput: 'input[name="contact_email"], input#contact_email',
    logoFileInput: 'input[type="file"][accept*="image"]',
    selectLogoButton: AGENCY_COMMON.selectors.selectLogoButton,
    logoPreview: '.logo-preview, img[alt="Agency Logo"]',
    statusDropdown: 'select[name="status"], [data-testid="status-select"]',
    statusConfirmModal: '.modal, [role="dialog"], [role="alertdialog"]',
    deleteConfirmModal: '.modal, [role="dialog"], [role="alertdialog"]',
    nameError: AGENCY_COMMON.selectors.nameError,
    codeError: AGENCY_COMMON.selectors.codeError,
    contactNameError: AGENCY_COMMON.selectors.contactNameError,
    contactPhoneError: AGENCY_COMMON.selectors.contactPhoneError,
    contactEmailError: AGENCY_COMMON.selectors.contactEmailError,
    toastNotification: '.toast, [role="alert"]:not(#__next-route-announcer__), .notification, [data-slot="toast"]',
  },

  labels: {
    pageTitle: "事務所詳細",
    breadcrumbs: AGENCY_COMMON.labels.detailBreadcrumbs,
    sidebarMenu: "事務所管理",
    breadcrumbNav: "breadcrumb",
    tabDetail: "詳細",
    tabLiverList: "ライバー一覧",
    tabRevenue: "売上",
    nameLabel: "事務所名",
    codeLabel: "事務所ID",
    logoLabel: "事務所ロゴ",
    contactNameLabel: AGENCY_COMMON.labels.contactNameLabel,
    contactPhoneLabel: "電話番号",
    contactEmailLabel: "メールアドレス",
    statusLabel: "ステータス",
    btnSave: COMMON_LABELS.save,
    btnDelete: COMMON_LABELS.delete,
    btnChangePassword: "パスワード変更",
    btnSelectImage: "画像を選択",
    btnSelectImageRegex: /画像(を選択|をアップロード|アップロード)/,
    statusActive: "利用中",
    statusInactive: "停止中",
    modalConfirmDelete: COMMON_LABELS.delete,
    modalConfirmDeleteRegex: /削除/,
    modalConfirmStatus: "停止する",
    modalConfirmStatusRegex: /停止|確認/,
    modalCancel: COMMON_LABELS.cancel,
    modalCancelRegex: /キャンセル/,
  },

  placeholders: {
    name: AGENCY_COMMON.placeholders.name,
    code: AGENCY_COMMON.placeholders.code,
    contactName: AGENCY_COMMON.placeholders.contactName,
    contactPhone: AGENCY_COMMON.placeholders.contactPhone,
    contactEmail: AGENCY_COMMON.placeholders.contactEmail,
    password: "新しいパスワードを入力してください",
  },

  messages: {
    updateSuccess: "事務所情報を更新しました。", // MSG61
    deleteSuccess: "事務所を削除しました。", // MSG62
    deleteConfirm: /削除.*取り消せません|本当に削除しますか/, // MSG66
    statusChangeConfirm: /停止.*所属ライバー|停止/, // MSG65
    emailChangePending: "確認メールを送信しました。メール内のリンクから手続きを完了してください。", // PEM4 info
    notFound: COMMON_MESSAGES.CMMSG3,
    permissionDenied: COMMON_MESSAGES.CMMSG5,
    duplicateName: AGENCY_COMMON.messages.duplicateName, // CMMSG57
    duplicateCode: AGENCY_COMMON.messages.duplicateCode, // MSG15
    emptyFieldSuffix: COMMON_MESSAGES.CMMSG29,
    nameRequired: /(は空欄にできません。|文字数が足りません)/,
    tooLongSuffix: AGENCY_COMMON.messages.tooLongSuffix, // CMMSG49
    tooShortCode: AGENCY_COMMON.messages.tooShortCode, // CMMSG52
    tooShortPhone: AGENCY_COMMON.messages.tooShortPhone, // CMMSG52
    invalidCodeFormat: COMMON_MESSAGES.CMMSG55,
    invalidEmailFormat: COMMON_MESSAGES.CMMSG47_EMAIL,
    invalidPhoneFormat: COMMON_MESSAGES.CMMSG50,
    passwordHistoryConstraint: "過去3回以内に使用したパスワードは設定できません。", // MSG261
  },

  timeouts: {
    uiSettle: 300,
  },

  sampleData: {
    agencyId: 1,
    name: "テスト事務所_AD301",
    updatedName: "新事務所2026",
    updatedContactName: "佐藤 健太郎",
    code: "ad301test01",
    contactName: "佐藤 健",
    contactPhone: `090${generateRandomDigits(8)}`,
    contactEmail: generateRandomEmail(true),
    newValidEmail: generateRandomEmail(true),
    newPasswordValid: "Password123!",
    shortCode: generateRandomString(2, true).toLowerCase(),
    spaceCode: "ag 01",
    minContactName: generateRandomString(1),
    validPhone: `090${generateRandomDigits(8)}`,
    minPhone: generateRandomDigits(5),
    maxPhone: generateRandomDigits(20),
    shortPhone: generateRandomDigits(4),
    invalidEmail: "invalid-email",
  },
  statusValues: {
    active: "1",
    inactive: "2",
  },
  attributes: {
    tabState: "data-state",
    activeState: "active",
  },
};
