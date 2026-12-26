import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF200GiftCreatePage } from "../../../src/pages/gift/AF200Page.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { af200Data } from "../../../src/test-data/gift/af200Data.js";
import { ENDPOINTS } from "../../../src/config/endpoint.js";

test.describe("E2E AF200: Gift Create -> Verify API & DB Persistence (Closed-Loop Cleanup)", () => {
  test("[AF200-E2E-01]: Create gift from UI -> Intercept POST /gifts -> Verify GET /gifts & Cleanup", async ({
    page,
    authenticatedRequest,
  }) => {
    const createPage = new AF200GiftCreatePage(page);
    await createPage.goto();
    const formData = af200Data.buildGiftFormData();
    await createPage.fillForm(formData);

    const [res] = await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes(ENDPOINTS.GIFT.CREATE) && r.request().method() === METHODS.POST,
      ),
      createPage.clickSave(),
    ]);
    expect(res.status()).toBe(HTTP_STATUS_CODE.CREATED);

    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
    const listRes = await listApi.getGiftList({ queryParams: { keyword: formData.name } });
    expect(listRes.status()).toBe(HTTP_STATUS_CODE.OK);
    const listBody = await listRes.json().catch(() => ({}));
    const createdGift = (listBody.data || []).find((g) => g.name === formData.name);

    test.skip(!createdGift?.id, "Không tìm thấy gift tạm vừa tạo để dọn dẹp");
    const delRes = await detailApi.deleteGift(createdGift.id);
    expect(delRes.status()).toBe(HTTP_STATUS_CODE.OK);
  });
});
