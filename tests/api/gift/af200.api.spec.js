import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { apiAf200Data, buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { createAuthTestCases } from "../../../src/test-data/common/commonApiData.js";

test.describe("API AF200: Gift Create (POST /gift/ & POST /gift/category/)", () => {
  async function cleanupGiftByResponseOrName(authenticatedRequest, res, payloadName) {
    const body = await res.json().catch(() => ({}));
    let id = body?.id ?? body?.data?.id ?? null;
    if (!id && payloadName) {
      const listApi = new AF100GiftListAPI(authenticatedRequest);
      const searchRes = await listApi.getGiftList({ queryParams: { keyword: payloadName.trim() } });
      const searchBody = await searchRes.json().catch(() => ({}));
      const found = (searchBody.data || []).find((g) => g.name === payloadName.trim());
      id = found?.id ?? null;
    }
    if (id) {
      const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
      await detailApi.deleteGift(id).catch(() => {});
    }
    return id;
  }

  test.describe("1. Auth, Content-Type & Body Structure (AUTH / CT / BODY)", () => {
    for (const tc of createAuthTestCases()) {
      test(`[AF200-API-AUTH] ${tc.tcId}: ${tc.title}`, async ({ unauthenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(unauthenticatedRequest);
        const res = await api.createGift({ payload: { name: "Test" }, headers: tc.headers });
        expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
      });
    }

    for (const tc of apiAf200Data.contentTypeCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload, headers: tc.headers });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }

    for (const tc of apiAf200Data.bodyStructureCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }
  });

  test.describe("2. Happy Path Create & AF500 Animation Type (Closed-Loop Cleanup)", () => {
    for (const tc of apiAf200Data.happyPathCreateCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const payload = buildGiftPayload(tc.overrides);
        const res = await api.createGift({ payload });
        try {
          expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(res.status());
        } finally {
          if (res.status() === HTTP_STATUS_CODE.OK || res.status() === HTTP_STATUS_CODE.CREATED) {
            await cleanupGiftByResponseOrName(authenticatedRequest, res, payload.name);
          }
        }
      });
    }

    for (const tc of apiAf200Data.animationTypeInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const payload = buildGiftPayload({
          animation_type: tc.animation_type,
          price: tc.price,
          ...(tc.category_id !== undefined ? { category_id: tc.category_id } : {}),
          ...(tc.image !== undefined ? { image: tc.image } : {}),
        });
        const res = await api.createGift({ payload });
        try {
          expect(tc.expectedStatus).toContain(res.status());
        } finally {
          if (res.status() === HTTP_STATUS_CODE.OK || res.status() === HTTP_STATUS_CODE.CREATED) {
            await cleanupGiftByResponseOrName(authenticatedRequest, res, payload.name);
          }
        }
      });
    }
  });

  test.describe("3. Required & Field Validation", () => {
    for (const tc of apiAf200Data.fieldValidationCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }
  });

  test.describe("4. Inline Category Create (POST /gift/category/)", () => {
    test("[AF200-API-62] (AUTH-001): Missing token when creating inline category -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(unauthenticatedRequest);
      const res = await api.createCategory({ payload: { name: "EventGift" } });
      expect([HTTP_STATUS_CODE.UNAUTHORIZED, HTTP_STATUS_CODE.FORBIDDEN]).toContain(res.status());
    });

    test("[AF200-API-63] (CRE-001): Create valid inline category (<= 20 chars) -> 200/201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(authenticatedRequest);
      const catApi = new AF400CategoryAPI(authenticatedRequest);
      const name = `Ev${Date.now().toString().slice(-6)}`;
      const res = await api.createCategory({ payload: { name } });
      try {
        expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(res.status());
      } finally {
        const id = await catApi.findCategoryIdByName(name);
        if (id) await catApi.deleteCategory(id).catch(() => {});
      }
    });

    test("[AF200-API-64] (STR-008): Create inline category with exact 20-char name -> 200/201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(authenticatedRequest);
      const catApi = new AF400CategoryAPI(authenticatedRequest);
      const name = `C${Date.now()}`.padEnd(20, "x").slice(0, 20);
      const res = await api.createCategory({ payload: { name } });
      try {
        expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(res.status());
      } finally {
        const id = await catApi.findCategoryIdByName(name);
        if (id) await catApi.deleteCategory(id).catch(() => {});
      }
    });

    for (const tc of apiAf200Data.categoryInlineInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createCategory({ payload: tc.payload });
        expect(tc.expectedStatus).toContain(res.status());
      });
    }
  });

  test.describe("5. Database Verification (API vs DB) - AF200", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Create gift via POST /gift/ persists record in gifts table and cleans up", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const api = new AF200GiftCreateAPI(authenticatedRequest);
      const detailApi = new AF300GiftDetailAPI(authenticatedRequest);
      const payload = buildGiftPayload();

      const createRes = await api.createGift({ payload });
      expect([HTTP_STATUS_CODE.OK, HTTP_STATUS_CODE.CREATED]).toContain(createRes.status());

      const dbRes = await db.query(
        "SELECT id, name, price, sort_order, status, animation_type, is_deleted FROM gifts WHERE name = $1 AND is_deleted = false ORDER BY id DESC LIMIT 1",
        [payload.name]
      );
      expect(dbRes.rows.length).toBe(1);
      const row = dbRes.rows[0];
      expect(row.name).toBe(payload.name);
      expect(row.price).toBe(payload.price);
      expect(row.animation_type).toBe(payload.animation_type);
      expect(row.status).toBe(payload.status);

      await detailApi.deleteGift(row.id);
    });
  });
});
