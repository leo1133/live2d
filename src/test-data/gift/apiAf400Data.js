import { HTTP_STATUS_CODE } from "../../utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";

const { OK, CREATED, BAD_REQUEST, FORBIDDEN, NOT_FOUND, UNPROCESSABLE_ENTITY } = HTTP_STATUS_CODE;

/**
 * API Test Data cho AF400 — /gift/category/ & /gift/category/sort-order/{category_id}
 */
export const apiAf400Data = {
  createInvalidCases: [
    { tcId: "[AF400-API-07]", vpId: "STR-009", title: "name vượt 21 ký tự", payload: { name: generateRandomString(21, true) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-08]", vpId: "STR-002", title: "name toàn space", payload: { name: "   " }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-09]", vpId: "REQ-001", title: "Thiếu trường name", payload: {}, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-11]", vpId: "SEC-007", title: "XSS trong name", payload: { name: "<script>alert(1)</script>" }, expectedStatus: [OK, CREATED, BAD_REQUEST, FORBIDDEN, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-13]", vpId: "BODY-003", title: "JSON lỗi cú pháp", payload: '{"name":"X"', expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  updateInvalidCases: [
    { tcId: "[AF400-API-15]", vpId: "REQ-002", title: "Thiếu name khi cập nhật", useTargetId: true, payload: {}, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-16]", vpId: "STR-010", title: "name > 20 ký tự (21)", useTargetId: true, payload: { name: generateRandomString(21, true) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-17]", vpId: "PATH-003", title: "category_id không tồn tại", id: generateRandomNumber(900000, 9999999), payload: { name: `Cat_${generateRandomString(5)}` }, expectedStatus: [NOT_FOUND] },
    { tcId: "[AF400-API-18]", vpId: "PATH-002", title: "category_id sai kiểu (string)", id: generateRandomString(5), payload: { name: `Cat_${generateRandomString(5)}` }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  sortOrderInvalidCases: [
    { tcId: "[AF400-API-20]", vpId: "INT-007", title: "sort_order âm (-1)", useTargetId: true, payload: { new_sort_order: -1 }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-21]", vpId: "INT-003", title: "sort_order sai kiểu (string)", useTargetId: true, payload: { new_sort_order: generateRandomString(5) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF400-API-23]", vpId: "PATH-004", title: "category_id không tồn tại khi sort-order", id: generateRandomNumber(900000, 9999999), payload: { new_sort_order: 1 }, expectedStatus: [NOT_FOUND] },
  ],
  deleteInvalidCases: [
    { tcId: "[AF400-API-26]", vpId: "PATH-005", title: "Xóa category_id không tồn tại", id: generateRandomNumber(900000, 9999999), expectedStatus: [NOT_FOUND] },
    { tcId: "[AF400-API-27]", vpId: "PATH-006", title: "Xóa category_id sai kiểu (string)", id: generateRandomString(5), expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
};
