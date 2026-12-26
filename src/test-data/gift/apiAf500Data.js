import { HTTP_STATUS_CODE } from "../../utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../utils/helpers.js";
import { DEFAULT_GIFT_CATEGORY_ID, DEFAULT_GIFT_IMAGE_KEY } from "./apiAf200Data.js";
import { af500Data } from "./af500Data.js";

const { OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY } = HTTP_STATUS_CODE;
const { normal, shutter, continuous } = af500Data.animationTypes;

/**
 * API Test Data cho AF500 — animation_type trên POST /gift/, PATCH /gift/{id}/ & GET /gift/
 */
export const apiAf500Data = {
  createValidCases: [
    { tcId: "[AF500-API-03]", vpId: "CRE-001", title: "Tạo gift normal (1) giá hợp lệ", overrides: { animation_type: normal, price: generateRandomNumber(100, 999) } },
    { tcId: "[AF500-API-04]", vpId: "BIZ-01", title: "Tạo gift shutter (2) giá 5000", overrides: { animation_type: shutter, price: 5000, category_id: null } },
    { tcId: "[AF500-API-05]", vpId: "BIZ-01", title: "Tạo gift shutter (2) giá 10000", overrides: { animation_type: shutter, price: 10000, category_id: null } },
    { tcId: "[AF500-API-09]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 1000", overrides: { animation_type: continuous, price: 1000, category_id: null } },
    { tcId: "[AF500-API-10]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 3000", overrides: { animation_type: continuous, price: 3000, category_id: null } },
    { tcId: "[AF500-API-11]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 5000", overrides: { animation_type: continuous, price: 5000, category_id: null } },
    { tcId: "[AF500-API-12]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 10000", overrides: { animation_type: continuous, price: 10000, category_id: null } },
  ],
  createBoundaryCases: [
    { tcId: "[AF500-API-15]", vpId: "BIZ-05", title: "Cố tình gửi category_id cho shutter", overrides: { animation_type: shutter, price: 5000, category_id: DEFAULT_GIFT_CATEGORY_ID }, expectedStatus: [OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-16]", vpId: "BIZ-06", title: "Cố tình gửi image cho shutter", overrides: { animation_type: shutter, price: 5000, category_id: null, image: DEFAULT_GIFT_IMAGE_KEY }, expectedStatus: [OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-17]", vpId: "BIZ-07", title: "Cố tình gửi category_id cho continuous", overrides: { animation_type: continuous, price: 1000, category_id: DEFAULT_GIFT_CATEGORY_ID }, expectedStatus: [OK, CREATED, BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  createInvalidPriceCases: [
    { tcId: "[AF500-API-06]", vpId: "BIZ-02", title: "shutter giá 1000", animation_type: shutter, price: 1000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-07]", vpId: "BIZ-02", title: "shutter giá 3000", animation_type: shutter, price: 3000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-08]", vpId: "BIZ-02", title: "shutter giá 0", animation_type: shutter, price: 0, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-13]", vpId: "BIZ-04", title: "continuous giá 500", animation_type: continuous, price: 500, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-14]", vpId: "BIZ-04", title: "continuous giá 2000", animation_type: continuous, price: 2000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-18]", vpId: "ENUM-004", title: "animation_type ngoài enum", animation_type: generateRandomString(7), price: 1000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
    { tcId: "[AF500-API-19]", vpId: "ENUM-005", title: "animation_type tên enum viết hoa thay vì số", animation_type: Object.keys(af500Data.animationTypes)[1].toUpperCase(), price: 5000, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
  filterCases: [
    { tcId: "[AF500-API-20]", vpId: "ENUM-001", title: "GET /gift/?animation_type=1 (normal)", queryParams: { animation_type: normal }, expectedStatus: [OK] },
    { tcId: "[AF500-API-21]", vpId: "ENUM-002", title: "GET /gift/?animation_type=2 (shutter)", queryParams: { animation_type: shutter }, expectedStatus: [OK] },
    { tcId: "[AF500-API-22]", vpId: "ENUM-003", title: "GET /gift/?animation_type=3 (continuous)", queryParams: { animation_type: continuous }, expectedStatus: [OK] },
    { tcId: "[AF500-API-23]", vpId: "RESP-001", title: "GET /gift/ mặc định (all)", queryParams: {}, expectedStatus: [OK] },
    { tcId: "[AF500-API-24]", vpId: "ENUM-004", title: "GET /gift/?animation_type ngoài enum", queryParams: { animation_type: generateRandomString(5) }, expectedStatus: [BAD_REQUEST, UNPROCESSABLE_ENTITY] },
  ],
};
