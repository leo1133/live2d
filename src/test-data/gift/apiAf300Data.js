import { HTTP_STATUS_CODE, CONTENT_TYPE } from "../../utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";

const {
  OK,
  BAD_REQUEST,
  FORBIDDEN,
  NOT_FOUND,
  UNSUPPORTED_MEDIA_TYPE,
  UNPROCESSABLE_ENTITY,
} = HTTP_STATUS_CODE;

/**
 * API Test Data cho AF300 — GET/PATCH/DELETE /gift/{gift_id}/
 */
export const apiAf300Data = {
  sampleInputs: {
    utf8Name10Chars: "あいうえおかきくけこ",
  },
  invalidDetailIds: [
    { tcId: "[AF300-API-05]", vpId: "PATH-002", title: "ID không tồn tại", id: generateRandomNumber(900000, 9999999), expectedStatus: [NOT_FOUND] },
    { tcId: "[AF300-API-06]", vpId: "PATH-004", title: "ID âm (-1)", id: -1, expectedStatus: [BAD_REQUEST, NOT_FOUND, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-07]", vpId: "PATH-005", title: "ID là chữ (string)", id: generateRandomString(5), expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-08]", vpId: "PATH-011", title: "SQLi trong Path", id: "1%20OR%201=1", expectedStatus: [BAD_REQUEST, FORBIDDEN, NOT_FOUND, UNPROCESSABLE_ENTITY] },
  ],
  patchContentTypeCases: [
    { tcId: "[AF300-API-13]", vpId: "CT-003", title: "PATCH thiếu Content-Type header", headers: {}, payload: "raw_body", expectedStatus: [BAD_REQUEST, UNSUPPORTED_MEDIA_TYPE, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-14]", vpId: "CT-005", title: "PATCH sai Content-Type: text/plain", headers: { "Content-Type": CONTENT_TYPE.TEXT_PLAIN }, payload: "plain text", expectedStatus: [BAD_REQUEST, UNSUPPORTED_MEDIA_TYPE, UNPROCESSABLE_ENTITY] },
  ],
  patchInvalidCases: [
    { tcId: "[AF300-API-15]", vpId: "BODY-003", title: "JSON thiếu ngoặc đóng", payload: '{"name":"X"', expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-16]", vpId: "BODY-004", title: "JSON trailing comma", payload: '{"name":"X",}', expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-17]", vpId: "UPD-009", title: "PATCH body rỗng {}", payload: {}, expectedStatus: [OK, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-21]", vpId: "BIZ-02", title: "shutter giá ngoài [5000,10000] (250)", payload: { animation_type: 2, price: 250 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-23]", vpId: "BIZ-04", title: "continuous giá ngoài list (2000)", payload: { animation_type: 3, price: 2000 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-25]", vpId: "STR-009", title: "name vượt 10 ký tự (11)", payload: { name: generateRandomString(11, true) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-26]", vpId: "UPD-013", title: "name = null", payload: { name: null }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-27]", vpId: "STR-001", title: 'name = ""', payload: { name: "" }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-28]", vpId: "INT-007", title: "price = -50", payload: { price: -50 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-29]", vpId: "INT-008", title: "price = 12.5", payload: { price: 12.5 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-30]", vpId: "INT-009", title: "price sai kiểu (string)", payload: { price: generateRandomString(5) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-31]", vpId: "INT-007", title: "sort_order = -1", payload: { sort_order: -1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-32]", vpId: "ENUM-004", title: "status ngoài enum", payload: { status: generateRandomString(7) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF300-API-40]", vpId: "SEC-007", title: "Stored XSS trong name", payload: { name: "<img src=x onerror=alert(1)>" }, expectedStatus: [BAD_REQUEST, FORBIDDEN, UNPROCESSABLE_ENTITY] },
  ],
  deleteInvalidCases: [
    { tcId: "[AF300-API-46]", vpId: "DEL-004", title: "Xóa ID không tồn tại", id: generateRandomNumber(900000, 9999999), expectedStatus: [NOT_FOUND] },
    { tcId: "[AF300-API-47]", vpId: "DEL-005", title: "Xóa ID sai định dạng (string)", id: generateRandomString(5), expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
};
