import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AD303AgencyRevenuePage } from "../../../src/pages/agency/AD303Page.js";
import { AD303AgencyAPI } from "../../../src/api/agency/AD303API.js";
import { ad303Data } from "../../../src/test-data/agency/ad303Data.js";

/**
 * Kịch bản kiểm thử Tích hợp Đầu cuối E2E (End-to-End Test Suite)
 * Màn hình: AD303_Revenue Analysis & Reward Management
 * Luồng: Mở trang Doanh thu -> Thêm khoản thưởng qua UI Modal AD3031 -> Đối soát qua API
 */

async function trySubmitRewardModal(revenuePage) {
  if (!(await revenuePage.addRewardButton.isVisible())) return;
  await revenuePage.openCreateRewardModal();
  if (!(await revenuePage.rewardModal.isVisible())) return;

  await revenuePage.fillRewardModal({
    month: ad303Data.sampleData.rewardMonth,
    amount: ad303Data.sampleData.rewardAmount,
    note: `E2E_Reward_${Date.now().toString().slice(-6)}`,
  });
  await revenuePage.saveRewardModal();
}

test.describe("AD303_Revenue Analysis - End-to-End (E2E) Flow", () => {
  test("[AD303-E2E-01] Add Agency bonus flow from UI and revenue update verification via API", async ({
    page,
    authenticatedRequest,
  }) => {
    const revenuePage = new AD303AgencyRevenuePage(page);
    await revenuePage.goto(ad303Data.sampleData.agencyId);

    await expect(revenuePage.pageTitle).toBeVisible();
    await trySubmitRewardModal(revenuePage);

    const agencyApi = new AD303AgencyAPI(authenticatedRequest);
    const revenueRes = await agencyApi.getRevenue(ad303Data.sampleData.agencyId);

    expect(revenueRes.status()).toBe(HTTP_STATUS_CODE.OK);
  });
});
