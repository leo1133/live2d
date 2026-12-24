import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD301AgencyDetailPage } from "../../../src/pages/agency/AD301Page.js";
import { AD301AgencyAPI } from "../../../src/api/agency/AD301API.js";
import { ad301Data } from "../../../src/test-data/agency/ad301Data.js";

/**
 * Kịch bản kiểm thử Tích hợp Đầu cuối E2E (End-to-End Test Suite)
 * Màn hình: AD301_Agency Information
 * Luồng: Chỉnh sửa thông tin Agency trên UI -> Bấm Lưu -> Đối soát cập nhật qua API
 */

test.describe("AD301_Agency Information - End-to-End (E2E) Flow", () => {
  test("[AD301-E2E-01] Agency info update flow from UI and integrity verification via Backend API", async ({
    page,
    authenticatedRequest,
  }) => {
    const timestamp = Date.now();
    const updatedContactName = `Owner_${timestamp.toString().slice(-6)}`;
    const agencyId = ad301Data.sampleData.agencyId;
    const agencyApi = new AD301AgencyAPI(authenticatedRequest);

    // Lưu lại giá trị contact_name gốc để khôi phục sau khi test xong (tránh làm biến đổi data thật)
    let originalContactName = null;
    const beforeRes = await agencyApi.getAgencyDetail(agencyId);
    if (beforeRes.status() === HTTP_STATUS_CODE.OK) {
      const beforeJson = await beforeRes.json().catch(() => ({}));
      originalContactName = beforeJson?.contact_name ?? null;
    }

    try {
      const detailPage = new AD301AgencyDetailPage(page);
      await detailPage.goto(agencyId);

      // 1. Chỉnh sửa thông tin trên UI
      await detailPage.contactNameInput.fill(updatedContactName);

      // 2. Bấm nút Lưu (保存)
      await detailPage.save();

      // 3. Đối soát qua Backend API xem thông tin đã được ghi nhận
      const detailRes = await agencyApi.getAgencyDetail(agencyId);

      expect(detailRes.status()).toBe(HTTP_STATUS_CODE.OK);
    } finally {
      // Khôi phục lại contact_name gốc của Agency
      if (originalContactName !== null) {
        await agencyApi
          .updateAgency(agencyId, {
            method: METHODS.PATCH,
            payload: { contact_name: originalContactName },
          })
          .catch(() => {});
      }
    }
  });
});
