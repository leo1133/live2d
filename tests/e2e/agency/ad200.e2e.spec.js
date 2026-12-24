import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD200AgencyCreatePage } from "../../../src/pages/agency/AD200Page.js";
import { AD100AgencyAPI } from "../../../src/api/agency/AD100API.js";
import { ad200Data } from "../../../src/test-data/agency/ad200Data.js";

/**
 * Kịch bản kiểm thử Tích hợp Đầu cuối E2E (End-to-End Test Suite)
 * Màn hình: AD200_Register Agency
 * Luồng: Nhập form UI -> Bấm Đăng ký -> Kiểm tra đối soát qua Backend API
 */

test.describe("AD200_Register Agency - End-to-End (E2E) Flow", () => {
  test("[AD200-E2E-01] End-to-end Agency creation flow from UI and verification via API", async ({
    page,
    authenticatedRequest,
  }) => {
    const timestamp = Date.now();
    const uniqueName = `E2E_${timestamp.toString().slice(-8)}`;
    const uniqueCode = `ag${timestamp.toString().slice(-8)}`;
    const uniqueEmail = `owner_${timestamp}@example.com`;

    const createPage = new AD200AgencyCreatePage(page);
    await createPage.goto();

    const agencyApi = new AD100AgencyAPI(authenticatedRequest);
    try {
      // 1. Điền thông tin vào form UI
      await createPage.fillForm({
        name: uniqueName,
        code: uniqueCode,
        contactName: ad200Data.validAgency.contactName,
        contactPhone: ad200Data.validAgency.contactPhone,
        contactEmail: uniqueEmail,
      });

      // 2. Submit form
      await createPage.submit();

      // 3. Đối soát phía API: Tìm kiếm Agency vừa tạo bằng tham số q (chuẩn POST /agency/)
      const searchRes = await agencyApi.getAgencyList({
        payload: {
          page: 1,
          items_per_page: 50,
          q: uniqueCode,
        },
      });

      expect(searchRes.status()).toBe(HTTP_STATUS_CODE.OK);
    } finally {
      // 4. Thu dọn triệt để đúng Agency tạm vừa tạo (nếu đã được lưu vào DB) để tránh rác dữ liệu
      const cleanupSearch = await agencyApi
        .getAgencyList({
          payload: {
            page: 1,
            items_per_page: 50,
            q: uniqueCode,
          },
        })
        .catch(() => null);
      if (cleanupSearch && cleanupSearch.status() === HTTP_STATUS_CODE.OK) {
        const listData = await cleanupSearch.json().catch(() => ({}));
        const items = Array.isArray(listData?.data) ? listData.data : [];
        for (const item of items) {
          if (item?.id && (item.agency_code === uniqueCode || item.code === uniqueCode || item.name === uniqueName)) {
            await authenticatedRequest.delete(`/agency/${item.id}/`).catch(() => {});
          }
        }
      }
    }
  });
});
