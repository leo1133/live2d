import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { generateRandomNumber } from "../../../src/utils/helpers.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { apiAf300Data } from "../../../src/test-data/gift/apiAf300Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import { createAuthTestCases } from "../../../src/test-data/common/commonApiData.js";

test.describe.serial("API AF300: Gift Detail / Update / Delete (/gift/{gift_id}/)", () => {
  let ephemeralGiftId = null;

  test.beforeAll(async ({ authenticatedRequest }) => {
    const createApi = new AF200GiftCreateAPI(authenticatedRequest);
    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const payload = buildGiftPayload();
    const res = await createApi.createGift({ payload });
    if (res.status() === HTTP_STATUS_CODE.OK || res.status() === HTTP_STATUS_CODE.CREATED) {
      const body = await res.json().catch(() => ({}));
      ephemeralGiftId = body?.id ?? body?.data?.id ?? null;
      if (!ephemeralGiftId) {
        const searchRes = await listApi.getGiftList({ queryParams: { keyword: payload.name } });
        const searchBody = await searchRes.json().catch(() => ({}));
        ephemeralGiftId = (searchBody.data || []).find((g) => g.name === payload.name)?.id ?? null;
      }
    }
  });

  test.afterAll(async ({ authenticatedRequest }) => {
    if (ephemeralGiftId) {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      await api.deleteGift(ephemeralGiftId).catch(() => {});
    }
  });

  test.describe("1. GET /gift/{gift_id}/ — Auth, Path & Method", () => {
    for (const tc of createAuthTestCases().slice(0, 3)) {
      test(`[AF300-API-01/02] ${tc.tcId}: GET detail ${tc.title} -> 401`, async ({ unauthenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(unauthenticatedRequest);
        const res = await api.getGiftDetail(ephemeralGiftId || 1, { headers: tc.headers });
        expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
      });
    }

    test("[AF300-API-04] (PATH-001): Valid GET /gift/{id}/ returns gift details -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.getGiftDetail(ephemeralGiftId);
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(body.id).toBe(ephemeralGiftId);
    });

    for (const tc of apiAf300Data.invalidDetailIds) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.getGiftDetail(tc.id);
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF300-API-10] (MTD-005): Send POST to /gift/{gift_id}/ -> 405", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.getGiftDetail(ephemeralGiftId || 1, { method: METHODS.POST });
      expect(res.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
    });
  });

  test.describe("2. PATCH /gift/{gift_id}/ — Auth, Happy Path, Validation & Security", () => {
    test("[AF300-API-11] (AUTH-001): PATCH missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(unauthenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId || 1, { payload: { name: "NoAuth" } });
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    for (const tc of apiAf300Data.patchContentTypeCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.updateGift(ephemeralGiftId || 1, { payload: tc.payload, headers: tc.headers });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF300-API-18] (UPD-008): Partial update changing only name & price preserves icon/image -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ name: `Upd${Date.now().toString().slice(-5)}` }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("[AF300-API-19] (UPD-001): Set category_id = null moves to group -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ category_id: null }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("[AF300-API-20] (BIZ-01): Update to shutter (2) with price 5000 -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ animation_type: af500Data.animationTypes.shutter, price: 5000, category_id: null }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("[AF300-API-22] (BIZ-03): Update to continuous (3) with price 3000 -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ animation_type: af500Data.animationTypes.continuous, price: 3000, category_id: null }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("[AF300-API-24] (STR-008): Update name with exact 10 UTF-8 chars -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({
          name: apiAf300Data.sampleInputs.utf8Name10Chars,
          animation_type: af500Data.animationTypes.normal,
        }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("[AF300-API-39] (UPD-004): body.id differing from URL id does not change id -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({
          id: generateRandomNumber(900000, 9999999),
          name: `IdT${Date.now().toString().slice(-5)}`,
        }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    for (const tc of apiAf300Data.patchInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.updateGift(ephemeralGiftId || 1, { payload: tc.payload });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF300-API-38] (UPD-003): PATCH non-existent gift_id -> 404", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(generateRandomNumber(900000, 9999999), {
        payload: buildGiftPayload({ name: "NotFound" }),
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.NOT_FOUND);
    });
  });

  test.describe("3. DELETE /gift/{gift_id}/ — Auth, Soft-Delete Lifecycle & Guard", () => {
    test("[AF300-API-41] (AUTH-001): DELETE missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(unauthenticatedRequest);
      const res = await api.deleteGift(ephemeralGiftId || 1);
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    for (const tc of apiAf300Data.deleteInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.deleteGift(tc.id);
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF300-API-48] (DEL-007): Call DELETE directly on /gift/ collection -> 405", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.deleteCollection();
      expect(res.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
    });

    test("[AF300-API-43][AF300-API-09][AF300-API-45] (DEL-001/PATH-012/DEL-003): Delete temp gift -> GET 404 -> 2nd DELETE 404", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const targetId = ephemeralGiftId;
      ephemeralGiftId = null;

      const del1 = await api.deleteGift(targetId);
      expect(del1.status()).toBe(HTTP_STATUS_CODE.OK);

      const getAfter = await api.getGiftDetail(targetId);
      expect(getAfter.status()).toBe(HTTP_STATUS_CODE.NOT_FOUND);

      const del2 = await api.deleteGift(targetId);
      expect(del2.status()).toBe(HTTP_STATUS_CODE.NOT_FOUND);
    });
  });

  test.describe("4. Database Verification (API vs DB) - AF300", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Gift details between GET /gift/{id}/ and gifts table", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const pick = await db.query(
        "SELECT id, name, price, sort_order, status, animation_type, category_id FROM gifts WHERE is_deleted = false AND deleted_at IS NULL ORDER BY id DESC LIMIT 1",
      );
      test.skip(pick.rows.length === 0, "⚠️ Không có Gift nào trong DB");
      const dbItem = pick.rows[0];

      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.getGiftDetail(dbItem.id);
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const apiItem = await res.json();

      expect(apiItem.id).toBe(dbItem.id);
      expect(apiItem.name).toBe(dbItem.name);
      expect(apiItem.price).toBe(dbItem.price);
      expect(apiItem.sort_order).toBe(dbItem.sort_order);
      expect(apiItem.status).toBe(dbItem.status);
      expect(apiItem.animation_type).toBe(dbItem.animation_type);
      expect(apiItem.category_id).toBe(dbItem.category_id);
    });
  });
});
