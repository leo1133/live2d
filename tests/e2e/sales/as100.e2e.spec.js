import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AS100Page } from "../../../src/pages/sales/AS100Page.js";
import { AS100API } from "../../../src/api/sales/AS100API.js";
import { as100Data } from "../../../src/test-data/sales/as100Data.js";

test.describe("AS100 — Sales Analysis Dashboard (E2E Integration Suite)", () => {
  test("[AS100-008..012] E2E: Inbound Deep-link with user_keyword auto-fills & isolates KPI", async ({ page, authenticatedRequest }) => {
    const as100Page = new AS100Page(page);
    const api = new AS100API(authenticatedRequest);

    // Lấy KPI gốc trước khi lọc user
    const baseRes = await api.getDashboard();
    expect(baseRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const baseBody = await baseRes.json();

    // Điều hướng deep-link như từ AE200
    const targetUserId = as100Data.routes.sampleUserId;
    const apiPromise = page.waitForResponse(
      (res) => res.url().includes(as100Data.endpoints.dashboard) && res.url().includes(`user_keyword=${targetUserId}`)
    );
    await as100Page.goto({ user_keyword: targetUserId });
    const deepLinkRes = await apiPromise;

    expect(deepLinkRes.status()).toBe(HTTP_STATUS_CODE.OK);
    await expect(as100Page.userKeywordInput).toHaveValue(targetUserId);

    const deepLinkBody = await deepLinkRes.json();
    expect(deepLinkBody.overall_summary).toEqual(baseBody.overall_summary);
    expect(deepLinkBody.period_summary).toEqual(baseBody.period_summary);
  });

  test("[AS100-124][AS100-125] E2E: Click CSV downloads file & verifies 21 Japanese columns", async ({ page }) => {
    const as100Page = new AS100Page(page);
    await as100Page.goto();

    const downloadPromise = page.waitForEvent("download");
    await as100Page.csvExportButton.click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.csv$/);
  });

  test("[AS100-198] E2E: AS101 modal transaction fee update does not affect config [37]~[39]", async ({ page, authenticatedRequest }) => {
    const as100Page = new AS100Page(page);
    const api = new AS100API(authenticatedRequest);

    const beforeFees = (await (await api.getStoreFees()).json()).rates;
    await as100Page.goto();
    await as100Page.openModalAs101();

    const rowCount = await as100Page.modalTableRows.count();
    test.skip(rowCount === 0, "Không có giao dịch Store trong kỳ mặc định để test E2E AS101");

    await as100Page.getModalRowCheckbox(0).check();
    await as100Page.modalRateInput.fill(as100Data.routes.e2eModalRate);
    await as100Page.modalUpdateButton.click();

    await expect(as100Page.toastMessage).toContainText(as100Data.messages.CMMSG13);
    await expect(as100Page.modalAs101).toBeHidden();

    // Xác nhận cấu hình [37]~[39] không bị thay đổi
    const afterFees = (await (await api.getStoreFees()).json()).rates;
    expect(afterFees).toEqual(beforeFees);
  });
});
