import { test, expect, getOrFetchToken } from "../../../src/fixtures/baseTest.js";
import { AQ201API, AQ201GachaLimitedAPI, GachaLimitedAPI } from "../../../src/api/gacha/AQ201API.js";
import { apiAq201Data, apiGachaLimitedData, ERROR_MESSAGES } from "../../../src/test-data/gacha/apiAq201Data.js";
import { loadGachaLimitedItemsCsvCases } from "../../../src/utils/csvHelper.js";
import { METHODS, HTTP_STATUS_CODE, CONTENT_TYPE } from "../../../src/utils/constants.js";
import { generateOtherMethodNotChoose } from "../../../src/utils/helpers.js";
import { getApiBaseUrl } from "../../../src/config/endpoint.js";

const csvTestCases = loadGachaLimitedItemsCsvCases(apiAq201Data.csvPath);

async function verifyCsvPackageItemsResponse(response, queryParams, expectedStatus) {
  if (expectedStatus === HTTP_STATUS_CODE.OK) {
    const body = await response.json();
    expect(body).toMatchObject(apiGachaLimitedData.expectedResponses.packageItemsSuccess.bodySchema);

    if (
      queryParams.page !== undefined &&
      queryParams.page !== null &&
      !isNaN(Number(queryParams.page)) &&
      Number(queryParams.page) >= 1
    ) {
      expect(body.page).toBe(Number(queryParams.page));
    }
    if (
      queryParams.items_per_page !== undefined &&
      queryParams.items_per_page !== null &&
      !isNaN(Number(queryParams.items_per_page)) &&
      Number(queryParams.items_per_page) >= 1
    ) {
      expect(body.items_per_page).toBe(Number(queryParams.items_per_page));
    }
  } else if (expectedStatus === HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY) {
    const body = await response.json();
    expect(body.detail).toBeDefined();
    expect(Array.isArray(body.detail)).toBeTruthy();
    expect(body.detail[0]).toHaveProperty("msg");
  }
}

async function buildItemUpdatePayload(currentRes) {
  const currentItem = currentRes.status() === HTTP_STATUS_CODE.OK ? await currentRes.json() : {};
  return {
    ...apiGachaLimitedData.itemPayloads.validUpdate,
    ...(currentItem.type !== undefined ? { type: currentItem.type } : {}),
    ...(Array.isArray(currentItem.variant) ? { variant: currentItem.variant } : {}),
  };
}

test.describe("API Limited Gacha", () => {
  let modelId = apiGachaLimitedData.defaultModelId;
  let packageId = apiGachaLimitedData.defaultPackageId;
  let itemId = apiGachaLimitedData.defaultItemId;

  test.beforeAll(async ({ playwright }) => {
    try {
      const access_token = await getOrFetchToken(playwright);
      const rawContext = await playwright.request.newContext({
        baseURL: getApiBaseUrl(),
        extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
        httpCredentials: process.env.BASIC_AUTH_USER
          ? {
              username: process.env.BASIC_AUTH_USER,
              password: process.env.BASIC_AUTH_PASS || "",
            }
          : undefined,
      });
      const api = new GachaLimitedAPI(rawContext);
      const target = await api.discoverRandomTarget();
      modelId = target.modelId;
      packageId = target.packageId;
      itemId = target.itemId;
      await rawContext.dispose();
    } catch {
      // Giữ giá trị fallback mặc định nếu API discovery thất bại
    }
  });

  // =========================================================================
  // 1. HAPPY PATH CASES
  // =========================================================================
  test.describe("1. Happy Path", () => {
    let api;

    test.beforeEach(async ({ authenticatedRequest }) => {
      api = new GachaLimitedAPI(authenticatedRequest);
    });

    test("TC01: Fetch Limited Gacha Package details successfully (type=2) & Schema Integrity", async () => {
      const response = await api.getPackageDetail({
        modelId,
        queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
      });

      expect(response.status()).toBe(apiGachaLimitedData.expectedResponses.packageDetailSuccess.status);
      expect(response.headers()["content-type"]).toContain(CONTENT_TYPE.JSON);

      const body = await response.json();
      expect(body).toMatchObject(apiGachaLimitedData.expectedResponses.packageDetailSuccess.bodySchema);
      expect(body.id).toBe(packageId);
      expect(body.type).toBe(apiGachaLimitedData.packageTypes.LIMITED);
      expect(body.model_name).toBeDefined();
      expect(body.hard_pity).toBeGreaterThanOrEqual(0);
      expect(body.soft_pity).toBeGreaterThanOrEqual(0);
      expect(body.gift_hard_pity).toBeGreaterThanOrEqual(0);
      expect(body.gift_soft_pity).toBeGreaterThanOrEqual(0);
    });

    test("TC02: Fetch Limited Gacha Package Items list successfully & Schema Integrity", async () => {
      const queryParams = apiGachaLimitedData.defaultParams;

      const response = await api.getPackageItems({
        packageId,
        queryParams,
      });

      expect(response.status()).toBe(apiGachaLimitedData.expectedResponses.packageItemsSuccess.status);
      expect(response.headers()["content-type"]).toContain(CONTENT_TYPE.JSON);

      const body = await response.json();
      expect(body).toMatchObject(apiGachaLimitedData.expectedResponses.packageItemsSuccess.bodySchema);
      expect(body.page).toBe(queryParams.page);
      expect(body.items_per_page).toBe(queryParams.items_per_page);
      expect(body.total_count).toBeGreaterThanOrEqual(0);

      test.skip(body.data.length === 0, "No package items returned to verify item schema");
      expect(body.data.length).toBeLessThanOrEqual(queryParams.items_per_page);

      const sampleItem = body.data[0];
      expect(sampleItem).toMatchObject({
        id: expect.any(Number),
        category: expect.any(Number),
        name: expect.any(String),
        type: expect.any(Number),
      });
    });

    test("TC03: Fetch Gacha Item details by itemId successfully", async () => {
      const response = await api.getItem({ itemId });

      expect(response.status()).toBe(apiGachaLimitedData.expectedResponses.itemDetailSuccess.status);
      expect(response.headers()["content-type"]).toContain(CONTENT_TYPE.JSON);

      const body = await response.json();
      expect(body).toMatchObject(apiGachaLimitedData.expectedResponses.itemDetailSuccess.bodySchema);
      expect(body.id).toBe(itemId);
    });

    test("TC04: Fetch Sub-model list for Gacha settings (type=2)", async () => {
      const response = await api.getSubModelList({
        packageId,
        queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
      });

      expect(response.status()).toBe(apiGachaLimitedData.expectedResponses.subModelSuccess.status);
      const body = await response.json();
      expect(body).toMatchObject(apiGachaLimitedData.expectedResponses.subModelSuccess.bodySchema);
      expect(Array.isArray(body.data)).toBeTruthy();
    });
  });

  // =========================================================================
  // 2. INVALID METHOD CASES (405)
  // =========================================================================
  test.describe("2. Invalid Method (405)", () => {
    let api;

    test.beforeEach(async ({ authenticatedRequest }) => {
      api = new GachaLimitedAPI(authenticatedRequest);
    });

    const invalidMethodsForGet = generateOtherMethodNotChoose(METHODS.GET);

    invalidMethodsForGet.forEach((method, index) => {
      test(`Case 2.${index + 1}: Reject ${method} method on Package Detail (405)`, async () => {
        const response = await api.getPackageDetail({
          modelId,
          method,
          queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
        });

        expect(response.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
        const body = await response.json();
        expect(body.detail).toBe(ERROR_MESSAGES.METHOD_NOT_ALLOWED);
      });
    });

    invalidMethodsForGet.forEach((method, index) => {
      test(`Case 2.b.${index + 1}: Reject ${method} method on Package Items (405)`, async () => {
        const response = await api.getPackageItems({
          packageId,
          method,
          queryParams: apiGachaLimitedData.defaultParams,
        });

        expect(response.status()).toBe(HTTP_STATUS_CODE.METHOD_NOT_ALLOWED);
        const body = await response.json();
        expect(body.detail).toBe(ERROR_MESSAGES.METHOD_NOT_ALLOWED);
      });
    });
  });

  // =========================================================================
  // 3. HEADERS (ACCEPT & AUTH)
  // =========================================================================
  test.describe("3. Headers (Accept & Auth)", () => {
    test.describe("3.1. Accept Header", () => {
      let api;

      test.beforeEach(async ({ authenticatedRequest }) => {
        api = new GachaLimitedAPI(authenticatedRequest);
      });

      (apiGachaLimitedData.acceptTestCases || []).forEach(
        ({ tcId, title, headers, expectedStatus }) => {
          test(`[${tcId}] ${title}`, async () => {
            const response = await api.getPackageDetail({
              modelId,
              queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
              headers,
            });

            expect(response.status()).toBe(expectedStatus[0]);
          });
        },
      );
    });

    test.describe("3.2. Auth & Role", () => {
      let api;

      test.beforeEach(async ({ unauthenticatedRequest }) => {
        api = new GachaLimitedAPI(unauthenticatedRequest);
      });

      (apiGachaLimitedData.authTestCases || []).forEach(
        ({ tcId, title, headers, expectedStatus }) => {
          test(`[${tcId}] ${title} -> ${expectedStatus}`, async () => {
            const response = await api.getPackageDetail({
              modelId,
              queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
              headers,
            });

            expect(response.status()).toBe(expectedStatus);
            const body = await response.json();
            expect(body).toHaveProperty("detail");
          });
        },
      );
    });
  });

  // =========================================================================
  // 4. QUERY PARAMETERS (CSV DATA-DRIVEN & PAGINATION)
  // =========================================================================
  test.describe("4. Query Parameters (CSV)", () => {
    let api;

    test.beforeEach(async ({ authenticatedRequest }) => {
      api = new GachaLimitedAPI(authenticatedRequest);
    });

    csvTestCases.forEach(({ tcId, testName, method, headers, queryParams, expectedStatus }) => {
      test(`[${tcId}] ${testName}`, async () => {
        const response = await api.getPackageItems({
          packageId,
          method,
          queryParams,
          headers,
        });

        expect(response.status()).toBe(expectedStatus);
        await verifyCsvPackageItemsResponse(response, queryParams, expectedStatus);
      });
    });
  });

  // =========================================================================
  // 5. PITY CONFIGURATION (PATCH)
  // =========================================================================
  test.describe("5. Pity Configuration (PATCH)", () => {
    let api;

    test.beforeEach(async ({ authenticatedRequest }) => {
      api = new GachaLimitedAPI(authenticatedRequest);
    });

    test("TC_PITY_01: Update Pity settings successfully and restore original values", async () => {
      // 1. Cập nhật giá trị pity mới
      const updatePayload = apiGachaLimitedData.pityPayloads.validUpdate;
      const patchResponse = await api.updatePity({
        packageId,
        payload: updatePayload,
      });

      expect(patchResponse.status()).toBe(HTTP_STATUS_CODE.OK);
      const patchBody = await patchResponse.json();
      expect(patchBody.detail).toBe(apiGachaLimitedData.expectedResponses.pityUpdateSuccess.body.detail);

      // 2. Kiểm tra package detail phản ánh đúng thông số mới
      const detailResponse = await api.getPackageDetail({
        modelId,
        queryParams: { type: apiGachaLimitedData.packageTypes.LIMITED },
      });
      expect(detailResponse.status()).toBe(HTTP_STATUS_CODE.OK);
      const detailBody = await detailResponse.json();
      expect(detailBody.hard_pity).toBe(updatePayload.hard_pity);
      expect(detailBody.soft_pity).toBe(updatePayload.soft_pity);
      expect(detailBody.gift_hard_pity).toBe(updatePayload.gift_hard_pity);
      expect(detailBody.gift_soft_pity).toBe(updatePayload.gift_soft_pity);

      // 3. Rollback về giá trị chuẩn
      const rollbackPayload = apiGachaLimitedData.pityPayloads.defaultPity;
      const rollbackResponse = await api.updatePity({
        packageId,
        payload: rollbackPayload,
      });
      expect(rollbackResponse.status()).toBe(HTTP_STATUS_CODE.OK);
    });

    test("TC_PITY_02: Reject Pity update with negative value (422)", async () => {
      const response = await api.updatePity({
        packageId,
        payload: apiGachaLimitedData.pityPayloads.negative,
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
      const body = await response.json();
      expect(body.detail).toBeDefined();
      expect(Array.isArray(body.detail)).toBeTruthy();
      expect(body.detail[0].msg).toContain(ERROR_MESSAGES.MIN_VALUE_ZERO);
    });

    test("TC_PITY_03: Reject Pity update with non-numeric value (422)", async () => {
      const response = await api.updatePity({
        packageId,
        payload: apiGachaLimitedData.pityPayloads.invalidType,
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
      const body = await response.json();
      expect(body.detail).toBeDefined();
      expect(Array.isArray(body.detail)).toBeTruthy();
      expect(body.detail[0].msg).toContain(ERROR_MESSAGES.INVALID_FORMAT);
    });
  });

  // =========================================================================
  // 6. ITEM MANAGEMENT (GET & PATCH)
  // =========================================================================
  test.describe("6. Item Management (GET & PATCH)", () => {
    let api;

    test.beforeEach(async ({ authenticatedRequest }) => {
      api = new GachaLimitedAPI(authenticatedRequest);
    });

    test("TC_ITEM_01: Update Item configuration successfully (PATCH)", async () => {
      const currentRes = await api.getItem({ itemId });
      const payload = await buildItemUpdatePayload(currentRes);
      const response = await api.updateItem({
        itemId,
        payload,
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.OK);
      const body = await response.json();
      expect(body.detail).toBe(apiGachaLimitedData.expectedResponses.itemUpdateSuccess.body.detail);
    });

    test("TC_ITEM_02: Reject Item update with negative fragment_count (422)", async () => {
      const response = await api.updateItem({
        itemId,
        payload: apiGachaLimitedData.itemPayloads.invalidNegative,
      });

      expect(response.status()).toBe(HTTP_STATUS_CODE.UNPROCESSABLE_ENTITY);
      const body = await response.json();
      expect(body.detail).toBeDefined();
    });

    test("TC_ITEM_03: Return error when querying non-existent Item", async () => {
      const nonExistentItemId = apiGachaLimitedData.nonExistentItemId;
      const response = await api.getItem({ itemId: nonExistentItemId });

      expect(response.status()).toBe(HTTP_STATUS_CODE.NOT_FOUND);
    });
  });

  test.describe("Database Verification (API vs DB) - AQ201", () => {
    let isDbAvailable = false;

    test.beforeAll(async () => {
      const { DBHelper } = await import("../../../src/utils/db.helper.js");
      isDbAvailable = await DBHelper.isConnected();
    });

    test("TC_DB01: Sync Limited Gacha Package settings & Item count between API and DB", async ({ authenticatedRequest, db }) => {
      test.skip(!isDbAvailable, "⚠️ Bỏ qua DB tests: Database offline");
      const gachaApi = new GachaLimitedAPI(authenticatedRequest);
      const dbPkg = await db.query(
        "SELECT id, three_d_model_id, package_type, soft_pity, hard_pity FROM model_gacha_packages WHERE id = $1 AND is_deleted = false",
        [packageId]
      );
      test.skip(dbPkg.rows.length === 0, "⚠️ Không tìm thấy package trong DB");

      const itemsRes = await gachaApi.getPackageItems({ packageId });
      expect(itemsRes.status()).toBe(HTTP_STATUS_CODE.OK);
      const itemsBody = await itemsRes.json();
      const apiItems = itemsBody.data ?? itemsBody.items ?? itemsBody;

      const dbItemsCount = await db.query(
        "SELECT COUNT(*)::int AS cnt FROM model_gacha_items WHERE model_gacha_package_id = $1 AND is_deleted = false AND deleted_at IS NULL",
        [packageId]
      );
      expect(apiItems.length).toBe(dbItemsCount.rows[0].cnt);
    });
  });
});

