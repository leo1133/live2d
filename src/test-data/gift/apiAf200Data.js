import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";

const {
  OK,
  CREATED,
  BAD_REQUEST,
  FORBIDDEN,
  NOT_FOUND,
  UNSUPPORTED_MEDIA_TYPE,
  UNPROCESSABLE_ENTITY,
} = HTTP_STATUS_CODE;

export const DEFAULT_GIFT_CATEGORY_ID = Number(process.env.DEFAULT_GIFT_CATEGORY_ID) || 22;
export const DEFAULT_GIFT_ICON_KEY =
  process.env.TEST_GIFT_ICON_KEY || "gift_data/icon/no9c1gnm_20250718100123638025.jpg";
export const DEFAULT_GIFT_IMAGE_KEY =
  process.env.TEST_GIFT_IMAGE_KEY || "gift_data/image/Logo_MDC_20260423023820905635.png";

/**
 * API Test Data cho AF200 — POST /gift/, POST /gift/category/
 */
export const buildGiftPayload = (overrides = {}) => {
  const uniqueSuffix = `${Date.now().toString().slice(-5)}${generateRandomNumber(0, 9)}`;
  return {
    name: `G${uniqueSuffix}`,
    icon: DEFAULT_GIFT_ICON_KEY,
    icon_name: `icon_${uniqueSuffix}.jpg`,
    image: DEFAULT_GIFT_IMAGE_KEY,
    image_name: `image_${uniqueSuffix}.png`,
    category_id: DEFAULT_GIFT_CATEGORY_ID,
    price: generateRandomNumber(100, 999),
    sort_order: generateRandomNumber(1, 999),
    status: true,
    animation_type: 1,
    ...overrides,
  };
};

export const apiAf200Data = {
  contentTypeCases: [
    { tcId: "[AF200-API-05]", vpId: "CT-003", title: "Thiếu Content-Type header", headers: {}, payload: "raw_body", expectedStatus: [BAD_REQUEST, UNSUPPORTED_MEDIA_TYPE, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-06]", vpId: "CT-005", title: "Content-Type: text/plain không hỗ trợ", headers: { "Content-Type": CONTENT_TYPE.TEXT_PLAIN }, payload: "plain text", expectedStatus: [BAD_REQUEST, UNSUPPORTED_MEDIA_TYPE, UNPROCESSABLE_ENTITY] },
  ],
  bodyStructureCases: [
    { tcId: "[AF200-API-07]", vpId: "BODY-002", title: "Body là plain text", payload: "hello world", expectedStatus: [BAD_REQUEST, UNSUPPORTED_MEDIA_TYPE, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-08]", vpId: "BODY-003", title: "JSON thiếu ngoặc đóng", payload: '{"name":"Star"', expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-09]", vpId: "BODY-004", title: "JSON trailing comma", payload: '{"name":"Star",}', expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-10]", vpId: "BODY-006", title: "Empty body (không gửi body)", payload: {}, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-11]", vpId: "BODY-008", title: "Body = null", payload: null, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-12]", vpId: "BODY-009", title: "Body = Array", payload: [{ name: "Star" }], expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  happyPathCreateCases: [
    { tcId: "[AF200-API-13]", vpId: "CRE-001", title: "Tạo gift thường hợp lệ đầy đủ trường", overrides: { animation_type: 1, price: 250 } },
    { tcId: "[AF200-API-14]", vpId: "REQ-002", title: "Tạo gift thường không gửi category_id (null)", overrides: { animation_type: 1, price: 250, category_id: null } },
    { tcId: "[AF200-API-15]", vpId: "BIZ-01", title: "Tạo gift shutter giá 5000", overrides: { animation_type: 2, price: 5000, category_id: null } },
    { tcId: "[AF200-API-16]", vpId: "BIZ-01", title: "Tạo gift shutter giá 10000", overrides: { animation_type: 2, price: 10000, category_id: null } },
    { tcId: "[AF200-API-18]", vpId: "BIZ-03", title: "Tạo gift continuous giá 1000", overrides: { animation_type: 3, price: 1000, category_id: null } },
    { tcId: "[AF200-API-19]", vpId: "BIZ-03", title: "Tạo gift continuous giá 3000", overrides: { animation_type: 3, price: 3000, category_id: null } },
    { tcId: "[AF200-API-20]", vpId: "BIZ-03", title: "Tạo gift continuous giá 5000", overrides: { animation_type: 3, price: 5000, category_id: null } },
    { tcId: "[AF200-API-21]", vpId: "BIZ-03", title: "Tạo gift continuous giá 10000", overrides: { animation_type: 3, price: 10000, category_id: null } },
    { tcId: "[AF200-API-32]", vpId: "STR-008", title: "Tạo gift name đúng 10 ký tự UTF-8", overrides: { name: "あいうえおかきくけこ", price: 100 } },
    { tcId: "[AF200-API-34]", vpId: "STR-005", title: "Tạo gift name có space đầu/cuối tự trim", overrides: { name: "  Star  ", price: 100 } },
    { tcId: "[AF200-API-35]", vpId: "INT-005", title: "Tạo gift biên Min price = 1", overrides: { price: 1 } },
    { tcId: "[AF200-API-44]", vpId: "ENUM-001", title: "Tạo gift với status = false (非公開)", overrides: { status: false, price: 100 } },
    { tcId: "[AF200-API-47]", vpId: "CRE-004", title: "Client gửi id read-only bị server ignore", overrides: { id: generateRandomNumber(900000, 9999999), price: 100 } },
  ],
  animationTypeInvalidCases: [
    { tcId: "[AF200-API-17]", vpId: "BIZ-02", title: "shutter giá ngoài [5000, 10000] (250)", animation_type: 2, price: 250, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-22]", vpId: "BIZ-04", title: "continuous giá ngoài list (2000)", animation_type: 3, price: 2000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-23]", vpId: "BIZ-05", title: "shutter gửi kèm category_id", animation_type: 2, price: 5000, category_id: 22, expectedStatus: [OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-24]", vpId: "BIZ-06", title: "shutter gửi kèm image", animation_type: 2, price: 5000, image: "gift_data/image/Logo_MDC_20260423023820905635.png", expectedStatus: [OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-46]", vpId: "ENUM-005", title: "animation_type ngoài enum", animation_type: generateRandomString(7), price: 1000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  fieldValidationCases: [
    { tcId: "[AF200-API-25]", vpId: "REQ-001", title: "Thiếu name", payload: { price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-26]", vpId: "REQ-002", title: "Thiếu price", payload: { name: "Star", sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-27]", vpId: "REQ-003", title: "Thiếu sort_order", payload: { name: "Star", price: 100 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-28]", vpId: "REQ-004", title: "Thiếu icon", payload: { name: "Star", price: 100, sort_order: 1, animation_type: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-29]", vpId: "REQ-005", title: "Thiếu image khi chọn animation_type=1", payload: { name: "Star", price: 100, sort_order: 1, icon: "gift_data/icon/test.jpg", animation_type: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-30]", vpId: "STR-001", title: "name rỗng", payload: { name: "", price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-31]", vpId: "STR-002", title: "name toàn space", payload: { name: "   ", price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-33]", vpId: "STR-009", title: "name vượt 10 ký tự (11)", payload: { name: generateRandomString(11, true), price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-36]", vpId: "INT-006", title: "price = 0", payload: { name: "Star", price: 0, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-37]", vpId: "INT-007", title: "price = -1", payload: { name: "Star", price: -1, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-38]", vpId: "INT-008", title: "price = 1.5", payload: { name: "Star", price: 1.5, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-39]", vpId: "INT-009", title: "price sai kiểu (string)", payload: { name: "Star", price: generateRandomString(5), sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-40]", vpId: "INT-012", title: "price overflow 32-bit", payload: { name: "Star", price: 2147483648, sort_order: 1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-41]", vpId: "INT-007", title: "sort_order = -1", payload: { name: "Star", price: 100, sort_order: -1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-42]", vpId: "INT-009", title: "sort_order sai kiểu (string)", payload: { name: "Star", price: 100, sort_order: generateRandomString(5) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-43]", vpId: "CRE-005", title: "category_id không tồn tại", payload: { name: "Star", price: 100, sort_order: 1, category_id: generateRandomNumber(900000, 9999999) }, expectedStatus: [BAD_REQUEST, NOT_FOUND, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-45]", vpId: "ENUM-004", title: "status ngoài enum", payload: { name: "Star", price: 100, sort_order: 1, status: generateRandomString(7) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-48]", vpId: "SEC-001", title: "SQLi trong name", payload: { name: "'; DROP TABLE gifts;--", price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, FORBIDDEN, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-49]", vpId: "SEC-007", title: "XSS trong name", payload: { name: "<script>alert(1)</script>", price: 100, sort_order: 1 }, expectedStatus: [BAD_REQUEST, FORBIDDEN, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-61]", vpId: "FILE-018", title: "Path traversal trong icon_name", payload: { name: "Star", price: 100, sort_order: 1, icon_name: "../../etc/passwd.png" }, expectedStatus: [BAD_REQUEST, FORBIDDEN, UNPROCESSABLE_ENTITY] },
  ],
  categoryInlineInvalidCases: [
    { tcId: "[AF200-API-65]", vpId: "STR-009", title: "name vượt 20 ký tự (21)", payload: { name: generateRandomString(21, true) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF200-API-66]", vpId: "STR-001", title: "name toàn space", payload: { name: "   " }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
};
