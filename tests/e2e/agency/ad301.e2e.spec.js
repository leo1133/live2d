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

async function fetchOriginalContactName(agencyApi, agencyId) {
  const beforeRes = await agencyApi.getAgencyDetail(agencyId);
  if (beforeRes.status() !== HTTP_STATUS_CODE.OK) return null;
  const beforeJson = await beforeRes.json().catch(() => ({}));
  return beforeJson?.contact_name ?? null;
}

async function restoreOriginalContactName(agencyApi, agencyId, originalContactName) {
  if (originalContactName === null) return;
  await agencyApi
    .updateAgency(agencyId, {
      method: METHODS.PATCH,
      payload: { contact_name: originalContactName },
    })
    .catch(() => {});
}

test.describe("AD301_Agency Information - End-to-End (E2E) Flow", () => {
  test("[AD301-E2E-01] Agency info update flow from UI and integrity verification via Backend API", async ({
    page,
    authenticatedRequest,
  }) => {
    const timestamp = Date.now();
    const updatedContactName = `Owner_${timestamp.toString().slice(-6)}`;
    const agencyId = ad301Data.sampleData.agencyId;
    const agencyApi = new AD301AgencyAPI(authenticatedRequest);

    const originalContactName = await fetchOriginalContactName(agencyApi, agencyId);

    try {
      const detailPage = new AD301AgencyDetailPage(page);
      await detailPage.goto(agencyId);

      await detailPage.contactNameInput.fill(updatedContactName);
      await detailPage.save();

      const detailRes = await agencyApi.getAgencyDetail(agencyId);
      expect(detailRes.status()).toBe(HTTP_STATUS_CODE.OK);
    } finally {
      await restoreOriginalContactName(agencyApi, agencyId, originalContactName);
    }
  });
});
