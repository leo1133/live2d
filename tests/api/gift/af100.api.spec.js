import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { generateRandomNumber, generateRandomString } from "../../../src/utils/helpers.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { apiAf100Data } from "../../../src/test-data/gift/apiAf100Data.js";
import { DEFAULT_GIFT_CATEGORY_ID } from "../../../src/test-data/gift/apiAf200Data.js";
import { af500Data } from "../../../src/test-data/gift/af500Data.js";
import {
  createAuthTestCases,
  commonAcceptTestCases,
  invalidAuthHeader,
} from "../../../src/test-data/common/commonApiData.js";
import { COMMON_PAGINATION } from "../../../src/test-data/common/commonMessages.js";

async function verifyEmptyIfExpected(tc, res) {
  if (tc.expectEmpty && res.status() === HTTP_STATUS_CODE.OK) {
    const body = await res.json();
    const items = body.data || body.items || [];
    expect(items.length).toBe(0);
  }
}

async function resolveCreatedGiftId(createRes, listApi, giftName) {
  const created = await createRes.json().catch(() => ({}));
  const directId = created?.id ?? created?.data?.id;
  if (directId) return directId;

  const searchRes = await listApi.getGiftList({ queryParams: { keyword: giftName } });
  const searchBody = await searchRes.json().catch(() => ({}));
  const found = (searchBody.data || []).find((g) => g.name === giftName);
  return found?.id;
}

test.describe("API AF100: Gift List & Delete (GET /gift/, DELETE /gift/{gift_id}/, GET /gift/category/)", () => {
  test.describe("1. Header, Accept & Auth Matrix (HDR / ACC / AUTH / PERM)", () => {
    for (const tc of createAuthTestCases()) {
      test(`[AF100-API-AUTH] ${tc.tcId}: ${tc.title}`, async ({ unauthenticatedRequest }) => {
        const api = new AF100GiftListAPI(unauthenticatedRequest);
        const res = await api.getGiftList({ headers: tc.headers });
        expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
      });
    }

    for (const tc of commonAcceptTestCases) {
      test(`[AF100-API-ACC] ${tc.tcId}: ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ headers: tc.headers });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }
  });

  test.describe("2. HTTP Methods & Query Keys (MTD / KEY)", () => {
    for (const tc of apiAf100Data.invalidMethods) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ method: tc.method });
        expect(res.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
      });
    }

    for (const tc of apiAf100Data.queryKeyCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: tc.params || {}, rawQuery: tc.rawQuery || "" });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }
  });

  test.describe("3. Search, Category, Status & Animation Type Filters", () => {
    for (const tc of apiAf100Data.searchQueryCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: { keyword: tc.keyword } });
        expect(res.status()).toBe(tc.expectedStatus[0]);
        await verifyEmptyIfExpected(tc, res);
      });
    }

    for (const tc of apiAf100Data.categoryFilterCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: { category: tc.category } });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    for (const tc of apiAf100Data.statusFilterCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: { status: tc.status } });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    for (const tc of apiAf100Data.animationTypeFilterCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: { animation_type: tc.animation_type } });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF100-API-34] (RESP-005): Combined AND filter keyword + category + status + animation_type -> 200", async ({ authenticatedRequest }) => {
      const api = new AF100GiftListAPI(authenticatedRequest);
      const res = await api.getGiftList({
        queryParams: {
          keyword: generateRandomString(1),
          category: DEFAULT_GIFT_CATEGORY_ID,
          status: true,
          animation_type: af500Data.animationTypes.normal,
        },
      });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();
      expect(Array.isArray(body.data || body.items || [])).toBeTruthy();
    });
  });

  test.describe("4. Pagination, Sorting, Delete & Category List", () => {
    for (const tc of apiAf100Data.paginationCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: tc.params });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF100-API-42] (PAGE-003): Page 1 & Page 2 have no duplicate record IDs", async ({ authenticatedRequest }) => {
      const api = new AF100GiftListAPI(authenticatedRequest);
      const [res1, res2] = await Promise.all([
        api.getGiftList({ queryParams: { page: 1, items_per_page: COMMON_PAGINATION.defaultItemsPerPage } }),
        api.getGiftList({ queryParams: { page: 2, items_per_page: COMMON_PAGINATION.defaultItemsPerPage } }),
      ]);
      expect(res1.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(res2.status()).toBe(HTTP_STATUS_CODE.OK);
      const items1 = (await res1.json()).data || [];
      const items2 = (await res2.json()).data || [];
      const ids1 = new Set(items1.map((i) => i.id));
      for (const item of items2) {
        expect(ids1.has(item.id)).toBeFalsy();
      }
    });

    test("[AF100-API-52] (NFR-001): GET /gift/ response time meets SLA (< 3000ms)", async ({ authenticatedRequest }) => {
      const api = new AF100GiftListAPI(authenticatedRequest);
      const start = Date.now();
      const res = await api.getGiftList({ queryParams: { page: 1, items_per_page: COMMON_PAGINATION.defaultItemsPerPage } });
      const elapsed = Date.now() - start;
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      expect(elapsed).toBeLessThan(3000);
    });

    for (const tc of apiAf100Data.sortCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.getGiftList({ queryParams: tc.params });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF100-API-53] (AUTH-001): DELETE /gift/{gift_id}/ missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF100GiftListAPI(unauthenticatedRequest);
      const res = await api.deleteGift(generateRandomNumber(900000, 9999999));
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    test("[AF100-API-54] (AUTH-007): DELETE /gift/{gift_id}/ invalid token -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF100GiftListAPI(unauthenticatedRequest);
      const res = await api.deleteGift(generateRandomNumber(900000, 9999999), { headers: invalidAuthHeader });
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    for (const tc of apiAf100Data.deleteInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF100GiftListAPI(authenticatedRequest);
        const res = await api.deleteGift(tc.giftId);
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    test("[AF100-API-56][AF100-API-58] (DEL-001/DEL-003): Create temp gift -> Delete succeeds (200) -> 2nd delete idempotent (404)", async ({ authenticatedRequest }) => {
      const { AF200GiftCreateAPI } = await import("../../../src/api/gift/AF200API.js");
      const { buildGiftPayload } = await import("../../../src/test-data/gift/apiAf200Data.js");
      const createApi = new AF200GiftCreateAPI(authenticatedRequest);
      const listApi = new AF100GiftListAPI(authenticatedRequest);

      const payload = buildGiftPayload();
      const createRes = await createApi.createGift({ payload });
      expect(createRes.status()).toBe(HTTP_STATUS_CODE.CREATED);
      const createdId = await resolveCreatedGiftId(createRes, listApi, payload.name);
      expect(createdId).toBeTruthy();

      const del1 = await listApi.deleteGift(createdId);
      expect(del1.status()).toBe(HTTP_STATUS_CODE.OK);

      const del2 = await listApi.deleteGift(createdId);
      expect(del2.status()).toBe(HTTP_STATUS_CODE.NOT_FOUND);
    });

    test("[AF100-API-62] (AUTH-001): GET /gift/category/ missing Authorization -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF100GiftListAPI(unauthenticatedRequest);
      const res = await api.getCategoryList();
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    test("[AF100-API-64] (RESP-001): GET /gift/category/ returns category list -> 200", async ({ authenticatedRequest }) => {
      const api = new AF100GiftListAPI(authenticatedRequest);
      const res = await api.getCategoryList();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  });

  test.describe("5. Database Verification (API vs DB) - AF100", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Total Count and Field-by-Field between GET /gift/ and gifts table", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const api = new AF100GiftListAPI(authenticatedRequest);
      const res = await api.getGiftList({ queryParams: { page: 1, items_per_page: COMMON_PAGINATION.defaultItemsPerPage } });
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();

      const countRes = await db.query(
        "SELECT COUNT(*)::int AS cnt FROM gifts WHERE is_deleted = false AND deleted_at IS NULL",
      );
      expect(body.total_count).toBe(countRes.rows[0].cnt);

      test.skip(body.data.length === 0, "⚠️ Không có Gift nào để đối soát");
      const apiItem = body.data[0];
      const dbRes = await db.query(
        "SELECT id, name, price, sort_order, status, animation_type, category_id FROM gifts WHERE id = $1 AND is_deleted = false",
        [apiItem.id],
      );
      expect(dbRes.rows.length).toBe(1);
      const dbItem = dbRes.rows[0];
      expect(apiItem.id).toBe(dbItem.id);
      expect(apiItem.name).toBe(dbItem.name);
      expect(apiItem.price).toBe(dbItem.price);
      expect(apiItem.sort_order).toBe(dbItem.sort_order);
      expect(apiItem.status).toBe(dbItem.status);
      expect(apiItem.animation_type).toBe(dbItem.animation_type);
      expect(apiItem.category_id).toBe(dbItem.category_id);
    });

    test("TC_DB02: Sync Total Count when filtering status=true/false between API and DB", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const api = new AF100GiftListAPI(authenticatedRequest);
      for (const st of [true, false]) {
        const res = await api.getGiftList({ queryParams: { status: st, page: 1, items_per_page: COMMON_PAGINATION.defaultItemsPerPage } });
        expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
        const body = await res.json();
        const dbCount = await db.query(
          "SELECT COUNT(*)::int AS cnt FROM gifts WHERE status = $1 AND is_deleted = false AND deleted_at IS NULL",
          [st],
        );
        expect(body.total_count).toBe(dbCount.rows[0].cnt);
      }
    });
  });
});
