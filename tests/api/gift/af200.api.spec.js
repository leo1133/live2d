import { HTTP_STATUS_CODE } from "../../../src/utils/constants.js";
import { test, expect } from "../../../src/fixtures/baseTest.js";
import { AF200GiftCreateAPI } from "../../../src/api/gift/AF200API.js";
import { AF100GiftListAPI } from "../../../src/api/gift/AF100API.js";
import { AF300GiftDetailAPI } from "../../../src/api/gift/AF300API.js";
import { AF400CategoryAPI } from "../../../src/api/gift/AF400API.js";
import { apiAf200Data, buildGiftPayload } from "../../../src/test-data/gift/apiAf200Data.js";
import { createAuthTestCases } from "../../../src/test-data/common/commonApiData.js";

async function cleanupGiftIfCreated(authenticatedRequest, res, payloadName) {
  if (res.status() !== HTTP_STATUS_CODE.OK && res.status() !== HTTP_STATUS_CODE.CREATED) return null;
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

async function cleanupCategoryByName(catApi, name) {
  const id = await catApi.findCategoryIdByName(name);
  if (id) await catApi.deleteCategory(id).catch(() => {});
}

test.describe("API AF200: Gift Create (POST /gift/ & POST /gift/category/)", () => {
  test.describe("1. Auth, Content-Type & Body Structure (AUTH / CT / BODY)", () => {
    for (const tc of createAuthTestCases()) {
      test(`[AF200-API-AUTH] ${tc.tcId}: ${tc.title}`, async ({ unauthenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(unauthenticatedRequest);
        const res = await api.createGift({ payload: { name: "Test" }, headers: tc.headers });
        expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
      });
    }

    for (const tc of apiAf200Data.contentTypeCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload, headers: tc.headers });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }

    for (const tc of apiAf200Data.bodyStructureCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload });
        expect(res.status()).toBe(tc.expectedStatus[0]);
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
          expect(res.status()).toBe(HTTP_STATUS_CODE.CREATED);
        } finally {
          await cleanupGiftIfCreated(authenticatedRequest, res, payload.name);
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
          expect(res.status()).toBe(tc.expectedStatus[0]);
        } finally {
          await cleanupGiftIfCreated(authenticatedRequest, res, payload.name);
        }
      });
    }
  });

  test.describe("3. Required & Field Validation", () => {
    for (const tc of apiAf200Data.fieldValidationCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createGift({ payload: tc.payload });
        expect(res.status()).toBe(tc.expectedStatus[0]);
      });
    }
  });

  test.describe("4. Inline Category Create (POST /gift/category/)", () => {
    test("[AF200-API-62] (AUTH-001): Missing token when creating inline category -> 401", async ({ unauthenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(unauthenticatedRequest);
      const res = await api.createCategory({ payload: { name: "EventGift" } });
      expect(res.status()).toBe(HTTP_STATUS_CODE.UNAUTHORIZED);
    });

    test("[AF200-API-63] (CRE-001): Create valid inline category (<= 20 chars) -> 201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(authenticatedRequest);
      const catApi = new AF400CategoryAPI(authenticatedRequest);
      const name = `Ev${Date.now().toString().slice(-6)}`;
      const res = await api.createCategory({ payload: { name } });
      try {
        expect(res.status()).toBe(HTTP_STATUS_CODE.CREATED);
      } finally {
        await cleanupCategoryByName(catApi, name);
      }
    });

    test("[AF200-API-64] (STR-008): Create inline category with exact 20-char name -> 201 + cleanup", async ({ authenticatedRequest }) => {
      const api = new AF200GiftCreateAPI(authenticatedRequest);
      const catApi = new AF400CategoryAPI(authenticatedRequest);
      const name = `C${Date.now()}`.padEnd(20, "x").slice(0, 20);
      const res = await api.createCategory({ payload: { name } });
      try {
        expect(res.status()).toBe(HTTP_STATUS_CODE.CREATED);
      } finally {
        await cleanupCategoryByName(catApi, name);
      }
    });

    for (const tc of apiAf200Data.categoryInlineInvalidCases) {
      test(`${tc.tcId} (${tc.vpId}): ${tc.title}`, async ({ authenticatedRequest }) => {
        const api = new AF200GiftCreateAPI(authenticatedRequest);
        const res = await api.createCategory({ payload: tc.payload });
        expect(res.status()).toBe(tc.expectedStatus[0]);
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
      expect(createRes.status()).toBe(HTTP_STATUS_CODE.CREATED);

      const dbRes = await db.query(
        "SELECT id, name, price, sort_order, status, animation_type, is_deleted FROM gifts WHERE name = $1 AND is_deleted = false ORDER BY id DESC LIMIT 1",
        [payload.name],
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
