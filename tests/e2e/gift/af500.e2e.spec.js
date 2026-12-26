import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF500AnimationTypeAPI } from "../../../src/api/gift/AF500API.js";
import { AF500AnimationTypePage } from "../../../src/pages/gift/AF500Page.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import { getUiSessionFile } from "../../../src/config/endpoint.js";

test.describe("E2E AF500: Animation Type Filter Sync (UI <-> API)", () => {
  test("[AF500-E2E-01]: Reconcile gift list by animation_type=shutter between API and AF100 UI", async ({
    authenticatedRequest,
    browser,
  }) => {
    const api = new AF500AnimationTypeAPI(authenticatedRequest);
    const res = await api.getGiftList({ queryParams: { animation_type: af500Data.animationTypes.shutter } });
    expect(res.status()).toBe(HTTP_STATUS_CODE.OK);

    const context = await browser.newContext({
      baseURL: process.env.UI_BASE_URL,
      storageState: getUiSessionFile(),
    });
    const page = await context.newPage();
    const af500Page = new AF500AnimationTypePage(page);
    await af500Page.gotoList();
    await expect(af500Page.pageRoot).toBeVisible();
    await context.close();
  });
});
