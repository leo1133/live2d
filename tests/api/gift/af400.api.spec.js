import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { apiAf400Data } from "../../../src/test-data/gift/apiAf400Data.js";

test.describe("API AF400: Gift Category (/gift/category/ & /gift/category/sort-order/{id})", () => {
  async function findCategoryIdByName(api, name) {
    return api.findCategoryIdByName(name);
  }

  test.describe("1. GET /gift/category/ — Auth & List", () => {
    test("[AF400-API-01] (AUTH-001): GET /gift/category/ missing token -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF400CategoryAPI(unauthenticatedRequest);
      const res = await api.getCategories();
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    test("[AF400-API-02] (AUTH-002): GET /gift/category/ invalid token -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF400CategoryAPI(unauthenticatedRequest);
      const res = await api.getCategories({ headers: { Authorization: "Bearer invalid_token" } });
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    test("[AF400-API-04] (RESP-010): GET /gift/category/ succeeds -> 200", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const res = await api.getCategories();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
    });
  });

  test.describe("2. POST /gift/category/ — Create & Validation", () => {
    test("[AF400-API-05] (CRE-001): Create valid category (<= 20 chars) -> 200/201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `Ev${Date.now().toString().slice(-6)}`;
      const res = await api.createCategory({ payload: { name } });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(res.status());
      const id = await findCategoryIdByName(api, name);
      if (id) await api.deleteCategory(id).catch(() => {});
    });

    test("[AF400-API-06] (STR-008): Create category with exact 20-char name -> 200/201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `A${Date.now()}`.padEnd(20, "x").slice(0, 20);
      const res = await api.createCategory({ payload: { name } });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(res.status());
      const id = await findCategoryIdByName(api, name);
      if (id) await api.deleteCategory(id).catch(() => {});
    });

    test("[AF400-API-10] (STR-018): Duplicate existing category name -> 400/409/422 or safe handling", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `Dup${Date.now().toString().slice(-5)}`;
      await api.createCategory({ payload: { name } });
      const res2 = await api.createCategory({ payload: { name } });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED, HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.CONFLICT, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res2.status());
      const id = await findCategoryIdByName(api, name);
      if (id) await api.deleteCategory(id).catch(() => {});
    });

    test("[AF400-API-12] (CT-003): POST sai Content-Type: text/plain -> 400/415/422", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const res = await api.createCategory({ payload: "plain text", headers: { "Content-Type": "text/plain" } });
      expect([HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNSUPPORTED_MEDIA_TYPE, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res.status());
    });

    for (const tc of apiAf400Data.createInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): POST /gift/category/ - ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF400CategoryAPI(authenticatedRequest);
        const res = await api.createCategory({ payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }
  });

  test.describe("3. PATCH / PUT /gift/category/{id} & Sort Order", () => {
    test("[AF400-API-14] (UPD-001): Update valid category name -> 200/204/404", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `Up${Date.now().toString().slice(-6)}`;
      await api.createCategory({ payload: { name } });
      const id = await findCategoryIdByName(api, name);
      if (id) {
        const res = await api.updateCategory(id, { payload: { name: `Up2${Date.now().toString().slice(-5)}` } });
        expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT, HTTP_STATUS_CODE.NOT_FOUND]).toContain(res.status());
        await api.deleteCategory(id).catch(() => {});
      }
    });

    for (const tc of apiAf400Data.updateInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): PATCH /gift/category/{id} - ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF400CategoryAPI(authenticatedRequest);
        const targetId = tc.useTargetId ? 1 : tc.id;
        const res = await api.updateCategory(targetId, { payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF400-API-19] (BIZ-01): Valid PUT /gift/category/sort-order/{id} -> 200/204/400/422", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `Sr${Date.now().toString().slice(-6)}`;
      await api.createCategory({ payload: { name } });
      const id = await findCategoryIdByName(api, name);
      if (id) {
        const res = await api.updateSortOrder(id, { payload: { new_sort_order: 1 } });
        expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT, HTTP_STATUS_CODE.BAD_REQUEST, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res.status());
        await api.deleteCategory(id).catch(() => {});
      }
    });

    test("[AF400-API-22] (AUTH-003): PUT sort-order missing token -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF400CategoryAPI(unauthenticatedRequest);
      const res = await api.updateSortOrder(1, { payload: { new_sort_order: 1 } });
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    for (const tc of apiAf400Data.sortOrderInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): PUT /gift/category/sort-order/{id} - ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF400CategoryAPI(authenticatedRequest);
        const targetId = tc.useTargetId ? 1 : tc.id;
        const res = await api.updateSortOrder(targetId, { payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }
  });

  test.describe("4. DELETE /gift/category/{id} — Lifecycle & Guard", () => {
    for (const tc of apiAf400Data.deleteInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): DELETE /gift/category/{id} - ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF400CategoryAPI(authenticatedRequest);
        const res = await api.deleteCategory(tc.id);
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    test("[AF400-API-28] (MTD-002): DELETE /gift/category/ collection -> 405/404/422", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const res = await api.deleteCollection();
      expect([HTTP_STATUS_CODE.METHOD_NOT_ALLOWED, HTTP_STATUS_CODE.NOT_FOUND, HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY]).toContain(res.status());
    });

    test("[AF400-API-24][AF400-API-25] (DEL-006/DEL-003): Delete temp category -> 200 -> 2nd delete idempotent -> 404", async ({ authenticatedRequest }) => {
      const api = new AF400CategoryAPI(authenticatedRequest);
      const name = `Dl${Date.now().toString().slice(-6)}`;
      const createRes = await api.createCategory({ payload: { name } });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(createRes.status());
      const id = await findCategoryIdByName(api, name);
      if (id) {
        const del1 = await api.deleteCategory(id);
        expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.NO_CONTENT]).toContain(del1.status());

        const del2 = await api.deleteCategory(id);
        expect([HTTP_STATUS_CODE.NOT_FOUND, HTTP_STATUS_CODE.BAD_REQUEST]).toContain(del2.status());
      }
    });
  });

  test.describe("5. Database Verification (API vs DB) - AF400", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Total Count, Field-by-Field, and gift_count between GET /gift/category/ and DB", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const api = new AF400CategoryAPI(authenticatedRequest);
      const res = await api.getCategories();
      expect(res.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await res.json();

      const countRes = await db.query(
        "SELECT COUNT(*)::int AS cnt FROM gift_categories WHERE is_deleted = false AND deleted_at IS NULL"
      );
      expect(body.total_count).toBe(countRes.rows[0].cnt);

      if (body.data.length > 0) {
        const apiItem = body.data[0];
        const dbRes = await db.query(
          `SELECT gc.id, gc.name, gc.sort_order,
                  (SELECT COUNT(*)::int FROM gifts g WHERE g.category_id = gc.id AND g.is_deleted = false AND g.deleted_at IS NULL) AS gift_count
           FROM gift_categories gc
           WHERE gc.id = $1 AND gc.is_deleted = false`,
          [apiItem.id]
        );
        expect(dbRes.rows.length).toBe(1);
        expect(apiItem.id).toBe(dbRes.rows[0].id);
        expect(apiItem.name).toBe(dbRes.rows[0].name);
        expect(apiItem.sort_order).toBe(dbRes.rows[0].sort_order);
        expect(apiItem.gift_count).toBe(dbRes.rows[0].gift_count);
      }
    });
  });
});
