import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF500AnimationTypeAPI } from "../../../src/api/gift/AF500API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { apiAf500Data } from "../../../src/test-data/gift/apiAf500Data.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import { buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { COMMON_PAGINATION } from "../../../src/test-data/common/commonMessages.js";

async function resolveGiftId(authenticatedRequest, res, payloadName) {
  const body = await res.json().catch(() => ({}));
  let id = body?.id ?? body?.data?.id ?? null;
  if (!id && payloadName) {
    const listApi = new AF100GiftListAPI(authenticatedRequest);
    const searchRes = await listApi.getGiftList({ queryParams: { keyword: payloadName } });
    const searchBody = await searchRes.json().catch(() => ({}));
    id = (searchBody.data || []).find((g) => g.name === payloadName)?.id ?? null;
  }
  return id;
}

async function cleanupGiftIfCreated(authenticatedRequest, res, payloadName) {
  if (res.status() !== HTTP_STATUS_CODE.OK && res.status() !== HTTP_STATUS_CODE.CREATED) return;
  const id = await resolveGiftId(authenticatedRequest, res, payloadName);
  if (id) {
    const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
    await detailApi.deleteGift(id).catch(() => {});
  }
}

test.describe("API AF500: GIFT Animation Type", () => {
  test("[AF500-API-01] (AUTH-001): POST /gift/ missing token -> 401", async ({ unauthenticatedRequest }) => {
    const api = new AF500AnimationTypeAPI(unauthenticatedRequest);
    const res = await api.createGift({
      payload: { name: "Shutter1", animation_type: af500Data.animationTypes.shutter, price: 5000 },
    });
    expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
  });

  test.describe("1. POST /gift/ — Happy Path & Boundary theo Animation Type (Closed-Loop Cleanup)", () => {
    for (const tc of apiAf500Data.createValidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF500AnimationTypeAPI(authenticatedRequest);
        const payload = buildGiftPayload(tc.overrides);
        const res = await api.createGift({ payload });
        try {
          expect(res.status()).toBe(HTTP_STATUS_CODE.CREATED);
        } finally {
          await cleanupGiftIfCreated(authenticatedRequest, res, payload.name);
        }
      });
    }

    for (const tc of apiAf500Data.createBoundaryCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF500AnimationTypeAPI(authenticatedRequest);
        const payload = buildGiftPayload(tc.overrides);
        const res = await api.createGift({ payload });
        try {
          expect(res.status()).toBe(tc.expectedStatus[0]);
        } finally {
          await cleanupGiftIfCreated(authenticatedRequest, res, payload.name);
        }
      });
    }

    for (const tc of apiAf500Data.createInvalidPriceCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF500AnimationTypeAPI(authenticatedRequest);
        const res = await api.createGift({
          payload: buildGiftPayload({ animation_type: tc.animation_type, price: tc.price }),
        });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }
  });

  test.describe("2. GET /gift/ — Filter theo Animation Type", () => {
    for (const tc of apiAf500Data.filterCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF500AnimationTypeAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: tc.queryParams });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }
  });

  test.describe("3. PATCH /gift/{gift_id}/ — Update Shutter Price (Closed-Loop Cleanup)", () => {
    test("[AF500-API-25] (UPD-001): Update shutter gift price from 5000 -> 10000 -> 200", async ({ authenticatedRequest }) => {
      const api = new AF500AnimationTypeAPI(authenticatedRequest);
      const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
      const seedPayload = buildGiftPayload({
        animation_type: af500Data.animationTypes.shutter,
        price: 5000,
        category_id: null,
      });
      const seedRes = await api.createGift({ payload: seedPayload });
      expect(seedRes.status()).toBe(HTTP_STATUS_CODE.CREATED);
      const id = await resolveGiftId(authenticatedRequest, seedRes, seedPayload.name);
      expect(id).toBeTruthy();
      try {
        const res = await api.updateGift(id, {
          payload: buildGiftPayload({
            animation_type: af500Data.animationTypes.shutter,
            price: 10000,
            category_id: null,
          }),
        });
        expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      } finally {
        await detailApi.deleteGift(id).catch(() => {});
      }
    });

    test("[AF500-API-26] (BIZ-08): Update shutter gift to price outside [5000, 10000] (3000) -> 422", async ({ authenticatedRequest }) => {
      const api = new AF500AnimationTypeAPI(authenticatedRequest);
      const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
      const seedPayload = buildGiftPayload({
        animation_type: af500Data.animationTypes.shutter,
        price: 5000,
        category_id: null,
      });
      const seedRes = await api.createGift({ payload: seedPayload });
      expect(seedRes.status()).toBe(HTTP_STATUS_CODE.CREATED);
      const id = await resolveGiftId(authenticatedRequest, seedRes, seedPayload.name);
      expect(id).toBeTruthy();
      try {
        const res = await api.updateGift(id, {
          payload: buildGiftPayload({
            animation_type: af500Data.animationTypes.shutter,
            price: 3000,
            category_id: null,
          }),
        });
        expect(res.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
      } finally {
        await detailApi.deleteGift(id).catch(() => {});
      }
    });
  });

  test.describe("4. Database Verification (API vs DB) - AF500", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Total Count by animation_type (1, 2, 3) between API and gifts table", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const api = new AF500AnimationTypeAPI(authenticatedRequest);
      for (const animType of Object.values(af500Data.animationTypes)) {
        const res = await api.getGiftList({
          queryParams: {
            animation_type: animType,
            page: 1,
            items_per_page: COMMON_PAGINATION.defaultItemsPerPage,
          },
        });
        expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
        const body = await res.json();

        const dbCount = await db.query(
          "SELECT COUNT(*)::int AS cnt FROM gifts WHERE animation_type = $1 AND is_deleted = false AND deleted_at IS NULL",
          [animType],
        );
        expect(body.total_count).toBe(dbCount.rows[0].cnt);
      }
    });
  });
});
