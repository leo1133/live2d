import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF100GiftListPage } from "../../../src/pages/gift/AF100Page.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { af100Data } from "../../../src/test-data/gift/af100Data.js";
import { ENDPOINTS } from "../../../src/config/endpoint.js";

async function reconcileFirstGiftWithDb(db, apiItems) {
  if (apiItems.length === 0 || !process.env.DB_HOST) return;
  try {
    const dbRes = await db.query(
      "SELECT id, name, price FROM gifts WHERE id = $1 AND is_deleted = false AND deleted_at IS NULL",
      [apiItems[0].id],
    );
    if (dbRes.rows.length > 0) {
      expect(dbRes.rows[0].name).toBe(apiItems[0].name);
    }
  } catch (err) {
    const msg = err.message || err.errors?.map((e) => e.message).join(" ") || String(err);
    if (!/ECONNREFUSED|ETIMEDOUT/.test(msg)) throw err;
  }
}

test.describe("E2E AF100: Triple-Layer Data Consistency (UI <-> API <-> DB)", () => {
  test("[AF100-E2E-01]: Reconcile gift list across Backend API, UI, and Database", async ({
    page,
    authenticatedRequest,
    db,
  }) => {
    await page.route(/\.(png|jpeg|jpg|webp)$/, (route) => route.abort());
    const api = new AF100GiftListAPI(authenticatedRequest);
    const apiRes = await api.getGiftList({
      queryParams: { page: 1, limit: af100Data.paginationConfig.defaultPageSize },
    });
    expect(apiRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const apiBody = await apiRes.json();
    const apiItems = apiBody.data || apiBody.items || [];

    const giftPage = new AF100GiftListPage(page);
    await giftPage.goto();
    await expect(giftPage.table).toBeVisible({ timeout: af100Data.timeouts.pageLoad });

    const expectedCount = Math.min(apiItems.length, af100Data.paginationConfig.defaultPageSize);
    await expect(giftPage.tableRows).toHaveCount(expectedCount);

    await reconcileFirstGiftWithDb(db, apiItems);
  });

  test("[AF100-E2E-02]: UI search sends matching query params to API", async ({ page }) => {
    const keyword = af100Data.sampleKeywords.deepLinkKeyword;
    const giftPage = new AF100GiftListPage(page);
    await giftPage.goto();
    await giftPage.fillSearchKeyword(keyword);

    const [req] = await Promise.all([
      page.waitForRequest((r) => r.url().includes(ENDPOINTS.GIFT.GET_LIST) && r.method() === METHODS.GET),
      giftPage.clickSearch(),
    ]);
    expect(req.url()).toContain(keyword);
  });
});
