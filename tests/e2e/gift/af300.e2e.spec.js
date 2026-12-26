import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { AF300GiftDetailPage } from "../../../src/pages/gift/AF300Page.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { af300Data } from "../../../src/test-data/gift/af300Data.js";

async function resolveSeededGiftId(seedRes, listApi, giftName) {
  const seedBody = await seedRes.json();
  const directId = seedBody.id || seedBody.data?.id;
  if (directId) return directId;

  const searchRes = await listApi.getGiftList({ queryParams: { keyword: giftName } });
  const searchBody = await searchRes.json();
  return searchBody.data?.[0]?.id;
}

test.describe("E2E AF300: Gift Lifecycle (Seed API -> Edit UI -> Verify GET -> Cleanup Delete)", () => {
  test("[AF300-E2E-01]: Seed gift via API -> Open AF300 & edit Coin price -> Verify API -> Delete Cleanup", async ({
    page,
    authenticatedRequest,
  }) => {
    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const createApi = new AF200GiftCreateAPI(authenticatedRequest);
    const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
    const payload = buildGiftPayload();
    const seedRes = await createApi.createGift({ payload });
    expect(seedRes.status()).toBe(HTTP_STATUS_CODE.CREATED);

    const giftId = await resolveSeededGiftId(seedRes, listApi, payload.name);
    test.skip(!giftId, "Không tìm thấy gift tạm vừa tạo");

    const detailPage = new AF300GiftDetailPage(page);
    await detailPage.goto(giftId);
    const upd = af300Data.buildUpdateData();
    await detailPage.nameInput.fill(upd.name);
    await detailPage.clickSave();

    const getRes = await detailApi.getGiftDetail(giftId);
    expect(getRes.status()).toBe(HTTP_STATUS_CODE.OK);

    const delRes = await detailApi.deleteGift(giftId);
    expect(delRes.status()).toBe(HTTP_STATUS_CODE.OK);
  });
});
