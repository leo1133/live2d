/**
 * Shared Form Selectors, Placeholders, Labels & Validation Messages for Agency Domain
 * Reused across AD100 (List), AD200 (Create), AD301 (Detail/Edit), AD303 (Revenue).
 */

export const AGENCY_COMMON = {
  labels: {
    contactNameLabel: "連絡先 オーナー名",
    detailBreadcrumbs: "＞ 事務所管理 ＞ 事務所詳細",
  },
  selectors: {
    selectLogoButton: 'label:has(input[type="file"])',
    nameError: '#name-error, [data-field="name"] .error-msg, div[data-slot="form-item"]:has(input[placeholder*="事務所名"]) [data-slot="form-message"]',
    codeError: '#code-error, [data-field="code"] .error-msg, div[data-slot="form-item"]:has(input[placeholder*="ID"]) [data-slot="form-message"]',
    contactNameError: '#contact_name-error, [data-field="contact_name"] .error-msg, div[data-slot="form-item"]:has(input[placeholder*="オーナー名"]) [data-slot="form-message"]',
    contactPhoneError: '#contact_phone-error, [data-field="contact_phone"] .error-msg, div[data-slot="form-item"]:has(input[placeholder*="電話番号"]) [data-slot="form-message"]',
    contactEmailError: '#contact_email-error, [data-field="contact_email"] .error-msg, div[data-slot="form-item"]:has(input[placeholder*="メールアドレス"]) [data-slot="form-message"]',
  },
  placeholders: {
    name: "事務所名を入力してください",
    code: "IDを入力してください",
    contactName: "オーナー名を入力してください",
    contactPhone: "電話番号を入力してください",
    contactEmail: "メールアドレスを入力してください",
  },
  messages: {
    duplicateName: "事務所名は既に存在しています。", // CMMSG57
    duplicateCode: "この事務所IDは既に使用されています。", // MSG15
    tooLongSuffix: "は文字数が多すぎます。20文字以内で入力してください。", // CMMSG49
    tooShortCode: "事務所IDは文字数が足りません。3文字以上で入力してください。", // CMMSG52
    tooShortPhone: "電話番号は文字数が足りません。5文字以上で入力してください。", // CMMSG52
  },
};
