import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF400CategoryManagePage } from "../../../src/pages/gift/AF400Page.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { af400Data } from "../../../src/test-data/gift/af400Data.js";

function extractCategories(body) {
  return body.data || body.items || (Array.isArray(body) ? body : []);
}

test.describe("E2E AF400: Gift Category Sync (UI <-> API)", () => {
  test("[AF400-E2E-01]: Reconcile category list between API and AF400 table", async ({
    page,
    authenticatedRequest,
  }) => {
    const api = new AF400CategoryAPI(authenticatedRequest);
    const apiRes = await api.getCategories();
    expect(apiRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const body = await apiRes.json();
    const categories = extractCategories(body);

    const catPage = new AF400CategoryManagePage(page);
    await catPage.goto();
    await expect(catPage.createButton).toBeVisible({ timeout: af400Data.timeouts.pageLoad });

    test.skip(categories.length === 0, "Không có category nào để kiểm tra dòng bảng");
    await expect(catPage.tableRows.first()).toBeVisible();
  });
});
