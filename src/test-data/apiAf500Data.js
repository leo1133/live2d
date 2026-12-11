/**
 * API Test Data cho AF500 — animation_type trên POST /gift/, PATCH /gift/{id}/ & GET /gift/
 */
export const apiAf500Data = {
  createValidCases: [
    { tcId: "[AF500-API-03]", vpId: "CRE-001", title: "Tạo gift normal (1) giá 350", overrides: { animation_type: 1, price: 350 } },
    { tcId: "[AF500-API-04]", vpId: "BIZ-01", title: "Tạo gift shutter (2) giá 5000", overrides: { animation_type: 2, price: 5000, category_id: null } },
    { tcId: "[AF500-API-05]", vpId: "BIZ-01", title: "Tạo gift shutter (2) giá 10000", overrides: { animation_type: 2, price: 10000, category_id: null } },
    { tcId: "[AF500-API-09]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 1000", overrides: { animation_type: 3, price: 1000, category_id: null } },
    { tcId: "[AF500-API-10]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 3000", overrides: { animation_type: 3, price: 3000, category_id: null } },
    { tcId: "[AF500-API-11]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 5000", overrides: { animation_type: 3, price: 5000, category_id: null } },
    { tcId: "[AF500-API-12]", vpId: "BIZ-03", title: "Tạo gift continuous (3) giá 10000", overrides: { animation_type: 3, price: 10000, category_id: null } },
  ],
  createBoundaryCases: [
    { tcId: "[AF500-API-15]", vpId: "BIZ-05", title: "Cố tình gửi category_id cho shutter", overrides: { animation_type: 2, price: 5000, category_id: 22 }, expectedStatus: [200, 201, 400, 422] },
    { tcId: "[AF500-API-16]", vpId: "BIZ-06", title: "Cố tình gửi image cho shutter", overrides: { animation_type: 2, price: 5000, category_id: null, image: "gift_data/image/Logo_MDC_20260423023820905635.png" }, expectedStatus: [200, 201, 400, 422] },
    { tcId: "[AF500-API-17]", vpId: "BIZ-07", title: "Cố tình gửi category_id cho continuous", overrides: { animation_type: 3, price: 1000, category_id: 22 }, expectedStatus: [200, 201, 400, 422] },
  ],
  createInvalidPriceCases: [
    { tcId: "[AF500-API-06]", vpId: "BIZ-02", title: "shutter giá 1000", animation_type: 2, price: 1000, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-07]", vpId: "BIZ-02", title: "shutter giá 3000", animation_type: 2, price: 3000, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-08]", vpId: "BIZ-02", title: "shutter giá 0", animation_type: 2, price: 0, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-13]", vpId: "BIZ-04", title: "continuous giá 500", animation_type: 3, price: 500, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-14]", vpId: "BIZ-04", title: "continuous giá 2000", animation_type: 3, price: 2000, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-18]", vpId: "ENUM-004", title: 'animation_type="special"', animation_type: "special", price: 1000, expectedStatus: [400, 422] },
    { tcId: "[AF500-API-19]", vpId: "ENUM-005", title: 'animation_type="SHUTTER"', animation_type: "SHUTTER", price: 5000, expectedStatus: [400, 422] },
  ],
  filterCases: [
    { tcId: "[AF500-API-20]", vpId: "ENUM-001", title: "GET /gift/?animation_type=1 (normal)", queryParams: { animation_type: 1 }, expectedStatus: [200] },
    { tcId: "[AF500-API-21]", vpId: "ENUM-002", title: "GET /gift/?animation_type=2 (shutter)", queryParams: { animation_type: 2 }, expectedStatus: [200] },
    { tcId: "[AF500-API-22]", vpId: "ENUM-003", title: "GET /gift/?animation_type=3 (continuous)", queryParams: { animation_type: 3 }, expectedStatus: [200] },
    { tcId: "[AF500-API-23]", vpId: "RESP-001", title: "GET /gift/ mặc định (all)", queryParams: {}, expectedStatus: [200] },
    { tcId: "[AF500-API-24]", vpId: "ENUM-004", title: "GET /gift/?animation_type=abc ngoài enum", queryParams: { animation_type: "abc" }, expectedStatus: [400, 422] },
  ],
};
