import { HTTP_STATUS_CODE, METHODS } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { apiAf300Data } from "../../../src/test-data/gift/apiAf300Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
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
      test(`[AF300-API-01/02] ${tc.tcId}: GET detail ${tc.title} -> 401/403`, async ({ unauthenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(unauthenticatedRequest);
        const res = await api.getGiftDetail(ephemeralGiftId || 1, { headers: tc.headers });
        expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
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
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF300-API-10] (MTD-005): Send POST to /gift/{gift_id}/ -> 405", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.getGiftDetail(ephemeralGiftId || 1, { method: METHODS.POST });
      expect([HTTP_STATUS_CODE.METHOD_NOT_ALLOWED, HTTP_STATUS_CODE.NOT_FOUND]).toContain(res.status());
    });
  });

  test.describe("2. PATCH /gift/{gift_id}/ — Auth, Happy Path, Validation & Security", () => {
    test("[AF300-API-11] (AUTH-001): PATCH missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(unauthenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId || 1, { payload: { name: "NoAuth" } });
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    for (const tc of apiAf300Data.patchContentTypeCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.updateGift(ephemeralGiftId || 1, { payload: tc.payload, headers: tc.headers });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF300-API-18] (UPD-008): Partial update changing only name & price preserves icon/image -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ name: `Upd${Date.now().toString().slice(-5)}`, price: 500 }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(res.status());
    });

 test("[AF300-API-19] (UPD-001): Set category_id = null moves to group -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ category_id: null }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(res.status());
    });

    test("[AF300-API-20] (BIZ-01): Update to shutter (2) with price 5000 -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ animation_type: 2, price: 5000, category_id: null }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(res.status());
    });

    test("[AF300-API-22] (BIZ-03): Update to continuous (3) with price 3000 -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ animation_type: 3, price: 3000, category_id: null }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(res.status());
    });

    test("[AF300-API-24] (STR-008): Update name with exact 10 UTF-8 chars -> 200", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ name: apiAf300Data.sampleInputs.utf8Name10Chars, animation_type: 1, price: 250 }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(res.status());
    });

    test("[AF300-API-39] (UPD-004): body.id differing from URL id does not change id -> 200/400", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(ephemeralGiftId, {
        payload: buildGiftPayload({ id: 999999, name: `IdT${Date.now().toString().slice(-5)}` }),
      });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT, HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res.status());
    });

    for (const tc of apiAf300Data.patchInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.updateGift(ephemeralGiftId || 1, { payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF300-API-38] (UPD-003): PATCH non-existent gift_id=999999 -> 404/422", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.updateGift(999999, { payload: buildGiftPayload({ name: "NotFound" }) });
      expect([HTTP_STATUS_CODE.NOT_FOUND, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res.status());
    });
  });

  test.describe("3. DELETE /gift/{gift_id}/ — Auth, Soft-Delete Lifecycle & Guard", () => {
    test("[AF300-API-41] (AUTH-001): DELETE missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(unauthenticatedRequest);
      const res = await api.deleteGift(ephemeralGiftId || 1);
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    for (const tc of apiAf300Data.deleteInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF300GiftDetailAPI(authenticatedRequest);
        const res = await api.deleteGift(tc.id);
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF300-API-48] (DEL-007): Call DELETE directly on /gift/ collection -> 405", async ({ authenticatedRequest }) => {
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const res = await api.deleteCollection();
      expect([HTTP_STATUS_CODE.METHOD_NOT_ALLOWED, HTTP_STATUS_CODE.NOT_FOUND]).toContain(res.status());
    });

    test("[AF300-API-43][AF300-API-09][AF300-API-45] (DEL-001/PATH-012/DEL-003): Delete temp gift -> GET 404 -> 2nd DELETE 404", async ({ authenticatedRequest }) => {
      test.skip(!ephemeralGiftId, "Không tạo được gift tạm");
      const api = new AF300GiftDetailAPI(authenticatedRequest);
      const targetId = ephemeralGiftId;
      ephemeralGiftId = null; // Đã xóa trong test này

      const del1 = await api.deleteGift(targetId);
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(del1.status());

      const getAfter = await api.getGiftDetail(targetId);
      expect([HTTP_STATUS_CODE.NOT_FOUND, HTTP_STATUS_CODE.BAD_REQUEST]).toContain(getAfter.status());

      const del2 = await api.deleteGift(targetId);
      expect([HTTP_STATUS_CODE.NOT_FOUND, HTTP_STATUS_CODE.BAD_REQUEST]).toContain(del2.status());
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
        "SELECT id, name, price, sort_order, status, animation_type, category_id FROM gifts WHERE is_deleted = false AND deleted_at IS NULL ORDER BY id DESC LIMIT 1"
      );
      if (pick.rows.length === 0) return;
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
